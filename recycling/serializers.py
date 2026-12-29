from rest_framework import serializers
from .models import Activity, Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "barcode", "name", "brand", "material", "source"]


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = [
            "id", "kind", "material", "weight_grams", "product",
            "points_awarded", "created_at",
        ]
        read_only_fields = ["id", "points_awarded", "created_at"]

    def validate(self, attrs):
        # If a scanned product is given but no material, use the product's material
        product = attrs.get("product")
        if product and not attrs.get("material"):
            attrs["material"] = product.material
        return attrs