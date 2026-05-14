import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { RiskLevel } from "@/contexts/HistoryContext";

interface Props {
  riskLevel: RiskLevel;
  size?: "sm" | "md" | "lg";
}

export function RiskBadge({ riskLevel, size = "md" }: Props) {
  const colors = useColors();

  const config: Record<RiskLevel, { bg: string; text: string; label: string }> = {
    safe: { bg: colors.safeBg, text: colors.safe, label: "SAFE" },
    low: { bg: "#f0fdf4", text: "#16a34a", label: "LOW RISK" },
    medium: { bg: colors.warningBg, text: colors.warning, label: "MEDIUM RISK" },
    high: { bg: colors.dangerBg, text: colors.danger, label: "HIGH RISK" },
    critical: { bg: colors.criticalBg, text: colors.critical, label: "CRITICAL" },
  };

  const c = config[riskLevel];
  const isLg = size === "lg";
  const isSm = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: c.bg,
          paddingHorizontal: isLg ? 16 : isSm ? 8 : 12,
          paddingVertical: isLg ? 8 : isSm ? 3 : 5,
          borderRadius: isLg ? 10 : 6,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: c.text,
            fontSize: isLg ? 14 : isSm ? 9 : 11,
            letterSpacing: isLg ? 1.5 : 1,
          },
        ]}
      >
        {c.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-start" },
  label: { fontFamily: "Inter_700Bold" },
});
