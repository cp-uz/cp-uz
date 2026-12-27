from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from ..selectors.people import public_profiles
from ..serializers.participants import ParticipantDetailSerializer, StandingSerializer


class PeopleView(APIView):
    permission_classes = (permissions.AllowAny,)

    @extend_schema(tags=["Seasons"], responses=StandingSerializer(many=True))
    def get(self, request):
        standings = [p.standing for p in public_profiles()]
        return Response(StandingSerializer(standings, many=True).data)


class ParticipantDetailView(APIView):
    permission_classes = (permissions.AllowAny,)

    @extend_schema(tags=["Seasons"], responses=ParticipantDetailSerializer)
    def get(self, request, participant_slug, season_slug=None):
        person = next(public_profiles(slug=participant_slug, season_slug=season_slug), None)
        if person is None:
            raise Http404
        return Response(ParticipantDetailSerializer(person).data)
