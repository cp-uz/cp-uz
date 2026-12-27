from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.services import create_guest
from apps.seasons.models import Participant, VersusChoice
from apps.seasons.versus import PAIRS, pair_key


class VersusTests(TestCase):
    url = "/api/v1/people/versus/"

    @classmethod
    def setUpTestData(cls):
        cls.pair = next(iter(PAIRS.values()))
        cls.a, cls.b = cls.pair["a"], cls.pair["b"]
        cls.people = [
            Participant.objects.create(full_name=s, slug=s, in_directory=True)
            for s in [cls.a, cls.b, "other-person"]
        ]
        cls.guest, _ = create_guest()
        cls.member = get_user_model().objects.create_user(username="member")

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.guest)

    def vote(self, selected, previous=None, key=None):
        return self.client.put(
            self.url,
            {"key": key or self.pair["key"], "selected": selected, "previous": previous},
            format="json",
        )

    def test_guest_can_resume_change_and_clear_without_duplicates(self):
        state = self.client.get(self.url)
        self.assertIn("no-store", state["Cache-Control"])
        self.assertEqual(state.data, {"pairs": [self.pair], "choices": {}})
        self.assertIn(self.pair["pick"], (self.a, self.b))
        self.assertTrue(self.pair["why"])
        key = pair_key(self.b, self.a)
        self.assertEqual(self.vote(self.b).data["choices"], {key: self.b})
        self.assertEqual(self.vote(self.b).status_code, 200)
        self.assertEqual(self.client.get(self.url).data["choices"], {key: self.b})
        self.assertEqual(self.vote(self.a, self.b).data["choices"], {key: self.a})
        self.assertEqual(VersusChoice.objects.count(), 1)
        self.assertEqual(self.vote(None, self.a).data["choices"], {})
        self.assertEqual(self.vote(None, self.a).status_code, 200)
        self.assertFalse(VersusChoice.objects.exists())

    def test_choices_belong_only_to_the_session_owner(self):
        self.vote(self.a)
        self.client.force_authenticate(self.member)
        self.assertEqual(self.client.get(self.url).data["choices"], {})
        self.vote(self.b)
        self.client.force_authenticate(self.guest)
        self.assertEqual(self.client.get(self.url).data["choices"], {self.pair["key"]: self.a})
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.vote(self.b).status_code, 401)
        self.guest.delete()
        self.assertEqual(VersusChoice.objects.get().user_id, self.member.pk)

    def test_stale_tab_cannot_remove_or_overwrite_a_newer_vote(self):
        self.vote(self.a)
        self.assertEqual(self.vote(self.b).status_code, 409)
        self.vote(self.b, self.a)
        stale = self.vote(None, self.a)
        self.assertEqual(stale.status_code, 409)
        self.assertEqual(stale.data["choices"], {self.pair["key"]: self.b})

    def test_inactive_unlisted_and_unrelated_people_cannot_receive_votes(self):
        self.assertEqual(self.vote("other-person").status_code, 400)
        self.assertEqual(self.vote(self.a, "other-person").status_code, 400)
        self.assertEqual(self.vote(self.a, key=pair_key(self.a, "other-person")).status_code, 400)
        self.assertEqual(self.vote(self.a).status_code, 200)
        for field in ("is_active", "in_directory"):
            person = self.people[1]
            setattr(person, field, False)
            person.save()
            self.assertEqual(self.client.get(self.url).data, {"pairs": [], "choices": {}})
            self.assertEqual(self.vote(self.b, self.a).status_code, 400)
            setattr(person, field, True)
            person.save()

    def test_hidden_contestant_pauses_the_pair_without_losing_saved_votes(self):
        self.assertEqual(self.vote(self.a).status_code, 200)
        saved = self.client.get(self.url).data
        for person in self.people[:2]:
            person.hidden_from_ranking = True
            person.save()
            self.assertEqual(self.client.get(self.url).data, {"pairs": [], "choices": {}})
            self.assertEqual(self.vote(self.b, self.a).status_code, 400)
            self.assertEqual(self.vote(None, self.a).status_code, 400)
            self.assertEqual(VersusChoice.objects.get().winner.slug, self.a)
            person.hidden_from_ranking = False
            person.save()
            self.assertEqual(self.client.get(self.url).data, saved)

    def test_archived_pair_only_appears_to_its_previous_voter(self):
        self.vote(self.a)
        with patch.dict(PAIRS[self.pair["key"]], archived=True):
            saved = self.client.get(self.url).data
            self.assertEqual(saved["pairs"], [{**self.pair, "archived": True}])
            self.assertEqual(saved["choices"], {self.pair["key"]: self.a})
            self.client.force_authenticate(self.member)
            self.assertEqual(self.client.get(self.url).data["pairs"], [])
            self.assertEqual(self.vote(self.b).status_code, 400)
            self.client.force_authenticate(self.guest)
            self.assertEqual(self.vote(self.b, self.a).status_code, 200)
            self.assertEqual(self.vote(None, self.b).status_code, 200)
            self.assertEqual(self.client.get(self.url).data["pairs"], [])

    def test_database_enforces_pair_order_and_membership(self):
        first, second = sorted(self.people[:2], key=lambda p: p.pk)
        for a, b, winner in [(first, second, self.people[2]), (second, first, first)]:
            with self.assertRaises(IntegrityError), transaction.atomic():
                VersusChoice.objects.create(user=self.guest, first=a, second=b, winner=winner)
