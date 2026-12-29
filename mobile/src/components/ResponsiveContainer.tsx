import React from "react";
import { StyleSheet, View, ViewStyle, useWindowDimensions } from "react-native";

export function ResponsiveContainer({
  children,
  maxWidth = 640,
  style,
}: {
  children: React.ReactNode;
  maxWidth?: number;
  style?: ViewStyle;
}) {
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 380 ? 14 : 18;

  return (
    <View
      style={[
        styles.inner,
        {
          maxWidth,
          paddingHorizontal: horizontalPadding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  inner: {
    width: "100%",
    alignSelf: "center",
    gap: 16,
  },
});
