import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useHistory } from "@/contexts/HistoryContext";
import { ResultCard } from "@/components/ResultCard";
import type { RiskLevel } from "@/contexts/HistoryContext";

const EXAMPLE_MESSAGES = [
  "Congratulations! You've won KSH 50,000 in the M-PESA lottery. Call 0712345678 to claim.",
  "MPESA: Ksh 5,000.00 received from JOHN KARIUKI 0722123456 on 14/5/26 at 10:30 AM. New balance is Ksh 8,250.00",
  "Your M-PESA PIN has been compromised. Click here to secure your account: bit.ly/mpesa-secure",
];

export default function MessageScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan } = useHistory();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const analyze = async () => {
    if (!message.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`https://${process.env.EXPO_PUBLIC_DOMAIN}/api/detect/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() }),
      });
      const data = await res.json();
      setResult(data);
      addScan({
        type: "message",
        input: message.trim().slice(0, 200),
        riskLevel: data.riskLevel as RiskLevel,
        isScam: data.isScam,
        confidence: data.confidence,
        summary: data.summary,
        reasons: data.reasons,
        recommendations: data.recommendations,
      });
      Haptics.notificationAsync(
        data.isScam
          ? Haptics.NotificationFeedbackType.Error
          : Haptics.NotificationFeedbackType.Success
      );
    } catch (e) {
      setResult({
        riskLevel: "medium",
        isScam: false,
        confidence: 0,
        summary: "Could not connect to analysis server. Check your connection.",
        reasons: ["Network error"],
        recommendations: ["Try again or check your internet connection"],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBg, { backgroundColor: "#3b82f620" }]}>
          <Feather name="message-square" size={22} color="#3b82f6" />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.foreground }]}>Message Scanner</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Paste an M-PESA SMS or suspicious message below
          </Text>
        </View>
      </View>

      <View style={[styles.inputCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.foreground }]}
          placeholder="Paste your SMS message here..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          value={message}
          onChangeText={setMessage}
          textAlignVertical="top"
        />
        {message.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => { setMessage(""); setResult(null); }}
          >
            <Feather name="x-circle" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.analyzeBtn,
          { backgroundColor: message.trim() ? colors.primary : colors.muted },
        ]}
        onPress={analyze}
        disabled={!message.trim() || loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <>
            <Feather name="search" size={18} color={message.trim() ? "#fff" : colors.mutedForeground} />
            <Text style={[styles.analyzeBtnText, { color: message.trim() ? "#fff" : colors.mutedForeground }]}>
              Analyze Message
            </Text>
          </>
        )}
      </TouchableOpacity>

      {result && (
        <View style={styles.resultWrap}>
          <ResultCard result={result} onDismiss={() => setResult(null)} />
        </View>
      )}

      {/* Examples */}
      {!result && !loading && (
        <View style={styles.examples}>
          <Text style={[styles.examplesTitle, { color: colors.mutedForeground }]}>
            Try an example
          </Text>
          {EXAMPLE_MESSAGES.map((ex, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.exampleChip, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => { setMessage(ex); setResult(null); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.exampleText, { color: colors.foreground }]} numberOfLines={2}>
                {ex}
              </Text>
              <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: { flex: 1 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 18 },
  inputCard: {
    marginHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    minHeight: 140,
    marginBottom: 14,
    position: "relative",
  },
  input: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    minHeight: 110,
  },
  clearBtn: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 16,
    marginBottom: 8,
  },
  analyzeBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  resultWrap: { paddingHorizontal: 20 },
  examples: { paddingHorizontal: 20, marginTop: 12 },
  examplesTitle: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  exampleChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  exampleText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
});
