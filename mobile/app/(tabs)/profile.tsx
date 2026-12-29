import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import { fetchNeighborhoodStats } from "../../src/api/stats";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import { ErrorView, LoadingView } from "../../src/components/StateFeedback";
import { CARD_SHADOW, COLORS, pressStyle } from "../../src/constants/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const { userInfo, signOut } = useAuth();

  const nbQuery = useQuery({
    queryKey: ["stats", "neighborhood"],
    queryFn: fetchNeighborhoodStats,
  });

  async function handleLogout() {
    await signOut();
    router.replace("/(auth)/login");
  }

  if (nbQuery.isLoading) {
    return <LoadingView message="Loading profile..." />;
  }

  if (nbQuery.isError) {
    return (
      <ErrorView
        message={nbQuery.error.message}
        onRetry={() => nbQuery.refetch()}
      />
    );
  }

  const neighborhoodName =
    nbQuery.data?.neighborhood ?? userInfo?.neighborhoodName ?? "Not assigned";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ResponsiveContainer maxWidth={520}>
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={40} color={COLORS.primary} />
          </View>
          <Text style={styles.username}>
            {userInfo?.username ?? "Recycler"}
          </Text>
          <View style={styles.nbPill}>
            <Ionicons name="location" size={16} color={COLORS.primaryDark} />
            <Text style={styles.nbText}>{neighborhoodName}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>
              {userInfo?.username ?? "Unknown"}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Neighborhood</Text>
            <Text style={styles.infoValue}>{neighborhoodName}</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.logoutBtn, pressStyle(pressed)]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingVertical: 20, paddingBottom: 32 },
  avatarCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...CARD_SHADOW,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  username: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  nbPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  nbText: { fontSize: 14, fontWeight: "700", color: COLORS.primaryDark },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...CARD_SHADOW,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  infoLabel: { fontSize: 15, color: COLORS.textSecondary, fontWeight: "500" },
  infoValue: { fontSize: 15, color: COLORS.text, fontWeight: "700" },
  divider: { height: 1, backgroundColor: COLORS.border },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COLORS.danger,
    paddingVertical: 16,
    borderRadius: 14,
    minHeight: 54,
    ...CARD_SHADOW,
  },
  logoutText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
});
