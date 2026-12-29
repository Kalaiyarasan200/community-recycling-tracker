from django.core.management.base import BaseCommand
from gamification.models import Badge
from recycling.models import DropOffLocation
from users.models import Neighborhood


class Command(BaseCommand):
    help = "Load demo neighborhoods, drop-off points and badges"

    def handle(self, *args, **options):
        for name in ["Maple Street", "Riverside", "Hill Top"]:
            Neighborhood.objects.get_or_create(name=name)

        # Replace these example coordinates with real drop-off points
        DropOffLocation.objects.get_or_create(
            name="City Recycling Center",
            defaults={
                "address": "12 Main Road",
                "latitude": "40.712800",
                "longitude": "-74.006000",
                "accepts": ["plastic", "paper", "glass", "metal"],
            },
        )
        DropOffLocation.objects.get_or_create(
            name="E-Waste Drop Point",
            defaults={
                "address": "45 Market Street",
                "latitude": "40.715000",
                "longitude": "-74.009000",
                "accepts": ["ewaste", "metal"],
            },
        )

        Badge.objects.get_or_create(
            code="first-step",
            defaults={"name": "First Step", "description": "Log your first activity", "threshold": 1},
        )
        Badge.objects.get_or_create(
            code="eco-warrior",
            defaults={"name": "Eco Warrior", "description": "Log 25 activities", "threshold": 25},
        )

        self.stdout.write(self.style.SUCCESS("Demo data loaded"))