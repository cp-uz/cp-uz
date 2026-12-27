from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import extend_schema
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from ..serializers.versus import (
    VersusChoicesSerializer,
    VersusStateSerializer,
    VersusVoteSerializer,
)
from ..versus import available_pairs, choices_for, save_choice


@method_decorator(never_cache, name="dispatch")
class VersusView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "versus"

    @extend_schema(tags=["Seasons"], responses=VersusStateSerializer)
    def get(self, request):
        choices = choices_for(request.user)
        return Response({"pairs": available_pairs(choices), "choices": choices})

    @extend_schema(
        tags=["Seasons"],
        request=VersusVoteSerializer,
        responses={200: VersusChoicesSerializer, 409: VersusChoicesSerializer},
    )
    def put(self, request):
        vote = VersusVoteSerializer(data=request.data)
        vote.is_valid(raise_exception=True)
        saved = save_choice(user=request.user, **vote.validated_data)
        return Response(
            {"choices": choices_for(request.user)},
            status=status.HTTP_200_OK if saved else status.HTTP_409_CONFLICT,
        )
