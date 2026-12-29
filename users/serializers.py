from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Neighborhood


class NeighborhoodSerializer(serializers.ModelSerializer):
    class Meta:
        model = Neighborhood
        fields = ["id", "name"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    neighborhood = serializers.PrimaryKeyRelatedField(
        queryset=Neighborhood.objects.all(), required=False, allow_null=True
    )

    class Meta:
        model = User
        fields = ["username", "email", "password", "neighborhood"]

    def create(self, validated_data):
        neighborhood = validated_data.pop("neighborhood", None)
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        user.profile.neighborhood = neighborhood
        user.profile.save()
        return user