import { Platform, ViewStyle } from "react-native";

export const COLORS = {
  primary: "#1B7F4B",
  primaryDark: "#135D36",
  primaryLight: "#E6F4EC",
  accent: "#2EAD6B",
  background: "#F4F8F5",
  surface: "#FFFFFF",
  surfaceMuted: "#EDF3EF",
  text: "#12241A",
  textSecondary: "#4F6659",
  border: "#D4E4DA",
  danger: "#C62828",
  dangerLight: "#FDECEC",
  warning: "#D97706",
  warningLight: "#FEF3C7",
  gold: "#F59E0B",
};

export const CARD_SHADOW: ViewStyle = Platform.select({
  ios: {
    shadowColor: "#0E2A1A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  android: {
    elevation: 2,
  },
  default: {},
}) as ViewStyle;

export const MATERIAL_LABELS: Record<string, string> = {
  plastic: "Plastic",
  paper: "Paper",
  glass: "Glass",
  metal: "Metal",
  organic: "Organic",
  ewaste: "E-waste",
  other: "Other",
};

export const KIND_LABELS: Record<string, string> = {
  recycle: "Recycle",
  reduce: "Reduce",
  compost: "Compost",
  reuse: "Reuse",
};

export function pressStyle(pressed: boolean, scale = 0.98): ViewStyle {
  return pressed
    ? { opacity: 0.88, transform: [{ scale }] }
    : { opacity: 1, transform: [{ scale: 1 }] };
}
