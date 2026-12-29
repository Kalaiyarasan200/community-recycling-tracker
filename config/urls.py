"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include


def root_view(request):
    """Return a JSON overview of available API endpoints at the root URL."""
    return JsonResponse({
        "status": "ok",
        "message": "Community Recycling Tracker API is running.",
        "endpoints": {
            "admin": "/admin/",
            "register": "/api/auth/register/",
            "login": "/api/auth/login/",
            "product_lookup": "/api/products/lookup/?barcode=3017620422003",
            "activities": "/api/activities/",
            "stats_me": "/api/stats/me/",
            "stats_neighborhood": "/api/stats/neighborhood/",
            "stats_leaderboard": "/api/stats/leaderboard/",
            "locations": "/api/locations/?lat=40.71&lng=-74.00&material=plastic",
        },
    })


urlpatterns = [
    path("", root_view, name="root"),
    path("admin/", admin.site.urls),
    path("api/", include("users.urls")),
    path("api/", include("recycling.urls")),
    path("api/", include("stats.urls")),
]