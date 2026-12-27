from django.conf import settings
from django.db import models

from common.models import TimeStampedModel

from .participants import Participant


class VersusChoice(TimeStampedModel):
    """One current preference per user and unordered pair, even if cards swap sides."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    first = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name="+")
    second = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name="+")
    winner = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name="+")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=("user", "first", "second"), name="versus_unique_vote"
            ),
            models.CheckConstraint(
                condition=models.Q(first__lt=models.F("second")), name="versus_pair_order"
            ),
            models.CheckConstraint(
                condition=models.Q(winner=models.F("first")) | models.Q(winner=models.F("second")),
                name="versus_winner_in_pair",
            ),
        ]

    def __str__(self):
        return f"{self.first} / {self.second} → {self.winner}"
