import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { RiskBadge } from "./RiskBadge";
import type { RiskLevel } from "@/contexts/HistoryContext";

interface ResultData {
  riskLevel: RiskLevel;
  isScam: boolean;
  confidence: number;
  summary: string;
  reasons: string[];
  recommendations: string[];
}

interface Props {
  result: ResultData;
  onDismiss?: () => void;
}

export function ResultCard({ result, onDismiss }: Props) {
  const colors = useColors();

  const riskColors: Record<RiskLevel, string> = {
    safe: colors.safe,
    low: "#16a34a",
    medium: colors.warning,
    high: colors.danger,
    critical: colors.critical,
  };

  const borderColor = riskColors[result.riskLevel];

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderLeftColor: borderColor, shadowColor: colors.navy }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <RiskBadge riskLevel={result.riskLevel} size="md" />
          <Text style={[styles.confidence, { color: colors.mutedForeground }]}>
            {result.confidence}% confidence
          </Text>
        </View>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="x" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.summary, { color: colors.foreground }]}>{result.summary}</Text>

      {result.reasons.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            <Feather name="alert-triangle" size={12} /> Findings
          </Text>
          {result.reasons.map((reason, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.dot, { backgroundColor: borderColor }]} />
              <Text style={[styles.listText, { color: colors.foreground }]}>{reason}</Text>
            </View>
          ))}
        </View>
      )}

      {result.recommendations.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            <Feather name="check-circle" size={12} /> Recommendations
          </Text>
          {result.recommendations.map((rec, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.dot, { backgroundColor: colors.safe }]} />
              <Text style={[styles.listText, { color: colors.foreground }]}>{rec}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 18,
    borderLeftWidth: 4,
    marginVertical: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  confidence: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  summary: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 12,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 5,
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    flexShrink: 0,
  },
  listText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
    flex: 1,
  },
});
