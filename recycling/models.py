from django.db import models
from django.conf import settings
# Create your models here.

class MaterialType(models.TextChoices):
    PLASTIC = "plastic", "Plastic"
    PAPER = "paper", "Paper & cardboard"
    GLASS = "glass", "Glass"
    METAL = "metal", "Metal"
    ORGANIC = "organic", "Organic / compost"
    EWASTE = "ewaste", "E-waste"
    OTHER = "other", "Other"


class ActivityKind(models.TextChoices):
    RECYCLE = "recycle", "Recycled"
    REDUCE = "reduce", "Waste reduction"
    COMPOST = "compost", "Composted"
    REUSE = "reuse", "Reused"


class Product(models.Model):
    barcode = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=200)
    brand = models.CharField(max_length=120, blank=True)
    material = models.CharField(
        max_length=20, choices=MaterialType.choices, default=MaterialType.OTHER
    )
    source = models.CharField(max_length=30, default="manual")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.barcode})"


class DropOffLocation(models.Model):
    name = models.CharField(max_length=150)
    address = models.CharField(max_length=255)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    accepts = models.JSONField(default=list, help_text='e.g. ["plastic", "paper"]')

    def __str__(self):
        return self.name


class Activity(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="activities"
    )
    neighborhood = models.ForeignKey(
        "users.Neighborhood",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="activities",
    )
    kind = models.CharField(max_length=20, choices=ActivityKind.choices)
    material = models.CharField(
        max_length=20, choices=MaterialType.choices, default=MaterialType.OTHER
    )
    weight_grams = models.PositiveIntegerField(default=0)
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.SET_NULL)
    points_awarded = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} {self.kind} {self.weight_grams}g"