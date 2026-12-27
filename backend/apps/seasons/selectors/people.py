"""Cross-season profiles use only published results and explicitly linked contestants."""

from django.db.models import Prefetch

from ..models import (
    Participant,
    ParticipantPlatformAccount,
    PublicationStatus,
    ResultEntry,
    TeamMember,
)


def summarize(person, results, accounts):
    cf = next(
        (
            a
            for a in accounts
            if a.is_public
            and a.platform == "codeforces"
            and a.max_rating is not None
            and a.rating_date is not None
        ),
        None,
    )
    return {
        "slug": person.slug,
        "full_name": person.full_name,
        "photo_url": person.photo_url,
        "school": person.school,
        "university": next((r.team.school for r in results if r.team_id and r.team.school), ""),
        "team_name": next((r.team.name for r in results if r.team_id), ""),
        "school_count": sum(r.event.season.audience == "school" for r in results),
        "university_count": sum(r.event.season.audience == "university" for r in results),
        "medals": sum(r.medal in ("gold", "silver", "bronze") for r in results),
        "cf_handle": cf.handle if cf else "",
        "cf_max_rating": cf.max_rating if cf else None,
        "cf_max_title": cf.max_rating_title if cf else "",
        "cf_date": cf.rating_date if cf else None,
        "highlight": person.highlight,
    }


def ranked_people():
    return Participant.objects.filter(is_active=True, in_directory=True, hidden_from_ranking=False)


def public_profiles(*, slug=None, season_slug=None):
    results = (
        ResultEntry.objects.filter(
            event__publication_status=PublicationStatus.PUBLISHED,
            event__season__publication_status=PublicationStatus.PUBLISHED,
        )
        .select_related("event__season", "team")
        .order_by("-event__start_date", "order")
    )
    if season_slug:
        results = results.filter(event__season__slug=season_slug)
    memberships = (
        TeamMember.objects.filter(role=TeamMember.Role.CONTESTANT)
        .select_related("team")
        .prefetch_related(Prefetch("team__results", queryset=results, to_attr="public_rows"))
    )
    people = (
        Participant.objects.filter(is_active=True, slug=slug)
        if slug
        else ranked_people().order_by("directory_order", "full_name")
    )
    for person in people.prefetch_related(
        "aliases",
        Prefetch(
            "platform_accounts", queryset=ParticipantPlatformAccount.objects.filter(is_public=True)
        ),
        Prefetch("results", queryset=results, to_attr="individual_rows"),
        Prefetch("team_memberships", queryset=memberships, to_attr="teams"),
    ):
        rows = list(person.individual_rows)
        for membership in person.teams:
            rows.extend(membership.team.public_rows)
        rows.sort(key=lambda r: str(r.event.start_date or ""), reverse=True)
        person.season_results = rows
        if season_slug and not rows:
            continue
        person.standing = summarize(person, rows, person.platform_accounts.all())
        if rows or (person.in_directory and person.standing["cf_max_rating"] is not None):
            yield person
