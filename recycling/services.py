import requests
from .models import MaterialType, Product

OFF_URL = "https://world.openfoodfacts.org/api/v2/product/{barcode}.json"

# Keywords found in packaging tags -> our material type
PACKAGING_MAP = [
    ("plastic", MaterialType.PLASTIC),
    ("pet", MaterialType.PLASTIC),
    ("paper", MaterialType.PAPER),
    ("cardboard", MaterialType.PAPER),
    ("glass", MaterialType.GLASS),
    ("metal", MaterialType.METAL),
    ("alumin", MaterialType.METAL),
    ("can", MaterialType.METAL),
]


def guess_material(packaging_tags):
    text = " ".join(packaging_tags).lower()
    for keyword, material in PACKAGING_MAP:
        if keyword in text:
            return material
    return MaterialType.OTHER


def fetch_from_open_food_facts(barcode):
    """Ask the free Open Food Facts API about a barcode. Returns a Product or None."""
    try:
        resp = requests.get(
            OFF_URL.format(barcode=barcode),
            timeout=8,
            headers={"User-Agent": "CommunityRecyclingTracker/1.0"},
        )
        resp.raise_for_status()
    except requests.RequestException:
        return None

    data = resp.json()
    if data.get("status") != 1:
        return None

    info = data["product"]
    name = (info.get("product_name") or "Unknown product")[:200]
    brand = (info.get("brands") or "").split(",")[0].strip()[:120]
    material = guess_material(info.get("packaging_tags", []))

    # Save it so the next scan of this barcode is instant and offline-safe
    product, _ = Product.objects.update_or_create(
        barcode=barcode,
        defaults={
            "name": name,
            "brand": brand,
            "material": material,
            "source": "openfoodfacts",
        },
    )
    return product