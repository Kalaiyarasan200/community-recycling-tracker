import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { createActivity, lookupProduct } from "../../src/api/activities";
import { ApiError } from "../../src/api/client";
import { ProductCard } from "../../src/components/ProductCard";
import { BadgeCelebrationModal } from "../../src/components/BadgeCelebrationModal";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import {
  CARD_SHADOW,
  COLORS,
  KIND_LABELS,
  MATERIAL_LABELS,
  pressStyle,
} from "../../src/constants/theme";
import type {
  ActivityKind,
  BadgeAward,
  MaterialType,
  Product,
} from "../../src/types";

const KINDS: ActivityKind[] = ["recycle", "reduce", "compost", "reuse"];
const MATERIALS: MaterialType[] = [
  "plastic",
  "paper",
  "glass",
  "metal",
  "organic",
  "ewaste",
  "other",
];
const WEIGHT_PRESETS = [100, 250, 500, 1000];

export default function ScanScreen() {
  const queryClient = useQueryClient();
  const { height } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();

  const [scannerActive, setScannerActive] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [kind, setKind] = useState<ActivityKind>("recycle");
  const [material, setMaterial] = useState<MaterialType>("plastic");
  const [weightGrams, setWeightGrams] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [celebrationData, setCelebrationData] = useState<{
    badges: BadgeAward[];
    points: number;
  } | null>(null);

  const lookupMutation = useMutation({
    mutationFn: lookupProduct,
    onSuccess: (found) => {
      setProduct(found);
      setNotFound(false);
      setMaterial(found.material);
      setLookupError(null);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 404) {
        setProduct(null);
        setNotFound(true);
        setMaterial("other");
        setLookupError(null);
      } else {
        setLookupError(
          err instanceof Error ? err.message : "Failed to look up product."
        );
      }
    },
  });

  const activityMutation = useMutation({
    mutationFn: createActivity,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      setSubmitError(null);

      if (created.new_badges && created.new_badges.length > 0) {
        setCelebrationData({
          badges: created.new_badges,
          points: created.points_awarded,
        });
      } else {
        Alert.alert(
          "Activity Logged!",
          `You earned +${created.points_awarded} points.`
        );
      }
      resetForm();
    },
    onError: (err) => {
      setSubmitError(
        err instanceof Error ? err.message : "Could not log activity."
      );
    },
  });

  function resetForm() {
    setScannedBarcode(null);
    setProduct(null);
    setNotFound(false);
    setManualMode(false);
    setWeightGrams("");
    setLookupError(null);
    setSubmitError(null);
  }

  async function handleStartScanner() {
    setManualMode(false);
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        return;
      }
    }
    resetForm();
    setScannerActive(true);
  }

  function handleBarcodeScanned({ data }: { data: string }) {
    if (!scannerActive || lookupMutation.isPending) return;
    setScannerActive(false);
    setScannedBarcode(data);
    lookupMutation.mutate(data);
  }

  function handleSubmitActivity() {
    setSubmitError(null);
    const parsedWeight = parseInt(weightGrams, 10);
    if (isNaN(parsedWeight) || parsedWeight <= 0) {
      setSubmitError("Please enter a valid weight in grams (e.g. 250).");
      return;
    }
    activityMutation.mutate({
      kind,
      material,
      weight_grams: parsedWeight,
      ...(product ? { product: product.id } : {}),
    });
  }

  const showLogForm = manualMode || product !== null || notFound;
  const cameraHeight = Math.min(340, Math.max(240, Math.round(height * 0.38)));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <ResponsiveContainer>
        {/* Mode Selector */}
        <View style={styles.modeRow}>
          <Pressable
            style={({ pressed }) => [styles.scanButton, pressStyle(pressed)]}
            onPress={handleStartScanner}
          >
            <Ionicons name="camera-outline" size={22} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>Scan Barcode</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.manualButton, pressStyle(pressed)]}
            onPress={() => {
              setScannerActive(false);
              resetForm();
              setManualMode(true);
            }}
          >
            <Ionicons name="create-outline" size={22} color={COLORS.primary} />
            <Text style={styles.manualButtonText}>Manual Entry</Text>
          </Pressable>
        </View>

        {/* Permission Denied Notice */}
        {permission && !permission.granted && !scannerActive && !manualMode && (
          <View style={styles.card}>
            <Ionicons name="camera-outline" size={32} color={COLORS.warning} />
            <Text style={styles.cardTitle}>Camera Permission Needed</Text>
            <Text style={styles.cardBody}>
              Camera access is only used to scan product barcodes. You can grant
              permission or use Manual Entry instead.
            </Text>
            <View style={styles.permissionActions}>
              {permission.canAskAgain ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.primarySmallBtn,
                    pressStyle(pressed),
                  ]}
                  onPress={requestPermission}
                >
                  <Text style={styles.primarySmallBtnText}>Allow Camera</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={({ pressed }) => [
                    styles.primarySmallBtn,
                    pressStyle(pressed),
                  ]}
                  onPress={() => Linking.openSettings()}
                >
                  <Text style={styles.primarySmallBtnText}>Open Settings</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Active Camera Scanner */}
        {scannerActive && (
          <View style={[styles.cameraContainer, { height: cameraHeight }]}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "qr"],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraHint}>
                Point camera at a product barcode
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.cancelScanBtn,
                  pressStyle(pressed),
                ]}
                onPress={() => setScannerActive(false)}
              >
                <Text style={styles.cancelScanText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Lookup Loading */}
        {lookupMutation.isPending && (
          <View style={styles.card}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.cardBody}>
              Looking up barcode {scannedBarcode}...
            </Text>
          </View>
        )}

        {/* Lookup Error */}
        {lookupError && (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Lookup Failed</Text>
            <Text style={styles.errorBody}>{lookupError}</Text>
            <Pressable
              style={({ pressed }) => [
                styles.primarySmallBtn,
                pressStyle(pressed),
              ]}
              onPress={() =>
                scannedBarcode && lookupMutation.mutate(scannedBarcode)
              }
            >
              <Text style={styles.primarySmallBtnText}>Retry Lookup</Text>
            </Pressable>
          </View>
        )}

        {/* Found Product */}
        {product && <ProductCard product={product} />}

        {/* Not Found -> Log as Other */}
        {notFound && (
          <View style={styles.warningCard}>
            <Ionicons
              name="help-circle-outline"
              size={28}
              color={COLORS.warning}
            />
            <Text style={styles.cardTitle}>Product Not Found</Text>
            <Text style={styles.cardBody}>
              Barcode {scannedBarcode} wasn't found in the database. You can
              still log this item as "Other" (or pick a material below).
            </Text>
          </View>
        )}

        {/* Activity Logging Form */}
        {showLogForm && (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Log Eco-Action</Text>

            <Text style={styles.fieldLabel}>Action Kind</Text>
            <View style={styles.chipRow}>
              {KINDS.map((k) => {
                const selected = kind === k;
                return (
                  <Pressable
                    key={k}
                    style={({ pressed }) => [
                      styles.chip,
                      selected && styles.chipSelected,
                      pressStyle(pressed, 0.96),
                    ]}
                    onPress={() => setKind(k)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {KIND_LABELS[k]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Material</Text>
            <View style={styles.chipRow}>
              {MATERIALS.map((m) => {
                const selected = material === m;
                return (
                  <Pressable
                    key={m}
                    style={({ pressed }) => [
                      styles.chip,
                      selected && styles.chipSelected,
                      pressStyle(pressed, 0.96),
                    ]}
                    onPress={() => setMaterial(m)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {MATERIAL_LABELS[m]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Weight (grams)</Text>
            <View style={styles.chipRow}>
              {WEIGHT_PRESETS.map((preset) => {
                const active = weightGrams === String(preset);
                return (
                  <Pressable
                    key={preset}
                    style={({ pressed }) => [
                      styles.presetChip,
                      active && styles.chipSelected,
                      pressStyle(pressed, 0.96),
                    ]}
                    onPress={() => setWeightGrams(String(preset))}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextSelected,
                      ]}
                    >
                      {preset} g
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              style={styles.input}
              value={weightGrams}
              onChangeText={setWeightGrams}
              keyboardType="numeric"
              placeholder="Or enter custom grams (e.g. 850)"
              placeholderTextColor="#8CA195"
            />

            {submitError && <Text style={styles.formError}>{submitError}</Text>}

            <Pressable
              style={({ pressed }) => [
                styles.submitBtn,
                activityMutation.isPending && styles.disabledBtn,
                pressStyle(pressed),
              ]}
              onPress={handleSubmitActivity}
              disabled={activityMutation.isPending}
            >
              {activityMutation.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>Submit Activity</Text>
              )}
            </Pressable>
          </View>
        )}

        {/* Initial Empty State */}
        {!scannerActive &&
          !showLogForm &&
          !lookupMutation.isPending &&
          !lookupError && (
            <View style={styles.emptyCard}>
              <Ionicons name="leaf-outline" size={44} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Ready to Log</Text>
              <Text style={styles.cardBody}>
                Tap "Scan Barcode" to identify packaging automatically, or
                choose "Manual Entry" to log without a barcode.
              </Text>
            </View>
          )}
      </ResponsiveContainer>

      <BadgeCelebrationModal
        visible={celebrationData !== null}
        badges={celebrationData?.badges ?? []}
        pointsAwarded={celebrationData?.points ?? 0}
        onClose={() => setCelebrationData(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingVertical: 16, paddingBottom: 40 },
  modeRow: { flexDirection: "row", gap: 12 },
  scanButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    minHeight: 52,
    ...CARD_SHADOW,
  },
  scanButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
  manualButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    minHeight: 52,
    ...CARD_SHADOW,
  },
  manualButtonText: { color: COLORS.primary, fontWeight: "700", fontSize: 15 },
  cameraContainer: {
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#000000",
    ...CARD_SHADOW,
  },
  camera: { flex: 1 },
  cameraOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.62)",
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cameraHint: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
  cancelScanBtn: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cancelScanText: { color: COLORS.text, fontWeight: "700" },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    gap: 10,
    ...CARD_SHADOW,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    gap: 10,
    ...CARD_SHADOW,
  },
  warningCard: {
    backgroundColor: COLORS.warningLight,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  errorCard: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  errorTitle: { fontSize: 16, fontWeight: "700", color: COLORS.danger },
  errorBody: { fontSize: 14, color: COLORS.danger, textAlign: "center" },
  cardTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },
  cardBody: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  permissionActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  primarySmallBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 44,
    justifyContent: "center",
  },
  primarySmallBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...CARD_SHADOW,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 4,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 42,
    justifyContent: "center",
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 38,
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  chipTextSelected: { color: "#FFFFFF" },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 48,
  },
  formError: { color: COLORS.danger, fontSize: 14, fontWeight: "600" },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    marginTop: 4,
    ...CARD_SHADOW,
  },
  disabledBtn: { opacity: 0.7 },
  submitBtnText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
});
