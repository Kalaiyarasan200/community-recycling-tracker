from django.urls import path
from rest_framework.routers import SimpleRouter
from .views import ActivityViewSet, DropOffLocationListView, ProductLookupView

router = SimpleRouter()
router.register("activities", ActivityViewSet, basename="activity")

urlpatterns = router.urls + [
    path("products/lookup/", ProductLookupView.as_view(), name="product-lookup"),
    path("locations/", DropOffLocationListView.as_view(), name="locations"),
]