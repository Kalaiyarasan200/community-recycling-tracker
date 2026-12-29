from django.shortcuts import render

# Create your views here.
from rest_framework import generics, permissions, response, status
from rest_framework.authtoken.models import Token
from .models import Neighborhood
from .serializers import NeighborhoodSerializer, RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return response.Response(
            {"token": token.key, "username": user.username},
            status=status.HTTP_201_CREATED,
        )


class NeighborhoodListView(generics.ListAPIView):
    queryset = Neighborhood.objects.all().order_by("name")
    serializer_class = NeighborhoodSerializer
    permission_classes = [permissions.AllowAny]