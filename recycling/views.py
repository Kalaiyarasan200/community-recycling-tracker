from django.shortcuts import render

# Create your views here.
from math import asin, cos, radians, sin, sqrt

from rest_framework import mixins, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from gamification.services import award_for_activity
from .models import DropOffLocation
from .serializers import ActivitySerializer, ProductSerializer
from .models import Activity
from .services import fetch_from_open_food_facts
from .models import Product


class ActivityViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = ActivitySerializer

    def get_queryset(self):
        return Activity.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        profile = self.request.user.profile
        activity = serializer.save(
            user=self.request.user,
            neighborhood=profile.neighborhood,
        )
        # Points and badges are decided on the server, never on the phone
        _, self._new_badges = award_for_activity(activity)

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        response.data["new_badges"] = getattr(self, "_new_badges", [])
        return response


class ProductLookupView(APIView):
    def get(self, request):
        barcode = request.query_params.get("barcode", "").strip()
        if not barcode:
            return Response({"detail": "barcode is required"}, status=400)

        product = Product.objects.filter(barcode=barcode).first()
        if product:
            return Response({"source": "cache", **ProductSerializer(product).data})

        product = fetch_from_open_food_facts(barcode)
        if product is None:
            return Response({"detail": "Product not found"}, status=404)
        return Response({"source": "openfoodfacts", **ProductSerializer(product).data})


def haversine_km(lat1, lon1, lat2, lon2):
    """Straight-line distance between two GPS points in kilometres."""
    r = 6371
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
    return 2 * r * asin(sqrt(a))


class DropOffLocationListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            lat = float(request.query_params["lat"])
            lng = float(request.query_params["lng"])
        except (KeyError, ValueError):
            return Response({"detail": "lat and lng must be numbers"}, status=400)

        material = request.query_params.get("material")
        results = []
        for loc in DropOffLocation.objects.all():
            if material and material not in loc.accepts:
                continue
            results.append({
                "id": loc.id,
                "name": loc.name,
                "address": loc.address,
                "latitude": float(loc.latitude),
                "longitude": float(loc.longitude),
                "accepts": loc.accepts,
                "distance_km": round(
                    haversine_km(lat, lng, float(loc.latitude), float(loc.longitude)), 2
                ),
            })

        results.sort(key=lambda r: r["distance_km"])
        return Response(results[:20])