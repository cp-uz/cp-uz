import json
from pathlib import Path
from tempfile import TemporaryDirectory

from django.test import TestCase

from apps.seasons.importing.people import import_people
from apps.seasons.models import (
    Event,
    Participant,
    PublicationStatus,
    ResultEntry,
    Season,
    Team,
    TeamMember,
)

from .factories import build_public_graph


class PeopleTests(TestCase):
    def setUp(self):
        self.school, _, self.stage, self.final = build_public_graph()
        self.person = Participant.objects.get(slug="jahonali-xaydaraliyev")
        self.person.in_directory = True
        self.person.save()
        self.account = self.person.platform_accounts.get()
        self.account.rating = 1800
        self.account.max_rating = 2000
        self.account.rating_date = "2026-12-27"
        self.account.save()
        self.season = Season.objects.create(
            audience=Season.Audience.UNIVERSITY,
            title="ICPC",
            slug="talabalar-2026-2027",
            start_date="2026-09-01",
            end_date="2027-08-31",
            publication_status=PublicationStatus.PUBLISHED,
        )
        self.contest = Event.objects.create(
            season=self.season,
            code="ICPC-UZ",
            slug="icpc",
            title="ICPC Uzbekistan",
            type=Event.Type.STAGE,
            publication_status=PublicationStatus.PUBLISHED,
            event_status=Event.Status.COMPLETED,
            start_date="2026-11-08",
        )
        self.team = Team.objects.create(
            event=self.contest, name="Three", school="TUIT", roster="A, B, C"
        )
        self.result = ResultEntry.objects.create(
            event=self.contest, team=self.team, rank=1, score=8, award_title="MacBook Pro"
        )
        self.member = TeamMember.objects.create(team=self.team, participant=self.person, order=1)
        self.url = f"/api/v1/people/{self.person.slug}/"

    def test_global_and_scoped_profiles_use_public_results(self):
        listing = self.client.get("/api/v1/people/").data
        self.assertEqual(len(listing), 1)
        standing = listing[0]
        self.assertEqual(standing["school_count"], 1)
        self.assertEqual(standing["university_count"], 1)
        self.assertEqual(standing["medals"], 1)
        self.assertEqual(standing["cf_max_rating"], 2000)
        self.assertNotIn("rating", self.client.get(self.url).data["platform_accounts"][0])
        self.assertNotIn("points", standing)
        profile = self.client.get(self.url).data
        self.assertEqual(profile["standing"], standing)
        rows = profile["season_results"]
        self.assertEqual([row["audience"] for row in rows], ["university", "school"])
        self.assertEqual(rows[0]["team_name"], "Three")
        self.assertEqual(rows[0]["award_title"], "MacBook Pro")
        scope = self.client.get(
            f"/api/v1/seasons/{self.school.slug}/participants/{self.person.slug}/"
        ).data
        self.assertEqual([row["event_slug"] for row in scope["season_results"]], ["ioi-2026"])

    def test_school_team_keeps_its_result_without_replacing_the_university(self):
        event = Event.objects.create(
            season=self.school,
            code="U1",
            slug="vkoshp",
            title="VKOShP",
            type=Event.Type.UNOFFICIAL,
            publication_status=PublicationStatus.PUBLISHED,
            event_status=Event.Status.COMPLETED,
            start_date="2026-12-12",
        )
        team = Team.objects.create(event=event, name="Bitaro", school="Al-Xorazmiy")
        TeamMember.objects.create(team=team, participant=self.person)
        ResultEntry.objects.create(event=event, team=team, rank=20, score=8, medal="bronze")
        profile = self.client.get(self.url).data
        self.assertEqual(profile["standing"]["university"], "TUIT")
        row = next(r for r in profile["season_results"] if r["event_slug"] == "vkoshp")
        self.assertEqual(row["team_name"], "Bitaro")
        self.assertEqual(row["university"], "")
        self.assertEqual(row["medal"], "bronze")

    def test_private_ratings_drafts_inactive_people_and_coaches(self):
        self.account.is_public = False
        self.account.save()
        self.season.publication_status = PublicationStatus.DRAFT
        self.season.save()
        profile = self.client.get(self.url).data
        self.assertEqual(profile["platform_accounts"], [])
        self.assertIsNone(profile["standing"]["cf_max_rating"])
        self.assertEqual(len(profile["season_results"]), 1)
        self.season.publication_status = PublicationStatus.PUBLISHED
        self.season.save()
        self.member.role = TeamMember.Role.COACH
        self.member.save()
        self.assertEqual(self.client.get(self.url).data["standing"]["university_count"], 0)
        self.person.in_directory = False
        self.person.save()
        self.assertEqual(self.client.get("/api/v1/people/").data, [])
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.person.is_active = False
        self.person.save()
        self.assertEqual(self.client.get(self.url).status_code, 404)

    def test_manual_order_is_independent_of_ratings_and_ranks(self):
        self.person.directory_order = 2
        self.person.save()
        first = Participant.objects.create(
            full_name="Ziyo",
            slug="ziyo",
            in_directory=True,
            directory_order=1,
            highlight="ICPC Uzbekistan 2026 · 2-o‘rin",
        )
        ResultEntry.objects.create(event=self.stage, participant=first, rank=2)
        listing = self.client.get("/api/v1/people/").data
        self.assertEqual([row["slug"] for row in listing], [first.slug, self.person.slug])
        self.assertEqual(listing[0]["highlight"], first.highlight)
        self.assertIsNone(listing[0]["cf_max_rating"])

    def test_hiding_only_removes_the_card_and_preserves_the_original_slot(self):
        self.person.directory_order = 1
        self.person.save()
        other = Participant.objects.create(
            slug="other", full_name="Other", in_directory=True, directory_order=2
        )
        ResultEntry.objects.create(event=self.stage, participant=other, rank=2)
        profile = self.client.get(self.url).data
        listing = self.client.get("/api/v1/people/").data
        self.person.hidden_from_ranking = True
        self.person.save()
        self.assertEqual(self.client.get("/api/v1/people/").data, listing[1:])
        self.assertEqual(self.client.get(self.url).data, profile)
        scoped = f"/api/v1/seasons/{self.season.slug}/participants/{self.person.slug}/"
        self.assertEqual(self.client.get(scoped).data["season_results"][0]["team_name"], "Three")
        self.person.hidden_from_ranking = False
        self.person.save()
        self.assertEqual(self.client.get("/api/v1/people/").data, listing)

    def test_catalog_visibility_changes_do_not_reset_admin_edits_on_reimport(self):
        entry = {"highlight": "IOI", "hidden_from_ranking": True}
        slug = self.person.slug
        catalog = {"as_of": "2026-12-27", "order": [slug], "people": {slug: entry}}
        with TemporaryDirectory() as tmp:
            root = Path(tmp)

            def sync():
                (root / "people.json").write_text(json.dumps(catalog), encoding="utf-8")
                import_people(root, {self.team: [slug]})
                self.person.refresh_from_db()

            sync()
            self.assertTrue(self.person.hidden_from_ranking)
            self.assertTrue(self.person.in_directory)
            self.assertEqual(self.team.members.get().participant, self.person)
            self.assertEqual(self.client.get("/api/v1/people/").data, [])
            self.person.hidden_from_ranking = False
            self.person.save()
            sync()
            self.assertFalse(self.person.hidden_from_ranking)
            self.person.hidden_from_ranking = True
            self.person.save()
            entry.pop("hidden_from_ranking")
            sync()
            self.assertFalse(self.person.hidden_from_ranking)
            self.assertEqual(self.client.get("/api/v1/people/").data[0]["slug"], slug)
            entry["hidden_from_ranking"] = "false"
            with self.assertRaisesRegex(ValueError, "hidden_from_ranking"):
                sync()

    def test_profile_without_contest_history_preserves_a_later_synced_peak(self):
        link = {"platform": "robocontest", "handle": "tester"}
        entry = {"highlight": "ICPC", "accounts": [link]}
        slug = self.person.slug
        catalog = {"as_of": "2026-12-27", "order": [slug], "people": {slug: entry}}
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = root / "people.json"
            path.write_text(json.dumps(catalog), encoding="utf-8")
            import_people(root, {})
            account = self.person.platform_accounts.get(platform="robocontest")
            self.assertEqual(account.url, "https://robocontest.uz/profile/tester")
            self.assertIsNone(account.max_rating)
            self.assertIsNone(account.rating_date)
            account.max_rating = 2041
            account.max_rating_title = "Master"
            account.rating_date = "2026-12-30"
            account.save()
            import_people(root, {})
            account.refresh_from_db()
            self.assertEqual((account.max_rating, account.max_rating_title), (2041, "Master"))
            link["max_title"] = "Master"
            path.write_text(json.dumps(catalog), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "max_rating"):
                import_people(root, {})

    def test_roster_links_are_positional_repeatable_and_removable(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            catalog = {
                "as_of": "2026-12-27",
                "order": [self.person.slug],
                "people": {self.person.slug: {"highlight": "IOI 2026 · Kumush medal"}},
            }
            (root / "people.json").write_text(json.dumps(catalog), encoding="utf-8")
            for _ in range(2):
                import_people(root, {self.team: [None, None, self.person.slug]})
            self.person.refresh_from_db()
            self.assertEqual(self.person.directory_order, 1)
            self.assertEqual(self.team.members.get().order, 2)
            self.account.refresh_from_db()
            self.assertIsNone(self.account.rating)
            self.assertTrue(self.account.is_verified)
            import_people(root, {self.team: [None, None, None]})
            self.assertFalse(self.team.members.exists())
            for slugs in (["unknown", None, None], [self.person.slug, None, self.person.slug]):
                with self.assertRaises(ValueError):
                    import_people(root, {self.team: slugs})
