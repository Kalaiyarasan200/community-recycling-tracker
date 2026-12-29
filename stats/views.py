from django.shortcuts import render

# Create your views here.
from django.db.models import Count, Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from gamification.models import UserBadge
from gamification.services import total_points
from recycling.models import Activity


class MyStatsView(APIView):
    def get(self, request):
        qs = Activity.objects.filter(user=request.user)
        totals = qs.aggregate(activities=Count("id"), weight_grams=Sum("weight_grams"))
        by_material = list(
            qs.values("material")
            .annotate(weight_grams=Sum("weight_grams"), count=Count("id"))
            .order_by("-weight_grams")
        )
        badges = list(
            UserBadge.objects.filter(user=request.user).values_list("badge__name", flat=True)
        )
        return Response({
            "points": total_points(request.user),
            "activities": totals["activities"] or 0,
            "weight_grams": totals["weight_grams"] or 0,
            "by_material": by_material,
            "badges": badges,
        })


class NeighborhoodStatsView(APIView):
    def get(self, request):
        hood = request.user.profile.neighborhood
        if hood is None:
            return Response({"detail": "Set your neighborhood first"}, status=400)

        qs = Activity.objects.filter(neighborhood=hood)
        totals = qs.aggregate(
            activities=Count("id"),
            weight_grams=Sum("weight_grams"),
            points=Sum("points_awarded"),
            residents=Count("user", distinct=True),
        )
        by_material = list(
            qs.values("material")
            .annotate(weight_grams=Sum("weight_grams"))
            .order_by("-weight_grams")
        )
        return Response({
            "neighborhood": hood.name,
            "activities": totals["activities"] or 0,
            "weight_grams": totals["weight_grams"] or 0,
            "points": totals["points"] or 0,
            "residents": totals["residents"] or 0,
            "by_material": by_material,
        })


class LeaderboardView(APIView):
    def get(self, request):
        rows = (
            Activity.objects.exclude(neighborhood=None)
            .values("neighborhood__name")
            .annotate(points=Sum("points_awarded"), weight_grams=Sum("weight_grams"))
            .order_by("-points")[:10]
        )
        return Response(list(rows))