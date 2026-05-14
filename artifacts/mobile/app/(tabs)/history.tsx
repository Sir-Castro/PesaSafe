import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useHistory, ScanResult, ScanType, RiskLevel } from "@/contexts/HistoryContext";
import { RiskBadge } from "@/components/RiskBadge";
import { ResultCard } from "@/components/ResultCard";

const TYPE_ICONS: Record<ScanType, string> = {
  message: "message-square",
  screenshot: "image",
  call: "phone-call",
  transaction: "check-circle",
};

const TYPE_COLORS: Record<ScanType, string> = {
  message: "#3b82f6",
  screenshot: "#8b5cf6",
  call: "#f59e0b",
  transaction: "#10b981",
};

const TYPE_LABELS: Record<ScanType, string> = {
  message: "Message",
  screenshot: "Screenshot",
  call: "Scam Call",
  transaction: "Transaction",
};

function formatTime(ts: number) {
  const now = Date.now();
  const diff = now - ts;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history, clearHistory } = useHistory();
  const [expanded, setExpanded] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const handleClear = () => {
    Alert.alert(
      "Clear History",
      "This will delete all scan history permanently.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            clearHistory();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: ScanResult }) => {
    const isOpen = expanded === item.id;
    const typeColor = TYPE_COLORS[item.type];

    return (
      <TouchableOpacity
        style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => setExpanded(isOpen ? null : item.id)}
        activeOpacity={0.8}
      >
        <View style={styles.cardTop}>
          <View style={[styles.typeIcon, { backgroundColor: typeColor + "20" }]}>
            <Feather name={TYPE_ICONS[item.type] as any} size={16} color={typeColor} />
          </View>
          <View style={styles.cardMeta}>
            <View style={styles.cardMetaRow}>
              <Text style={[styles.typeLabel, { color: typeColor }]}>{TYPE_LABELS[item.type]}</Text>
              <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                {formatTime(item.timestamp)}
              </Text>
            </View>
            <Text style={[styles.inputPreview, { color: colors.foreground }]} numberOfLines={1}>
              {item.input}
            </Text>
          </View>
          <View style={styles.badgeWrap}>
            <RiskBadge riskLevel={item.riskLevel as RiskLevel} size="sm" />
          </View>
        </View>
        {isOpen && (
          <View style={styles.expanded}>
            <ResultCard result={item} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Scan History</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="trash-2" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="clock" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No history yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Your scan results will appear here after you analyze messages, screenshots, calls, or transactions.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: Platform.OS === "web" ? bottomPad : insets.bottom + 84 + 16,
            gap: 8,
          }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!history.length}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  historyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    overflow: "hidden",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMeta: { flex: 1 },
  cardMetaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  typeLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  timeText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  inputPreview: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  badgeWrap: { alignSelf: "flex-start" },
  expanded: { marginTop: 10, borderTopWidth: 1 },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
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
