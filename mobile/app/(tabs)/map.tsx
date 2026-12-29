import React, { useEffect, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Location from "expo-location";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchLocations } from "../../src/api/locations";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import {
  EmptyView,
  ErrorView,
  LoadingView,
} from "../../src/components/StateFeedback";
import {
  CARD_SHADOW,
  COLORS,
  MATERIAL_LABELS,
  pressStyle,
} from "../../src/constants/theme";
import type { DropOffLocation, MaterialType } from "../../src/types";

type NativeMapsModule = {
  default: React.ComponentType<any>;
  Marker: React.ComponentType<any>;
};

const nativeMaps: NativeMapsModule | null =
  Platform.OS === "web" ? null : require("react-native-maps");

const FILTER_OPTIONS: (MaterialType | "all")[] = [
  "all",
  "plastic",
  "paper",
  "glass",
  "metal",
  "ewaste",
];

const FALLBACK_COORDS = { latitude: 40.7128, longitude: -74.006 };

export default function MapScreen() {
  const [coords, setCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLocating, setIsLocating] = useState(true);
  const [selectedMaterial, setSelectedMaterial] = useState<
    MaterialType | "all"
  >("all");
  const [selectedLocation, setSelectedLocation] =
    useState<DropOffLocation | null>(null);

  async function requestAndLocate() {
    setIsLocating(true);
    setPermissionDenied(false);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setPermissionDenied(true);
        setIsLocating(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch {
      setCoords(FALLBACK_COORDS);
    } finally {
      setIsLocating(false);
    }
  }

  useEffect(() => {
    requestAndLocate();
  }, []);

  const activeCoords = coords ?? FALLBACK_COORDS;

  const locationsQuery = useQuery({
    queryKey: [
      "locations",
      activeCoords.latitude,
      activeCoords.longitude,
      selectedMaterial,
    ],
    queryFn: () =>
      fetchLocations(
        activeCoords.latitude,
        activeCoords.longitude,
        selectedMaterial
      ),
    enabled: coords !== null,
  });

  function openDirections(loc: DropOffLocation) {
    const label = encodeURIComponent(loc.name);
    const url =
      Platform.OS === "ios"
        ? `maps:0,0?q=${label}@${loc.latitude},${loc.longitude}`
        : `geo:0,0?q=${loc.latitude},${loc.longitude}(${label})`;

    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${loc.latitude},${loc.longitude}`
      );
    });
  }

  if (isLocating) {
    return <LoadingView message="Finding your location..." />;
  }

  if (permissionDenied && !coords) {
    return (
      <View style={styles.permissionBox}>
        <Ionicons name="location-outline" size={44} color={COLORS.warning} />
        <Text style={styles.permissionTitle}>Location Permission Needed</Text>
        <Text style={styles.permissionBody}>
          Allow location access to see nearby recycling drop-off points, or
          browse using a default city center.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressStyle(pressed)]}
          onPress={requestAndLocate}
        >
          <Text style={styles.primaryBtnText}>Allow Location</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryBtn, pressStyle(pressed)]}
          onPress={() => setCoords(FALLBACK_COORDS)}
        >
          <Text style={styles.secondaryBtnText}>Use Default Area</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter Chips */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {FILTER_OPTIONS.map((mat) => {
            const active = selectedMaterial === mat;
            const label = mat === "all" ? "All" : MATERIAL_LABELS[mat] ?? mat;
            return (
              <Pressable
                key={mat}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipActive,
                  pressStyle(pressed, 0.96),
                ]}
                onPress={() => {
                  setSelectedMaterial(mat);
                  setSelectedLocation(null);
                }}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Map or Query State */}
      {locationsQuery.isLoading ? (
        <LoadingView message="Loading drop-off points..." />
      ) : locationsQuery.isError ? (
        <ErrorView
          message={locationsQuery.error.message}
          onRetry={() => locationsQuery.refetch()}
        />
      ) : Platform.OS === "web" || !nativeMaps ? (
        <ScrollView contentContainerStyle={styles.webListContent}>
          <ResponsiveContainer>
            {!locationsQuery.data || locationsQuery.data.length === 0 ? (
              <EmptyView
                icon="map-outline"
                title="No matching drop-off points"
                subtitle="Try selecting a different material filter."
              />
            ) : (
              locationsQuery.data.map((loc) => (
                <View key={loc.id} style={styles.webCard}>
                  <View style={styles.sheetHeader}>
                    <View style={styles.sheetTitleWrap}>
                      <Text style={styles.sheetTitle}>{loc.name}</Text>
                      <Text style={styles.sheetAddress}>{loc.address}</Text>
                    </View>
                  </View>
                  <Text style={styles.sheetDistance}>
                    {loc.distance_km} km away • Accepts:{" "}
                    {loc.accepts
                      .map((m) => MATERIAL_LABELS[m] ?? m)
                      .join(", ")}
                  </Text>
                  <Pressable
                    style={({ pressed }) => [
                      styles.directionsBtn,
                      pressStyle(pressed),
                    ]}
                    onPress={() => openDirections(loc)}
                  >
                    <Ionicons name="navigate" size={20} color="#FFFFFF" />
                    <Text style={styles.directionsBtnText}>Get Directions</Text>
                  </Pressable>
                </View>
              ))
            )}
          </ResponsiveContainer>
        </ScrollView>
      ) : (
        <View style={styles.mapWrap}>
          {(() => {
            const MapViewComponent = nativeMaps.default;
            const MarkerComponent = nativeMaps.Marker;
            return (
              <MapViewComponent
                style={styles.map}
                showsUserLocation
                initialRegion={{
                  latitude: activeCoords.latitude,
                  longitude: activeCoords.longitude,
                  latitudeDelta: 0.08,
                  longitudeDelta: 0.08,
                }}
              >
                {(locationsQuery.data ?? []).map((loc) => (
                  <MarkerComponent
                    key={loc.id}
                    coordinate={{
                      latitude: loc.latitude,
                      longitude: loc.longitude,
                    }}
                    title={loc.name}
                    description={`${loc.distance_km} km away`}
                    pinColor={COLORS.primary}
                    onPress={() => setSelectedLocation(loc)}
                  />
                ))}
              </MapViewComponent>
            );
          })()}

          {locationsQuery.data && locationsQuery.data.length === 0 && (
            <View style={styles.emptyOverlay}>
              <EmptyView
                icon="map-outline"
                title="No matching drop-off points"
                subtitle="Try selecting a different material filter."
              />
            </View>
          )}

          {/* Bottom Sheet for Selected Marker */}
          {selectedLocation && (
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHeader}>
                <View style={styles.sheetTitleWrap}>
                  <Text style={styles.sheetTitle}>{selectedLocation.name}</Text>
                  <Text style={styles.sheetAddress}>
                    {selectedLocation.address}
                  </Text>
                </View>
                <Pressable
                  style={styles.closeBtn}
                  onPress={() => setSelectedLocation(null)}
                  hitSlop={8}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>

              <Text style={styles.sheetDistance}>
                {selectedLocation.distance_km} km away • Accepts:{" "}
                {selectedLocation.accepts
                  .map((m) => MATERIAL_LABELS[m] ?? m)
                  .join(", ")}
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.directionsBtn,
                  pressStyle(pressed),
                ]}
                onPress={() => openDirections(selectedLocation)}
              >
                <Ionicons name="navigate" size={20} color="#FFFFFF" />
                <Text style={styles.directionsBtnText}>Get Directions</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  filterBar: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterScroll: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    minHeight: 42,
    justifyContent: "center",
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  chipTextActive: { color: "#FFFFFF" },
  mapWrap: { flex: 1 },
  map: { flex: 1 },
  webListContent: { paddingVertical: 16, paddingBottom: 32 },
  webCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...CARD_SHADOW,
  },
  emptyOverlay: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  bottomSheet: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  sheetTitleWrap: { flex: 1 },
  sheetTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  sheetAddress: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  closeBtn: { padding: 4 },
  sheetDistance: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  directionsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    minHeight: 50,
  },
  directionsBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  permissionBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
    backgroundColor: COLORS.background,
    maxWidth: 460,
    alignSelf: "center",
    width: "100%",
  },
  permissionTitle: { fontSize: 20, fontWeight: "800", color: COLORS.text },
  permissionBody: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  primaryBtn: {
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  secondaryBtn: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  secondaryBtnText: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
});
