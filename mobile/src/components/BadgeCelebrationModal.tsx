import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";
import type { BadgeAward } from "../types";

export function BadgeCelebrationModal({
  visible,
  badges,
  pointsAwarded,
  onClose,
}: {
  visible: boolean;
  badges: BadgeAward[];
  pointsAwarded: number;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.trophyWrap}>
            <Ionicons name="trophy" size={44} color={COLORS.gold} />
          </View>
          <Text style={styles.title}>New Badge Unlocked!</Text>
          <Text style={styles.subtitle}>
            You earned +{pointsAwarded} points for your eco-action.
          </Text>

          <View style={styles.badgeList}>
            {badges.map((b) => (
              <View key={b.code} style={styles.badgePill}>
                <Ionicons name="ribbon" size={18} color={COLORS.primary} />
                <Text style={styles.badgeName}>{b.name}</Text>
              </View>
            ))}
          </View>

          <Pressable style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Awesome!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  trophyWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.warningLight,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  badgeList: {
    width: "100%",
    gap: 8,
    marginVertical: 4,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  button: {
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
