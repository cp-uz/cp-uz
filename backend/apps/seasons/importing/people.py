"""Import only explicitly selected profiles. A name or surname is never an identity key."""

import re
from datetime import date
from pathlib import Path
from urllib.parse import quote

from django.core.validators import validate_slug

from ..models import Participant, ParticipantPlatformAccount, Team, TeamMember
from ..ratings import Peak
from .content import SeasonContentReader

PROFILE_URLS = {
    "codeforces": "https://codeforces.com/profile/",
    "atcoder": "https://atcoder.jp/users/",
    "kepuz": "https://kep.uz/users/",
    "robocontest": "https://robocontest.uz/profile/",
}


def import_people(root: Path, rosters: dict[Team, list[str | None]]) -> None:
    catalog = SeasonContentReader.read_json(root / "people.json")
    as_of = date.fromisoformat(catalog["as_of"])
    profiles = catalog["people"]
    if not isinstance(profiles, dict) or not profiles:
        raise ValueError("Insonlar ro‘yxati bo‘sh.")
    order = catalog["order"]
    if not isinstance(order, list) or len(order) != len(profiles) or set(order) != profiles.keys():
        raise ValueError("Tartibda har bir profil aniq bir marta bo‘lishi kerak.")
    selected = {}
    handles = set()
    catalog_accounts = set()
    for position, slug in enumerate(order, start=1):
        data = profiles[slug]
        validate_slug(slug)
        person = Participant.objects.filter(slug=slug).first()
        if person is None:
            if not data.get("full_name"):
                raise ValueError(f"Noma’lum maktab profili: {slug}")
            person = Participant(slug=slug)
        if "full_name" in data:
            person.full_name = data["full_name"]
        hidden = data.get("hidden_from_ranking", False)
        if not isinstance(hidden, bool):
            raise ValueError(f"{slug}: hidden_from_ranking qiymati true yoki false bo‘lishi kerak.")
        if person.catalog_hidden_from_ranking != hidden:
            person.hidden_from_ranking = hidden
            person.catalog_hidden_from_ranking = hidden
        person.in_directory = True
        person.directory_order = position
        person.highlight = data["highlight"].strip()
        if not person.highlight:
            raise ValueError(f"Yutuq ko‘rsatilmagan: {slug}")
        if "photo_url" in data:
            person.photo_url = data["photo_url"]
        person.full_clean()
        person.save()
        selected[slug] = person
        for entry in data.get("accounts", []):
            platform, handle = entry["platform"], entry["handle"]
            key = (platform, handle.casefold())
            if (
                platform not in PROFILE_URLS
                or not re.fullmatch(r"[\w.-]{1,64}", handle)
                or key in handles
            ):
                raise ValueError(f"Noto‘g‘ri yoki takroriy taxallus: {platform} @{handle}")
            handles.add(key)
            # A public profile can exist before its first rated contest.
            peak = None
            if "max_rating" in entry or "max_title" in entry:
                if "max_rating" not in entry or "max_title" not in entry:
                    raise ValueError(f"{slug}: max_rating va max_title birga berilishi kerak.")
                peak = Peak(entry["max_rating"], entry["max_title"])
            account, _ = ParticipantPlatformAccount.objects.get_or_create(
                participant=person,
                platform=platform,
                handle=handle,
                defaults={"url": PROFILE_URLS[platform] + quote(handle, safe="")},
            )
            catalog_accounts.add(account.pk)
            if peak is None:
                continue
            # Content deployments must not undo a daily sync, privacy or verification edits.
            if (
                account.max_rating is None
                or peak.value > account.max_rating
                or (
                    account.max_rating == peak.value
                    and (
                        not account.rating_date
                        or account.rating_date < as_of
                        or not account.max_rating_title
                    )
                )
            ):
                account.max_rating = peak.value
                account.max_rating_title = peak.title
                account.rating_date = max(as_of, account.rating_date or as_of)
                account.save(update_fields=("max_rating", "max_rating_title", "rating_date"))
    # Only the curated Codeforces snapshot determines which handles feature on cards.
    ParticipantPlatformAccount.objects.filter(
        participant__in_directory=True,
        platform=ParticipantPlatformAccount.Platform.CODEFORCES,
        rating_date__isnull=False,
    ).exclude(pk__in=catalog_accounts).update(
        rating=None, max_rating=None, max_rating_title="", rating_date=None
    )
    Participant.objects.filter(in_directory=True).exclude(slug__in=selected).update(
        in_directory=False, directory_order=0, highlight=""
    )
    for team, slugs in rosters.items():
        names = [slug for slug in slugs if slug]
        if len(names) != len(set(names)) or set(names) - selected.keys():
            raise ValueError(f"{team.name}: takroriy yoki noma’lum ishtirokchi.")
        for index, slug in enumerate(slugs):
            if slug:
                TeamMember.objects.update_or_create(
                    team=team,
                    participant=selected[slug],
                    role=TeamMember.Role.CONTESTANT,
                    defaults={"order": index},
                )
        team.members.filter(role=TeamMember.Role.CONTESTANT).exclude(
            participant__slug__in=names
        ).delete()
