"""The editorial preview and the public page share the same reviewed AI suggestions."""

import json
from pathlib import Path

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import VersusChoice
from .selectors.people import ranked_people


def pair_key(a, b):
    return "|".join(sorted((a, b)))


def load_pairs():
    pairs = {}
    catalog = json.loads(Path(__file__).with_name("versus_pairs.json").read_text("utf-8"))
    for number, pair in enumerate(catalog, start=1):
        a, b = pair["a"], pair["b"]
        key = pair_key(a, b)
        if a == b or key in pairs or pair["pick"] not in (a, b) or not pair["why"].strip():
            raise ValueError(f"Invalid Versus pair {key}")
        pairs[key] = {"key": key, "number": number, **pair}
    return pairs


PAIRS = load_pairs()


def available_pairs(choices=None):
    active = set(ranked_people().values_list("slug", flat=True))
    return [
        pair
        for key, pair in PAIRS.items()
        if pair["a"] in active
        and pair["b"] in active
        and (not pair.get("archived") or (choices and key in choices))
    ]


def choices_for(user):
    visible = ranked_people()
    votes = VersusChoice.objects.filter(
        user=user,
        first__in=visible,
        second__in=visible,
    ).values_list("first__slug", "second__slug", "winner__slug")
    return {key: winner for a, b, winner in votes if (key := pair_key(a, b)) in PAIRS}


@transaction.atomic
def save_choice(*, user, key, selected, previous):
    pair = PAIRS.get(key)
    if not pair or (pair.get("archived") and previous is None and selected is not None):
        raise ValidationError({"key": "Juftlik topilmadi."})
    people = dict(ranked_people().filter(slug__in=(pair["a"], pair["b"])).values_list("slug", "pk"))
    if len(people) != 2:
        raise ValidationError({"key": "Bu juftlik endi faol emas."})
    for field, value in (("selected", selected), ("previous", previous)):
        if value is not None and value not in people:
            raise ValidationError({field: "Faqat juftlikdagi ishtirokchini tanlash mumkin."})

    first, second = sorted(people.values())
    lookup = {"user": user, "first_id": first, "second_id": second}
    # Atomically compare the previous value. A retried write is safe, a stale tab
    # cannot silently replace a newer answer from another device.
    if previous is None and selected is not None:
        current, _ = VersusChoice.objects.get_or_create(
            **lookup, defaults={"winner_id": people[selected]}
        )
        return current.winner_id == people[selected]
    votes = VersusChoice.objects.filter(**lookup)
    if previous is not None:
        matching = votes.filter(winner_id=people[previous])
        if selected is None:
            matching.delete()
        elif previous != selected:
            matching.update(winner_id=people[selected], updated_at=timezone.now())
    return votes.values_list("winner_id", flat=True).first() == people.get(selected)
