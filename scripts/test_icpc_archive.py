from __future__ import annotations

import json
import unittest
from pathlib import Path

SEASONS = Path(__file__).resolve().parents[1] / "content" / "seasons"


def load_event(year: int, slug: str) -> dict:
    path = SEASONS / f"talabalar-{year}-{year + 1}" / "events" / f"{slug}.json"
    return json.loads(path.read_text(encoding="utf-8"))


class IcpcArchiveTests(unittest.TestCase):
    def test_newuu_profiles_follow_each_contests_roster_order(self):
        for year, slug, surname, regional, final, qualifier in (
            (2022, "bobosher-musurmonov", "Musurmonov", 12, 210, None),
            (2023, "bobosher-musurmonov", "Musurmonov", 5, 150, None),
            (2024, "bobosher-musurmonov", "Musurmonov", 5, 177, 5),
            (2025, "ismoilmirzo-inoyatov", "Inoyatov", 5, 116, None),
            (2026, "ismoilmirzo-inoyatov", "Inoyatov", 7, 177, 4),
        ):
            stages = {
                f"icpc-uzbekistan-{year}": regional,
                f"icpc-northern-eurasia-finals-{year}": final,
            }
            if qualifier:
                stages[f"icpc-uzbekistan-{year}-saralash"] = qualifier
            for event, rank in stages.items():
                with self.subTest(person=slug, event=event):
                    (row,) = [
                        r
                        for r in load_event(year, event)["results"]
                        if slug in r["team"].get("roster_slugs", [])
                    ]
                    team = row["team"]
                    index = team["roster_slugs"].index(slug)
                    self.assertIn(surname, team["roster"].split(",")[index])
                    self.assertEqual(row["rank"], rank)

    def test_moscow_quarterfinals_only_appear_on_azams_profile(self):
        for year, rank in ((2020, 44), (2021, 78)):
            season = SEASONS / f"talabalar-{year}-{year + 1}" / "season.json"
            routes = json.loads(season.read_text("utf-8"))["routes"]
            event = load_event(year, f"icpc-moscow-{year}")
            route = event["route_memberships"][0]["route_code"]
            self.assertFalse(next(r for r in routes if r["code"] == route)["is_visible"])
            (row,) = event["results"]
            team = row["team"]
            index = team["roster_slugs"].index("behruz-azam")
            self.assertIn("Azam", team["roster"].split(",")[index])
            self.assertEqual(row["rank"], rank)
            self.assertEqual(row["score"], row["problem_results"].count("+"))

    def test_qatar_and_acpc_are_only_linked_from_profiles(self):
        for year in (2024, 2026):
            with self.subTest(year=year):
                path = SEASONS / f"talabalar-{year}-{year + 1}" / "season.json"
                season = json.loads(path.read_text("utf-8"))
                visible = [r["code"] for r in season["routes"] if r.get("is_visible", True)]
                self.assertEqual(visible, ["icpc"])
                self.assertNotRegex(season["summary"], "Qatar|ACPC")
                for stage in ("qcpc", "acpc"):
                    event = load_event(year, f"icpc-{stage}-{year}")
                    self.assertEqual(event["publication_status"], "published")
                    self.assertEqual(
                        [m["route_code"] for m in event["route_memberships"]], ["icpc-acpc"]
                    )

    def test_shanghai_keeps_hkust_result_on_an_unlisted_route(self):
        season = json.loads((SEASONS / "talabalar-2026-2027/season.json").read_text("utf-8"))
        asia = next(r for r in season["routes"] if r["code"] == "icpc-asia")
        self.assertFalse(asia["is_visible"])
        event = load_event(2026, "icpc-shanghai-2026")
        self.assertEqual(event["route_memberships"][0]["route_code"], "icpc-asia")
        (row,) = event["results"]
        self.assertEqual(row["team"]["roster_slugs"], ["timur-kadirbergenov", None, None])
        self.assertEqual(row["team"]["country_code"], "HKG")
        self.assertEqual((row["rank"], row["medal"]), (99, "silver"))
        self.assertIn("83-o‘rin", row["category"])
        self.assertIn("A09-6", row["category"])
        self.assertEqual((row["score"], row["penalty_seconds"]), (5, 904 * 60))
        self.assertEqual(row["problem_results"].count("+"), row["score"])

    def test_ocamel_squad_uses_final_standings_and_keeps_both_stages(self):
        for stage, rank, solved in (("qcpc", 1, 12), ("acpc", 2, 9)):
            event = load_event(2026, f"icpc-{stage}-2026")
            self.assertEqual(event["route_memberships"][0]["route_code"], "icpc-acpc")
            (row,) = event["results"]
            self.assertEqual(row["team"]["name"], "Ocamel squad")
            self.assertEqual(row["team"]["roster_slugs"][0], "dilshodbek-xojayev")
            self.assertEqual((row["rank"], row["score"]), (rank, solved))
            if stage == "acpc":
                self.assertEqual((row["medal"], row["penalty_seconds"]), ("gold", 865 * 60))

    def test_rustamov_results_match_the_correct_newuu_rosters(self):
        for year, regional, final in (
            (2022, 12, 210),
            (2023, 5, 150),
            (2024, 5, 177),
            (2025, 5, 116),
            (2026, 9, 191),
        ):
            for stage, rank in (("uzbekistan", regional), ("northern-eurasia-finals", final)):
                event = load_event(year, f"icpc-{stage}-{year}")
                (result,) = [
                    row
                    for row in event["results"]
                    if "azamat-rustamov" in row["team"].get("roster_slugs", [])
                ]
                team = result["team"]
                index = team["roster_slugs"].index("azamat-rustamov")
                self.assertIn("Rustamov", team["roster"].split(",")[index])
                self.assertEqual(result["rank"], rank)

    def test_baxriddinov_matches_the_member_order_at_each_stage(self):
        results = {}
        for path in SEASONS.glob("talabalar-*/events/*.json"):
            for row in json.loads(path.read_text(encoding="utf-8"))["results"]:
                team = row["team"]
                slugs = team.get("roster_slugs", [])
                if "maqsud-baxriddinov" in slugs:
                    name = team["roster"].split(",")[slugs.index("maqsud-baxriddinov")]
                    self.assertIn("Baxriddinov", name)
                    results[path.stem] = row["rank"]
        for year, domestic, final in (
            (2020, 22, 192),
            (2021, 21, 124),
            (2022, 6, 124),
            (2023, 9, 216),
            (2026, 7, 177),
        ):
            self.assertEqual(results[f"icpc-uzbekistan-{year}"], domestic)
            self.assertEqual(results[f"icpc-northern-eurasia-finals-{year}"], final)
        self.assertEqual(results["icpc-uzbekistan-2026-saralash"], 4)
        self.assertNotIn("icpc-uzbekistan-2025", results)

    def test_regional_tables_are_complete_and_keep_source_order(self):
        # Published rows include ties, guest teams and the 2025 ICPC Global supplement.
        counts = {
            2003: 46,
            2004: 65,
            2005: 90,
            2006: 75,
            2007: 84,
            2008: 70,
            2009: 60,
            2010: 63,
            2011: 55,
            2012: 62,
            2013: 58,
            2014: 67,
            2015: 68,
            2016: 50,
            2017: 85,
            2018: 132,
            2019: 74,
            2020: 70,
            2021: 66,
            2022: 159,
            2023: 74,
            2024: 64,
            2025: 199,
            2026: 80,
        }
        for year, count in counts.items():
            with self.subTest(year=year):
                event = load_event(year, f"icpc-uzbekistan-{year}")
                self.assertEqual(event["start_date"][:4], str(year))
                self.assertTrue(event["is_featured"])
                rows = event["results"]
                self.assertEqual(len(rows), count)
                self.assertEqual(len({row["key"] for row in rows}), count)
                self.assertEqual(len({row["team"]["name"] for row in rows}), count)
                self.assertEqual([row["order"] for row in rows], list(range(1, count + 1)))
                ranks = [row["rank"] for row in rows]
                self.assertEqual(ranks, sorted(ranks))
                self.assertTrue(all(row["result_url"] for row in rows))
                self.assertTrue(
                    all(row["is_local"] == (row["team"]["country_code"] == "UZB") for row in rows)
                )

    def test_selected_world_finalists_keep_their_original_year_and_team(self):
        for year, country, slug, rank, solved in [
            (2014, "UZB", "icpc-sitdikov-timur", 37, 3),
            (2020, "RUS", "icpc-ildar-yalalov", 35, 6),
            (2024, "DEU", "icpc-asadullo-ganiev", 124, 3),
            (2025, "QAT", "dilshodbek-xojayev", 116, 5),
        ]:
            with self.subTest(year=year):
                final = load_event(year - 1, f"icpc-world-finals-{year}")
                self.assertEqual(final["code"], "ICPC-WF")
                self.assertEqual(final["start_date"][:4], str(2021 if year == 2020 else year))
                (row,) = final["results"]
                self.assertIn(slug, row["team"]["roster_slugs"])
                self.assertEqual(row["team"]["country_code"], country)
                self.assertEqual((row["rank"], row["score"]), (rank, solved))

    def test_same_person_across_ioi_and_icpc_with_changing_teammates(self):
        asadullo = "icpc-asadullo-ganiev"
        for year in range(2015, 2023):
            path = SEASONS / f"{year - 1}-{year}" / "events" / f"ioi-{year}.json"
            rows = json.loads(path.read_text(encoding="utf-8"))["results"]
            ranks = {row["participant"]: row["rank"] for row in rows}
            self.assertEqual(len(ranks), 2 if year == 2015 else 4)
            self.assertEqual(ranks.get(asadullo), {2018: 225, 2019: 206}.get(year))

        for slug, rank, solved, teammate in (
            ("icpc-nwerc-2023", 2, 11, "Egor Gorbachev"),
            ("icpc-euc-2024", 22, 7, "Egor Gorbachev"),
            ("icpc-world-finals-2024", 124, 3, "Niklas Mück"),
        ):
            with self.subTest(contest=slug):
                (row,) = load_event(2023, slug)["results"]
                self.assertEqual((row["rank"], row["score"]), (rank, solved))
                team = row["team"]
                self.assertEqual(team["roster_slugs"][0], asadullo)
                self.assertCountEqual(
                    team["roster"].split(", "), ["Asadullo Ganiev", "Janine Lohse", teammate]
                )

    def test_qatar_qualifiers_share_the_baku_roster_and_use_their_own_route(self):
        final = load_event(2024, "icpc-world-finals-2025")
        self.assertEqual(final["route_memberships"][0]["route_code"], "icpc-acpc")
        team = final["results"][0]["team"]
        self.assertIn("dilshodbek-xojayev", team["roster_slugs"])
        for slug, rank, solved, minutes, medal in (
            ("icpc-qcpc-2024", 1, 11, 1380, None),
            ("icpc-acpc-2024", 10, 8, 595, "bronze"),
        ):
            with self.subTest(contest=slug):
                event = load_event(2024, slug)
                self.assertEqual(event["route_memberships"][0]["route_code"], "icpc-acpc")
                (row,) = event["results"]
                self.assertEqual(row["team"], team)
                self.assertEqual((row["rank"], row["score"]), (rank, solved))
                self.assertEqual(row["penalty_seconds"], minutes * 60)
                self.assertEqual(row.get("medal"), medal)

    def test_northern_eurasia_final_scores_match_attempts(self):
        for path in SEASONS.glob("talabalar-*/events/icpc-northern-eurasia-finals-*.json"):
            event = json.loads(path.read_text(encoding="utf-8"))
            with self.subTest(event=path.stem):
                ranks = [row["rank"] for row in event["results"]]
                self.assertEqual(ranks, sorted(ranks))
                for row in event["results"]:
                    self.assertEqual(row["problem_results"].count("+"), row["score"])

    def test_innopolis_and_uzbekistan_results_keep_distinct_final_stages(self):
        def results(year, stage):
            event = load_event(year, f"icpc-northern-eurasia-finals-{stage}")
            return {
                slug: (row["rank"], row["score"])
                for row in event["results"]
                for slug in row["team"].get("roster_slugs", [])
                if slug
            }

        online = results(2020, "2020")
        onsite = results(2020, "2020-onsite")
        self.assertEqual(online["temurbek-khujaev"], (20, 8))
        self.assertEqual(onsite["temurbek-khujaev"], (33, 3))
        self.assertEqual(online["icpc-nazarbek-boltabayev"], (56, 6))
        self.assertNotIn("icpc-nazarbek-boltabayev", onsite)
        self.assertNotIn("icpc-nazarbek-boltabayev", results(2018, "2018"))
        self.assertEqual(onsite["icpc-jamshidxon-qodirov"], (49, 0))
        self.assertEqual(results(2018, "2018")["icpc-murodjon-davronov"], (261, 0))
        for year in (2018, 2020):
            winner = load_event(year, f"icpc-uzbekistan-{year}")["results"][0]
            self.assertIn("icpc-nazarbek-boltabayev", winner["team"]["roster_slugs"])
        self.assertEqual(results(2018, "2018")["icpc-evgeniy-pak"], (102, 4))
        self.assertEqual(results(2019, "2019")["icpc-muhammad-rahimov"][0], 181)

    def test_curated_rosters_reference_existing_people_and_keep_their_positions(self):
        people = json.loads((SEASONS / "people.json").read_text(encoding="utf-8"))
        self.assertCountEqual(people["order"], people["people"].keys())
        for path in SEASONS.glob("talabalar-*/events/*.json"):
            for row in json.loads(path.read_text(encoding="utf-8")).get("results", []):
                team = row["team"]
                if "roster_slugs" not in team:
                    continue
                with self.subTest(event=path.stem, team=team["name"]):
                    self.assertEqual(len(team["roster_slugs"]), len(team["roster"].split(",")))
                    linked = [slug for slug in team["roster_slugs"] if slug]
                    self.assertEqual(len(linked), len(set(linked)))
                    self.assertTrue(set(linked) <= people["people"].keys())

    def test_2026_finalists_keep_their_international_ranks(self):
        rows = load_event(2026, "icpc-uzbekistan-2026")["results"]
        finalists = load_event(2026, "icpc-northern-eurasia-finals-2026")["results"]
        self.assertEqual(len(finalists), 26)
        self.assertEqual(
            {row["team"]["name"] for row in rows if row.get("category")},
            {row["team"]["name"] for row in finalists},
        )
        self.assertEqual(rows[0]["team"]["name"], "Attack on Contest: THE LAST ATTACK")
        self.assertEqual((rows[0]["score"], rows[0]["penalty_seconds"]), (8, 1059 * 60))
        self.assertEqual((finalists[0]["rank"], finalists[0]["score"]), (52, 6))

    def test_missing_scores_and_zero_scores_are_distinct(self):
        qualifier = load_event(2026, "icpc-uzbekistan-2026-saralash")["results"]
        self.assertEqual(len(qualifier), 200)
        missing = [row for row in qualifier if "score" not in row]
        self.assertEqual(len(missing), 12)
        for row in missing:
            self.assertIn("−9999", row["category"])
            self.assertNotIn("penalty_seconds", row)
            self.assertNotIn("problem_results", row)

        supplement = load_event(2025, "icpc-uzbekistan-2025")["results"][157:]
        self.assertEqual(len(supplement), 42)
        for row in supplement:
            self.assertIn("icpc.global", row["result_url"])
            self.assertEqual(row["score"], 0)
            self.assertNotIn("problem_results", row)
