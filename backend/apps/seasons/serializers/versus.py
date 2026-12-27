from rest_framework import serializers


class VersusPairSerializer(serializers.Serializer):
    key = serializers.CharField()
    number = serializers.IntegerField(min_value=1)
    archived = serializers.BooleanField(required=False)
    a = serializers.SlugField()
    b = serializers.SlugField()
    pick = serializers.SlugField()
    why = serializers.CharField()


class VersusChoicesSerializer(serializers.Serializer):
    choices = serializers.DictField(child=serializers.SlugField())


class VersusStateSerializer(VersusChoicesSerializer):
    pairs = VersusPairSerializer(many=True)


class VersusVoteSerializer(serializers.Serializer):
    key = serializers.CharField(max_length=441)
    selected = serializers.SlugField(max_length=220, allow_null=True)
    previous = serializers.SlugField(max_length=220, allow_null=True)
