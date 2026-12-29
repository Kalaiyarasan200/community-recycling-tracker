import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchNeighborhoods, registerUser } from "../../src/api/auth";
import { useAuth } from "../../src/context/AuthContext";
import { ResponsiveContainer } from "../../src/components/ResponsiveContainer";
import {
  EmptyView,
  ErrorView,
  LoadingView,
} from "../../src/components/StateFeedback";
import { CARD_SHADOW, COLORS, pressStyle } from "../../src/constants/theme";

export default function RegisterScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<
    number | undefined
  >(undefined);
  const [formError, setFormError] = useState<string | null>(null);

  const neighborhoodsQuery = useQuery({
    queryKey: ["neighborhoods"],
    queryFn: fetchNeighborhoods,
  });

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: async (data) => {
      const chosen = neighborhoodsQuery.data?.find(
        (n) => n.id === selectedNeighborhoodId
      );
      await signIn(data.token, {
        username: data.username,
        neighborhoodName: chosen?.name,
      });
      router.replace("/(tabs)/home");
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  function handleSubmit() {
    setFormError(null);
    if (!username.trim() || !password) {
      setFormError("Username and password are required.");
      return;
    }
    registerMutation.mutate({
      username: username.trim(),
      password,
      ...(email.trim() ? { email: email.trim() } : {}),
      ...(selectedNeighborhoodId !== undefined
        ? { neighborhood: selectedNeighborhoodId }
        : {}),
    });
  }

  return (
    <SafeAreaView style={styles.flex} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ResponsiveContainer maxWidth={460}>
            <Text style={styles.title}>Join Your Neighborhood</Text>
            <Text style={styles.subtitle}>
              Create an account to start logging recycled items and earning badges.
            </Text>

            {formError && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Username *</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="asha"
                placeholderTextColor="#8CA195"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email (optional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="asha@example.com"
                placeholderTextColor="#8CA195"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password *</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="At least 8 characters"
                  placeholderTextColor="#8CA195"
                />
                <Pressable
                  style={styles.eyeButton}
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Select Neighborhood</Text>
              {neighborhoodsQuery.isLoading ? (
                <LoadingView message="Loading neighborhoods..." />
              ) : neighborhoodsQuery.isError ? (
                <ErrorView
                  message={neighborhoodsQuery.error.message}
                  onRetry={() => neighborhoodsQuery.refetch()}
                />
              ) : !neighborhoodsQuery.data ||
                neighborhoodsQuery.data.length === 0 ? (
                <EmptyView
                  title="No neighborhoods found"
                  subtitle="You can still register without a neighborhood."
                />
              ) : (
                <View style={styles.chipGrid}>
                  {neighborhoodsQuery.data.map((n) => {
                    const selected = selectedNeighborhoodId === n.id;
                    return (
                      <Pressable
                        key={n.id}
                        style={({ pressed }) => [
                          styles.chip,
                          selected && styles.chipSelected,
                          pressStyle(pressed, 0.96),
                        ]}
                        onPress={() =>
                          setSelectedNeighborhoodId(selected ? undefined : n.id)
                        }
                      >
                        <Ionicons
                          name={
                            selected ? "checkmark-circle" : "location-outline"
                          }
                          size={18}
                          color={selected ? "#FFFFFF" : COLORS.primary}
                        />
                        <Text
                          style={[
                            styles.chipText,
                            selected && styles.chipTextSelected,
                          ]}
                        >
                          {n.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                registerMutation.isPending && styles.buttonDisabled,
                pressStyle(pressed),
              ]}
              onPress={handleSubmit}
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Create Account</Text>
              )}
            </Pressable>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <Link href="/(auth)/login" asChild>
                <Pressable style={styles.linkButton}>
                  <Text style={styles.linkText}>Sign in</Text>
                </Pressable>
              </Link>
            </View>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 20,
    paddingBottom: 32,
  },
  title: { fontSize: 26, fontWeight: "800", color: COLORS.text },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    flex: 1,
    fontWeight: "500",
  },
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 52,
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    minHeight: 52,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 46,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  chipTextSelected: { color: "#FFFFFF" },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    marginTop: 4,
    ...CARD_SHADOW,
  },
  buttonDisabled: { opacity: 0.7 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  footerText: { color: COLORS.textSecondary, fontSize: 15 },
  linkButton: { paddingVertical: 8, paddingHorizontal: 4 },
  linkText: { color: COLORS.primary, fontWeight: "700", fontSize: 15 },
});
