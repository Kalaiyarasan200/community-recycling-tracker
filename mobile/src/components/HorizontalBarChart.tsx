import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, MATERIAL_LABELS } from "../constants/theme";
import type { MaterialBreakdown } from "../types";

export function HorizontalBarChart({ data }: { data: MaterialBreakdown[] }) {
  if (data.length === 0) {
    return (
      <Text style={styles.empty}>No material breakdown recorded yet.</Text>
    );
  }

  const maxWeight = Math.max(...data.map((d) => d.weight_grams), 1);

  return (
    <View style={styles.container}>
      {data.map((item) => {
        const pct = Math.max(4, Math.round((item.weight_grams / maxWeight) * 100));
        const label = MATERIAL_LABELS[item.material] ?? item.material;

        return (
          <View key={item.material} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>
                {item.weight_grams.toLocaleString()} g
                {item.count !== undefined ? ` (${item.count})` : ""}
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  row: {
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  value: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  track: {
    height: 12,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  empty: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    paddingVertical: 12,
  },
});
