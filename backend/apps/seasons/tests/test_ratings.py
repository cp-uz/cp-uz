import json
from datetime import datetime
from unittest.mock import patch

from django.core.management import call_command
from django.test import SimpleTestCase, TestCase
from django.utils import timezone

from apps.seasons.management.commands.sync_platform_ratings import next_update
from apps.seasons.models import Participant, ParticipantPlatformAccount
from apps.seasons.ratings import (
    Peak,
    atcoder_peak,
    codeforces_peaks,
    platform_peak,
    robocontest_peak,
)


class RatingSourceTests(SimpleTestCase):
    @patch("apps.seasons.ratings.fetch")
    def test_contest_maxima_and_platform_specific_titles(self, fetch):
        fetch.return_value = json.dumps(
            {
                "status": "OK",
                "result": [
                    {"handle": "One", "rating": 2134, "maxRating": 2434, "maxRank": "grandmaster"}
                ],
            }
        )
        self.assertEqual(codeforces_peaks(["One"])["one"], Peak(2434, "Grandmaster"))
        self.assertEqual(
            atcoder_peak(
                '<th>Rating</th><td>2003</td><th class="no-break">Highest Rating</th>'
                '<td><img src="x1.png"/><span>2085</span> ― <span class="bold">1 Dan</span></td>'
            ),
            Peak(2085, "1 Dan"),
        )
        fetch.return_value = json.dumps(
            {"username": "One", "rating": 1600, "maxRating": 1978, "maxRatingTitle": "Master"}
        )
        self.assertEqual(platform_peak("kepuz", "One"), Peak(1978, "Master"))
        with self.assertRaises(ValueError):
            platform_peak("kepuz", "Another")

    @patch("apps.seasons.ratings.fetch")
    def test_kep_starting_rating_requires_contest_history(self, fetch):
        row = {"username": "One", "maxRating": 1200, "maxRatingTitle": "Ritor"}
        fetch.return_value = json.dumps({**row, "contestantsCount": 0})
        with self.assertRaisesRegex(ValueError, "No KEP contest history"):
            platform_peak("kepuz", "One")
        fetch.return_value = json.dumps({**row, "contestantsCount": 1})
        self.assertEqual(platform_peak("kepuz", "One"), Peak(1200, "Ritor"))

    def test_robo_history_uses_the_peak_and_rejects_empty_histories(self):
        props = {
            "profile": {"username": "one"},
            "stats": {"contestRating": 2202},
            "ratingHistory": [{"rating": 2451}, {"rating": 2202}],
        }

        def page():
            return (
                '<script data-page="robo-app" type="application/json">'
                + json.dumps({"props": props})
                + "</script>"
            )

        self.assertEqual(robocontest_peak(page(), "one"), Peak(2451, "Grandmaster"))
        props["ratingHistory"] = []
        with self.assertRaises(ValueError):
            robocontest_peak(page(), "one")

    def test_daily_clock(self):
        self.assertEqual(next_update(datetime(2026, 12, 31, 3, 59)), datetime(2026, 12, 31, 4))
        self.assertEqual(next_update(datetime(2026, 12, 31, 4)), datetime(2027, 1, 1, 4))


class RatingRefreshTests(TestCase):
    @patch("apps.seasons.management.commands.sync_platform_ratings.platform_peak")
    @patch("apps.seasons.management.commands.sync_platform_ratings.codeforces_peaks")
    def test_refresh_is_daily_keeps_peaks_and_isolates_source_failures(self, cf, other):
        participant = Participant.objects.create(slug="one", full_name="One", in_directory=True)
        account = ParticipantPlatformAccount.objects.create(
            participant=participant,
            platform="codeforces",
            handle="one",
            max_rating=1850,
            max_rating_title="Expert",
        )
        old = ParticipantPlatformAccount.objects.create(
            participant=participant, platform="atcoder", handle="one", max_rating=1780
        )
        ParticipantPlatformAccount.objects.create(
            participant=participant, platform="kepuz", handle="hidden", is_public=False
        )
        cf.return_value = {"one": Peak(1980, "Candidate Master")}
        other.side_effect = TimeoutError()
        call_command("sync_platform_ratings")
        other.assert_called_once_with("atcoder", "one")
        old.refresh_from_db()
        self.assertEqual(old.max_rating, 1780)
        self.assertIsNone(old.rating_date)
        account.refresh_from_db()
        self.assertEqual(account.max_rating, 1980)
        self.assertEqual(account.max_rating_title, "Candidate Master")
        self.assertEqual(account.rating_date, timezone.localdate())
        call_command("sync_platform_ratings", platform="codeforces")
        cf.assert_called_once_with(["one"])
        cf.return_value = {"one": Peak(1212, "Pupil")}
        call_command("sync_platform_ratings", force=True, platform="codeforces")
        account.refresh_from_db()
        self.assertEqual((account.max_rating, account.max_rating_title), (1980, "Candidate Master"))
