from django.urls import path
from .views import LeaderboardView, MyStatsView, NeighborhoodStatsView

urlpatterns = [
    path("stats/me/", MyStatsView.as_view(), name="stats-me"),
    path("stats/neighborhood/", NeighborhoodStatsView.as_view(), name="stats-neighborhood"),
    path("stats/leaderboard/", LeaderboardView.as_view(), name="stats-leaderboard"),
]