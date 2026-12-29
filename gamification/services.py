from recycling.models import Activity, ActivityKind

BASE_POINTS_BY_KIND = {
    ActivityKind.RECYCLE: 10,
    ActivityKind.REDUCE: 15,
    ActivityKind.COMPOST: 12,
    ActivityKind.REUSE: 15,
}


def award_for_activity(activity: Activity) -> tuple[int, list[str]]:
    """Calculate and persist points for an activity, returning (points, new_badges)."""
    base_points = BASE_POINTS_BY_KIND.get(activity.kind, 10)
    weight_bonus = activity.weight_grams // 100
    points = base_points + weight_bonus

    activity.points_awarded = points
    activity.save(update_fields=["points_awarded"])

    new_badges: list[str] = []
    if Activity.objects.filter(user=activity.user).count() == 1:
        new_badges.append("first_activity")

    return points, new_badges

from django.db import transaction
from django.db.models import Count, Sum

from recycling.models import Activity
from .models import Badge, PointTransaction, UserBadge

# Base points for each kind of action
BASE_POINTS = {"recycle": 10, "reduce": 15, "compost": 12, "reuse": 20}
# Extra points for heavier items: +1 per 100 g, capped
MAX_WEIGHT_BONUS = 50


def calculate_points(kind, weight_grams):
    base = BASE_POINTS.get(kind, 5)
    bonus = min(weight_grams // 100, MAX_WEIGHT_BONUS)
    return base + bonus


@transaction.atomic
def award_for_activity(activity):
    """Give points for one activity, record them, and check for new badges."""
    points = calculate_points(activity.kind, activity.weight_grams)

    activity.points_awarded = points
    activity.save(update_fields=["points_awarded"])

    PointTransaction.objects.create(
        user=activity.user,
        activity=activity,
        points=points,
        reason=f"Logged: {activity.get_kind_display()}",
    )
    new_badges = _check_badges(activity.user)
    return points, new_badges


def _check_badges(user):
    count = Activity.objects.filter(user=user).count()
    earned = []
    eligible = Badge.objects.filter(threshold__lte=count).exclude(userbadge__user=user)
    for badge in eligible:
        UserBadge.objects.create(user=user, badge=badge)
        earned.append({"code": badge.code, "name": badge.name})
    return earned


def total_points(user):
    return PointTransaction.objects.filter(user=user).aggregate(t=Sum("points"))["t"] or 0