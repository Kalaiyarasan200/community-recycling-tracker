import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import {
  fetchLeaderboard,
  fetchMyStats,
  fetchNeighborhoodStats,
} from "../../src/api/stats";
import { HorizontalBarChart } from "../../src/components/HorizontalBarChart";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import {
  EmptyView,
  ErrorView,
  LoadingView,
} from "../../src/components/StateFeedback";
import { CARD_SHADOW, COLORS, pressStyle } from "../../src/constants/theme";

type Segment = "me" | "neighborhood" | "leaderboard";

export default function StatsScreen() {
  const [segment, setSegment] = useState<Segment>("me");

  const myStatsQuery = useQuery({
    queryKey: ["stats", "me"],
    queryFn: fetchMyStats,
  });

  const nbStatsQuery = useQuery({
    queryKey: ["stats", "neighborhood"],
    queryFn: fetchNeighborhoodStats,
  });

  const leaderboardQuery = useQuery({
    queryKey: ["stats", "leaderboard"],
    queryFn: fetchLeaderboard,
  });

  const activeQuery =
    segment === "me"
      ? myStatsQuery
      : segment === "neighborhood"
        ? nbStatsQuery
        : leaderboardQuery;

  return (
    <View style={styles.screen}>
      {/* Segmented Control */}
      <ResponsiveContainer style={styles.segmentContainer}>
        <View style={styles.segmentWrap}>
          {(
            [
              { key: "me", label: "Me" },
              { key: "neighborhood", label: "Neighborhood" },
              { key: "leaderboard", label: "Leaderboard" },
            ] as const
          ).map((item) => {
            const active = segment === item.key;
            return (
              <Pressable
                key={item.key}
                style={({ pressed }) => [
                  styles.segmentBtn,
                  active && styles.segmentBtnActive,
                  pressStyle(pressed, 0.97),
                ]}
                onPress={() => setSegment(item.key)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ResponsiveContainer>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={activeQuery.isRefetching}
            onRefresh={() => {
              activeQuery.refetch();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <ResponsiveContainer>
          {activeQuery.isLoading ? (
            <LoadingView message="Loading stats..." />
          ) : activeQuery.isError ? (
            <ErrorView
              message={activeQuery.error.message}
              onRetry={() => activeQuery.refetch()}
            />
          ) : segment === "me" && myStatsQuery.data ? (
            <>
              <View style={styles.totalsRow}>
                <View style={styles.totalBox}>
                  <Text style={styles.totalNum}>
                    {myStatsQuery.data.points.toLocaleString()}
                  </Text>
                  <Text style={styles.totalLabel}>Points</Text>
                </View>
                <View style={styles.totalBox}>
                  <Text style={styles.totalNum}>
                    {myStatsQuery.data.activities}
                  </Text>
                  <Text style={styles.totalLabel}>Activities</Text>
                </View>
                <View style={styles.totalBox}>
                  <Text style={styles.totalNum}>
                    {myStatsQuery.data.weight_grams.toLocaleString()} g
                  </Text>
                  <Text style={styles.totalLabel}>Weight</Text>
                </View>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>By Material</Text>
                <HorizontalBarChart data={myStatsQuery.data.by_material} />
              </View>
            </>
          ) : segment === "neighborhood" && nbStatsQuery.data ? (
            !nbStatsQuery.data.neighborhood ? (
              <EmptyView
                icon="people-outline"
                title="No neighborhood yet"
                subtitle="Assign a neighborhood to see collective stats."
              />
            ) : (
              <>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>
                    {nbStatsQuery.data.neighborhood}
                  </Text>
                  <View style={styles.totalsRow}>
                    <View style={styles.totalBox}>
                      <Text style={styles.totalNum}>
                        {nbStatsQuery.data.points.toLocaleString()}
                      </Text>
                      <Text style={styles.totalLabel}>Points</Text>
                    </View>
                    <View style={styles.totalBox}>
                      <Text style={styles.totalNum}>
                        {nbStatsQuery.data.weight_grams.toLocaleString()} g
                      </Text>
                      <Text style={styles.totalLabel}>Weight</Text>
                    </View>
                    <View style={styles.totalBox}>
                      <Text style={styles.totalNum}>
                        {nbStatsQuery.data.residents}
                      </Text>
                      <Text style={styles.totalLabel}>Residents</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Material Breakdown</Text>
                  <HorizontalBarChart data={nbStatsQuery.data.by_material} />
                </View>
              </>
            )
          ) : !leaderboardQuery.data || leaderboardQuery.data.length === 0 ? (
            <EmptyView
              icon="trophy-outline"
              title="Leaderboard is empty"
              subtitle="Neighborhoods will appear once residents log activities."
            />
          ) : (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Neighborhood Leaderboard</Text>
              <View style={styles.leaderList}>
                {leaderboardQuery.data.map((entry, idx) => (
                  <View key={entry.neighborhood__name} style={styles.leaderRow}>
                    <View style={styles.rankBadge}>
                      {idx === 0 ? (
                        <Ionicons name="trophy" size={18} color={COLORS.gold} />
                      ) : (
                        <Text style={styles.rankText}>{idx + 1}</Text>
                      )}
                    </View>
                    <View style={styles.leaderInfo}>
                      <Text style={styles.leaderName}>
                        {entry.neighborhood__name}
                      </Text>
                      <Text style={styles.leaderWeight}>
                        {entry.weight_grams.toLocaleString()} g diverted
                      </Text>
                    </View>
                    <Text style={styles.leaderPoints}>
                      {entry.points.toLocaleString()} pts
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  segmentContainer: { paddingTop: 14, paddingBottom: 4 },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 14,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: COLORS.surface,
    ...CARD_SHADOW,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  content: { paddingVertical: 12, paddingBottom: 32 },
  totalsRow: { flexDirection: "row", gap: 10 },
  totalBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    gap: 4,
    ...CARD_SHADOW,
  },
  totalNum: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  totalLabel: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
    ...CARD_SHADOW,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },
  leaderList: { gap: 12 },
  leaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  leaderInfo: { flex: 1 },
  leaderName: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  leaderWeight: { fontSize: 13, color: COLORS.textSecondary },
  leaderPoints: { fontSize: 15, fontWeight: "800", color: COLORS.primary },
});
