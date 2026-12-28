from rest_framework import serializers

from ..models import (
    Participant,
    ParticipantPlatformAccount,
    ResultEntry,
    Team,
    TeamMember,
)


class ParticipantPlatformAccountSerializer(serializers.ModelSerializer):
    platform_label = serializers.CharField(source="get_platform_display", read_only=True)

    class Meta:
        model = ParticipantPlatformAccount
        fields = (
            "id",
            "platform",
            "platform_label",
            "handle",
            "url",
            "title",
            "is_verified",
            "max_rating_title",
            "max_rating",
            "rating_date",
            "order",
        )


class ParticipantSerializer(serializers.ModelSerializer):
    aliases = serializers.SerializerMethodField()

    class Meta:
        model = Participant
        fields = (
            "id",
            "full_name",
            "slug",
            "country_code",
            "region",
            "school",
            "handle",
            "bio",
            "photo_url",
            "aliases",
        )

    def get_aliases(self, obj) -> list[str]:
        return [alias.name for alias in obj.aliases.all()]


class StandingSerializer(serializers.Serializer):
    slug = serializers.SlugField()
    full_name = serializers.CharField()
    photo_url = serializers.CharField(allow_blank=True)
    school = serializers.CharField(allow_blank=True)
    university = serializers.CharField(allow_blank=True)
    team_name = serializers.CharField(allow_blank=True)
    school_count = serializers.IntegerField()
    university_count = serializers.IntegerField()
    medals = serializers.IntegerField()
    cf_handle = serializers.CharField(allow_blank=True)
    cf_max_rating = serializers.IntegerField(allow_null=True)
    cf_max_title = serializers.CharField(allow_blank=True)
    cf_date = serializers.DateField(allow_null=True)
    highlight = serializers.CharField(allow_blank=True)


class ParticipantSeasonResultSerializer(serializers.ModelSerializer):
    season_slug = serializers.CharField(source="event.season.slug", read_only=True)
    audience = serializers.CharField(source="event.season.audience", read_only=True)
    team_name = serializers.CharField(source="team.name", read_only=True, default="")
    university = serializers.CharField(source="university_name", read_only=True, default="")
    event_slug = serializers.CharField(source="event.slug", read_only=True)
    event_title = serializers.CharField(source="event.title", read_only=True)
    event_short_title = serializers.CharField(source="event.short_title", read_only=True)
    event_start_date = serializers.DateField(
        source="event.start_date", read_only=True, allow_null=True
    )
    event_end_date = serializers.DateField(source="event.end_date", read_only=True, allow_null=True)

    class Meta:
        model = ResultEntry
        fields = (
            "id",
            "event_slug",
            "event_title",
            "event_short_title",
            "event_start_date",
            "event_end_date",
            "season_slug",
            "audience",
            "team_name",
            "university",
            "rank",
            "score",
            "score_label",
            "medal",
            "award_title",
            "category",
            "result_url",
            "order",
        )


class ParticipantDetailSerializer(ParticipantSerializer):
    standing = StandingSerializer(read_only=True)
    platform_accounts = ParticipantPlatformAccountSerializer(many=True, read_only=True)
    season_results = ParticipantSeasonResultSerializer(many=True, read_only=True)

    class Meta(ParticipantSerializer.Meta):
        fields = ParticipantSerializer.Meta.fields + (
            "platform_accounts",
            "season_results",
            "standing",
        )


class TeamMemberSerializer(serializers.ModelSerializer):
    participant = ParticipantSerializer(read_only=True)

    class Meta:
        model = TeamMember
        fields = ("role", "order", "participant")


class TeamSerializer(serializers.ModelSerializer):
    members = TeamMemberSerializer(many=True, read_only=True)

    class Meta:
        model = Team
        fields = ("id", "name", "code", "country_code", "school", "roster", "members")


class ResultEntrySerializer(serializers.ModelSerializer):
    participant = ParticipantSerializer(read_only=True, allow_null=True)
    team = TeamSerializer(read_only=True, allow_null=True)

    class Meta:
        model = ResultEntry
        fields = (
            "id",
            "rank",
            "score",
            "score_label",
            "penalty_seconds",
            "problem_results",
            "medal",
            "award_title",
            "category",
            "is_local",
            "result_url",
            "notes",
            "order",
            "participant",
            "team",
        )
