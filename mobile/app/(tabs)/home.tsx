import React from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import { fetchMyStats, fetchNeighborhoodStats } from "../../src/api/stats";
import { fetchActivities } from "../../src/api/activities";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import {
  EmptyView,
  ErrorView,
  LoadingView,
} from "../../src/components/StateFeedback";
import {
  CARD_SHADOW,
  COLORS,
  KIND_LABELS,
  MATERIAL_LABELS,
  pressStyle,
} from "../../src/constants/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { userInfo } = useAuth();

  const myStatsQuery = useQuery({
    queryKey: ["stats", "me"],
    queryFn: fetchMyStats,
  });

  const neighborhoodQuery = useQuery({
    queryKey: ["stats", "neighborhood"],
    queryFn: fetchNeighborhoodStats,
  });

  const activitiesQuery = useQuery({
    queryKey: ["activities"],
    queryFn: fetchActivities,
  });

  const isRefreshing =
    myStatsQuery.isRefetching ||
    neighborhoodQuery.isRefetching ||
    activitiesQuery.isRefetching;

  function onRefresh() {
    myStatsQuery.refetch();
    neighborhoodQuery.refetch();
    activitiesQuery.refetch();
  }

  const isInitialLoading =
    myStatsQuery.isLoading ||
    neighborhoodQuery.isLoading ||
    activitiesQuery.isLoading;

  if (isInitialLoading) {
    return <LoadingView message="Loading your eco dashboard..." />;
  }

  const firstError =
    myStatsQuery.error ?? neighborhoodQuery.error ?? activitiesQuery.error;

  if (firstError) {
    return <ErrorView message={firstError.message} onRetry={onRefresh} />;
  }

  const myStats = myStatsQuery.data;
  const nbStats = neighborhoodQuery.data;
  const recentActivities = (activitiesQuery.data ?? []).slice(0, 5);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.primary}
        />
      }
    >
      <ResponsiveContainer>
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingTextWrap}>
            <Text style={styles.greeting}>
              Hello, {userInfo?.username ?? "Recycler"}
            </Text>
            <Text style={styles.subGreeting}>
              {nbStats?.neighborhood
                ? `${nbStats.neighborhood} Community`
                : "Every gram counts!"}
            </Text>
          </View>
          <View style={styles.leafBadge}>
            <Ionicons name="leaf" size={24} color={COLORS.primary} />
          </View>
        </View>

        {/* Big Log Activity CTA */}
        <Pressable
          style={({ pressed }) => [styles.ctaButton, pressStyle(pressed)]}
          onPress={() => router.push("/(tabs)/scan")}
        >
          <View style={styles.ctaIconWrap}>
            <Ionicons name="barcode-outline" size={26} color="#FFFFFF" />
          </View>
          <View style={styles.ctaTextWrap}>
            <Text style={styles.ctaTitle}>Log Activity</Text>
            <Text style={styles.ctaSubtitle}>
              Scan a barcode or enter an item manually
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
        </Pressable>

        {/* Interactive Points Card */}
        <Pressable
          style={({ pressed }) => [styles.pointsCard, pressStyle(pressed)]}
          onPress={() => router.push("/(tabs)/stats")}
        >
          <View style={styles.pointsHeader}>
            <Text style={styles.pointsLabel}>Your Impact Points</Text>
            <Ionicons name="sparkles" size={22} color={COLORS.gold} />
          </View>
          <Text style={styles.pointsValue}>
            {(myStats?.points ?? 0).toLocaleString()} pts
          </Text>
          <View style={styles.pointsMetaRow}>
            <Text style={styles.pointsMeta}>
              {myStats?.activities ?? 0} activities
            </Text>
            <Text style={styles.pointsMeta}>•</Text>
            <Text style={styles.pointsMeta}>
              {(myStats?.weight_grams ?? 0).toLocaleString()} g recycled
            </Text>
          </View>
        </Pressable>

        {/* Badges Earned */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Badges Earned</Text>
          {!myStats?.badges || myStats.badges.length === 0 ? (
            <EmptyView
              icon="ribbon-outline"
              title="No badges yet"
              subtitle="Log your first recycling activity to unlock a badge!"
            />
          ) : (
            <View style={styles.badgesWrap}>
              {myStats.badges.map((badge) => (
                <View key={badge} style={styles.badgePill}>
                  <Ionicons name="ribbon" size={16} color={COLORS.primary} />
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Neighborhood Totals */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {nbStats?.neighborhood
              ? `${nbStats.neighborhood} Totals`
              : "Neighborhood Totals"}
          </Text>
          {!nbStats?.neighborhood ? (
            <EmptyView
              icon="people-outline"
              title="No neighborhood assigned"
              subtitle="Join a neighborhood to see community impact."
            />
          ) : (
            <View style={styles.statGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>
                  {nbStats.points.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Points</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>
                  {nbStats.weight_grams.toLocaleString()} g
                </Text>
                <Text style={styles.statLabel}>Diverted</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{nbStats.residents}</Text>
                <Text style={styles.statLabel}>Residents</Text>
              </View>
            </View>
          )}
        </View>

        {/* Last 5 Activities */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          {recentActivities.length === 0 ? (
            <EmptyView
              icon="time-outline"
              title="No activities yet"
              subtitle="Tap Log Activity above to record your first item."
            />
          ) : (
            <View style={styles.activityList}>
              {recentActivities.map((act) => (
                <View key={act.id} style={styles.activityRow}>
                  <View style={styles.activityIcon}>
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={COLORS.primary}
                    />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityTitle}>
                      {KIND_LABELS[act.kind] ?? act.kind} •{" "}
                      {MATERIAL_LABELS[act.material] ?? act.material}
                    </Text>
                    <Text style={styles.activityMeta}>
                      {act.weight_grams} g •{" "}
                      {new Date(act.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.pointsBadge}>
                    <Text style={styles.activityPoints}>
                      +{act.points_awarded} pts
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingVertical: 16, paddingBottom: 32 },
  greetingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  greetingTextWrap: { flex: 1 },
  greeting: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  subGreeting: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  leafBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 16,
    minHeight: 74,
    ...CARD_SHADOW,
  },
  ctaIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaTextWrap: { flex: 1 },
  ctaTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  ctaSubtitle: { color: "#DCF2E5", fontSize: 13, marginTop: 2 },
  pointsCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 18,
    padding: 20,
    gap: 8,
    ...CARD_SHADOW,
  },
  pointsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pointsLabel: { color: "#CBEAD7", fontSize: 14, fontWeight: "600" },
  pointsValue: { color: "#FFFFFF", fontSize: 34, fontWeight: "800" },
  pointsMetaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pointsMeta: { color: "#CBEAD7", fontSize: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...CARD_SHADOW,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },
  badgesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  badgeText: { color: COLORS.primaryDark, fontWeight: "700", fontSize: 13 },
  statGrid: { flexDirection: "row", gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  statNum: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: "600" },
  activityList: { gap: 12 },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  activityInfo: { flex: 1 },
  activityTitle: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  activityMeta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  pointsBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  activityPoints: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
});
