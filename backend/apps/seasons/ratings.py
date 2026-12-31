"""Read contest peaks from public profiles. Only fixed platform hosts are used."""

import json
import re
from dataclasses import dataclass
from html import unescape
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen


@dataclass(frozen=True)
class Peak:
    value: int
    title: str

    def __post_init__(self):
        if type(self.value) is not int or not 0 < self.value < 100000:
            raise ValueError("No rated contests")
        if not isinstance(self.title, str) or len(self.title) > 64:
            raise ValueError("Invalid rank")


def fetch(url: str) -> str:
    request = Request(url, headers={"User-Agent": "cp.uz public contest profiles/1.0"})
    with urlopen(request, timeout=12) as response:
        return response.read(4 * 1024 * 1024).decode("utf-8")


def codeforces_peaks(handles: list[str]) -> dict[str, Peak]:
    query = urlencode({"handles": ";".join(handles), "lang": "en"})
    data = json.loads(fetch("https://codeforces.com/api/user.info?" + query))
    if data.get("status") != "OK":
        raise ValueError("Codeforces request failed")
    return {
        row["handle"].casefold(): Peak(row["maxRating"], row["maxRank"].title())
        for row in data["result"]
        if row.get("maxRating") and row.get("maxRank")
    }


def atcoder_peak(page: str) -> Peak:
    # The English Algorithm profile reports the highest Dan/Kyu next to its rating.
    row = re.search(r"<th[^>]*>\s*Highest Rating\s*</th>\s*<td[^>]*>(.*?)</td>", page, re.S)
    if not row:
        raise ValueError("AtCoder highest rating unavailable")
    cell = unescape(re.sub(r"<[^>]+>", " ", row[1]))
    value = re.search(r"\b\d+\b", cell)
    title = re.search(r"\b\d+\s+(?:Dan|Kyu)\b", cell, re.I)
    if not value:
        raise ValueError("AtCoder rating unavailable")
    return Peak(int(value[0]), " ".join(title[0].split()) if title else "")


ROBO_TITLES = (
    (3000, "Legendary Grandmaster"),
    (2700, "International Grandmaster"),
    (2400, "Grandmaster"),
    (2200, "International Master"),
    (2000, "Master"),
    (1800, "Candidate Master"),
    (1700, "Expert"),
    (1600, "Specialist"),
    (0, "Pupil"),
)


def robocontest_peak(page: str, handle: str) -> Peak:
    script = re.search(r'<script\b[^>]*\bdata-page="robo-app"[^>]*>(.*?)</script>', page, re.S)
    if not script:
        raise ValueError("RoboContest public profile unavailable")
    data = json.loads(script[1])["props"]
    if data["profile"]["username"].casefold() != handle.casefold():
        raise ValueError("RoboContest handle mismatch")
    history = [row["rating"] for row in data["ratingHistory"] if type(row.get("rating")) is int]
    if not history:
        raise ValueError("No RoboContest history")
    current = data["stats"]["contestRating"]
    value = max(history + [current]) if type(current) is int else max(history)
    return Peak(value, next((name for floor, name in ROBO_TITLES if value >= floor), ""))


def platform_peak(platform: str, handle: str) -> Peak:
    name = quote(handle, safe="")
    if platform == "atcoder":
        return atcoder_peak(fetch(f"https://atcoder.jp/users/{name}?lang=en"))
    if platform == "kepuz":
        row = json.loads(fetch(f"https://kep.uz/api/contests-rating/{name}/"))
        if row["username"].casefold() != handle.casefold():
            raise ValueError("KEP handle mismatch")
        # KEP also returns the starting rating for users who have never competed.
        if row.get("contestantsCount") == 0:
            raise ValueError("No KEP contest history")
        return Peak(row["maxRating"], row["maxRatingTitle"])
    if platform == "robocontest":
        return robocontest_peak(fetch(f"https://robocontest.uz/profile/{name}"), handle)
    raise ValueError("Unknown platform")
