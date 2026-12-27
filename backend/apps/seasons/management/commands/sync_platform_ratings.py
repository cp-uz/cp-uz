"""Update only linked public accounts. Failures leave the previous peak intact."""

import time
from datetime import timedelta
from http.client import HTTPException

from django.core.management.base import BaseCommand
from django.db import close_old_connections
from django.utils import timezone

from apps.seasons.models import ParticipantPlatformAccount as Account
from apps.seasons.ratings import codeforces_peaks, platform_peak

SOURCE_ERRORS = (OSError, HTTPException, KeyError, ValueError, TypeError, AttributeError)


def next_update(now):
    target = now.replace(hour=4, minute=0, second=0, microsecond=0)
    return target if target > now else target + timedelta(days=1)


class Command(BaseCommand):
    help = "Ochiq profillardagi eng yuqori reyting va unvonlarni yangilaydi."

    def add_arguments(self, parser):
        parser.add_argument(
            "--daily", action="store_true", help="Har kuni Toshkent vaqti bilan 04:00 da ishlash."
        )
        parser.add_argument(
            "--force", action="store_true", help="Bugun yangilanganlarni ham tekshirish."
        )
        parser.add_argument("--platform", choices=Account.Platform.values)

    def handle(self, *args, **options):
        if options["daily"]:
            # Allow deployment checks to finish before visiting external services.
            time.sleep(180)
        while True:
            close_old_connections()
            self.refresh(options["platform"], options["force"])
            if not options["daily"]:
                break
            close_old_connections()
            now = timezone.localtime()
            time.sleep((next_update(now) - now).total_seconds())

    def refresh(self, platform, force):
        today = timezone.localdate()
        accounts = Account.objects.filter(
            is_public=True, participant__is_active=True, participant__in_directory=True
        ).order_by("platform", "handle")
        if platform:
            accounts = accounts.filter(platform=platform)
        if not force:
            accounts = accounts.exclude(rating_date__gte=today)
        accounts = list(accounts)
        cf = [item.handle for item in accounts if item.platform == Account.Platform.CODEFORCES]
        peaks = {}
        for start in range(0, len(cf), 50):
            if start:
                time.sleep(2.1)
            try:
                peaks.update(codeforces_peaks(cf[start : start + 50]))
            except SOURCE_ERRORS as exc:
                self.stderr.write(f"Codeforces: {type(exc).__name__}")
        updated = 0
        previous = None
        for account in accounts:
            try:
                if account.platform == Account.Platform.CODEFORCES:
                    peak = peaks[account.handle.casefold()]
                else:
                    if previous == account.platform:
                        time.sleep(1)
                    previous = account.platform
                    peak = platform_peak(account.platform, account.handle)
            except SOURCE_ERRORS as exc:
                self.stderr.write(f"{account.platform} @{account.handle}: {type(exc).__name__}")
                continue

            values = {"rating_date": today}
            if account.max_rating is None or peak.value >= account.max_rating:
                values.update(max_rating=peak.value, max_rating_title=peak.title)
            # A platform may have returned a partial history. Keep a higher recorded peak.
            updated += Account.objects.filter(
                pk=account.pk,
                handle=account.handle,
                platform=account.platform,
                is_public=True,
                max_rating=account.max_rating,
            ).update(**values)
        self.stdout.write(f"Yangilandi: {updated}/{len(accounts)}")
