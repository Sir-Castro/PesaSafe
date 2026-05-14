import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useHistory } from "@/contexts/HistoryContext";
import { RiskBadge } from "@/components/RiskBadge";
import type { RiskLevel, ScanType } from "@/contexts/HistoryContext";

const SCAN_ACTIONS = [
  {
    route: "/message" as const,
    icon: "message-square" as const,
    label: "Scan Message",
    description: "Check M-PESA SMS for scams",
    color: "#3b82f6",
  },
  {
    route: "/screenshot" as const,
    icon: "image" as const,
    label: "Fake Screenshot",
    description: "Detect doctored payment proofs",
    color: "#8b5cf6",
  },
  {
    route: "/verify" as const,
    icon: "check-circle" as const,
    label: "Verify Transaction",
    description: "Confirm a transaction code",
    color: "#10b981",
  },
  {
    route: "/call" as const,
    icon: "phone-call" as const,
    label: "Report a Call",
    description: "Analyze suspicious call details",
    color: "#f59e0b",
  },
];

const TYPE_LABELS: Record<ScanType, string> = {
  message: "Message",
  screenshot: "Screenshot",
  call: "Call",
  transaction: "Transaction",
};

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { history } = useHistory();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const scamCount = history.filter((h) => h.isScam).length;
  const safeCount = history.filter((h) => !h.isScam).length;
  const recentScans = history.slice(0, 5);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.appTitle, { color: colors.foreground }]}>ScamShield</Text>
          <Text style={[styles.appSubtitle, { color: colors.mutedForeground }]}>
            AI-powered Mobile Money Protection
          </Text>
        </View>
        <View style={[styles.shieldIcon, { backgroundColor: colors.primary }]}>
          <Feather name="shield" size={22} color="#fff" />
        </View>
      </View>

      {/* Stats Row */}
      {history.length > 0 && (
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.dangerBg, borderColor: "#fecaca" }]}>
            <Text style={[styles.statNumber, { color: colors.danger }]}>{scamCount}</Text>
            <Text style={[styles.statLabel, { color: colors.danger }]}>Scams Detected</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.safeBg, borderColor: "#bbf7d0" }]}>
            <Text style={[styles.statNumber, { color: colors.safe }]}>{safeCount}</Text>
            <Text style={[styles.statLabel, { color: colors.safe }]}>Safe</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: colors.foreground }]}>{history.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Scans</Text>
          </View>
        </View>
      )}

      {/* Quick Actions */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Scan</Text>
      <View style={styles.actionsGrid}>
        {SCAN_ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.route}
            style={[styles.actionCard, { backgroundColor: colors.card, shadowColor: colors.navy }]}
            onPress={() => router.push(action.route as any)}
            activeOpacity={0.75}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: action.color + "20" }]}>
              <Feather name={action.icon} size={22} color={action.color} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
            <Text style={[styles.actionDesc, { color: colors.mutedForeground }]}>{action.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Activity */}
      {recentScans.length > 0 && (
        <>
          <View style={styles.recentHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Scans</Text>
            <TouchableOpacity onPress={() => router.push("/history" as any)}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View all</Text>
            </TouchableOpacity>
          </View>
          {recentScans.map((scan) => (
            <View
              key={scan.id}
              style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.recentLeft}>
                <Text style={[styles.recentType, { color: colors.mutedForeground }]}>
                  {TYPE_LABELS[scan.type]}
                </Text>
                <Text
                  style={[styles.recentSummary, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {scan.summary}
                </Text>
              </View>
              <RiskBadge riskLevel={scan.riskLevel as RiskLevel} size="sm" />
            </View>
          ))}
        </>
      )}

      {/* Empty state */}
      {history.length === 0 && (
        <View style={styles.emptyState}>
          <Feather name="shield" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No scans yet
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Use the quick scan buttons above to check suspicious messages, screenshots, calls, or transactions.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  appTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  appSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  shieldIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  statNumber: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium", marginTop: 2, textAlign: "center" },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  actionCard: {
    width: "47%",
    borderRadius: 14,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  actionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  actionDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  viewAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  recentLeft: { flex: 1, marginRight: 10 },
  recentType: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2, textTransform: "uppercase", letterSpacing: 0.5 },
  recentSummary: { fontSize: 13, fontFamily: "Inter_400Regular" },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 40,
    gap: 12,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
