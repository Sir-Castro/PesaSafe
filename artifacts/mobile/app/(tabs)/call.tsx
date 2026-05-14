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

const COMMON_PATTERNS = [
  "Claimed I won an M-PESA lottery prize",
  "Asked me to share my M-PESA PIN",
  "Said they were a Safaricom agent and needed OTP",
  "Told me to reverse a 'wrong' transaction",
  "Claimed my SIM card will be blocked",
];

export default function CallScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan } = useHistory();
  const [callerNumber, setCallerNumber] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const canSubmit = description.trim().length > 10;

  const analyze = async () => {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`https://${process.env.EXPO_PUBLIC_DOMAIN}/api/detect/call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          callerNumber: callerNumber.trim() || undefined,
        }),
      });
      const data = await res.json();
      setResult(data);
      addScan({
        type: "call",
        input: description.trim().slice(0, 200),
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
    } catch {
      setResult({
        riskLevel: "medium",
        isScam: false,
        confidence: 0,
        summary: "Could not analyze. Check your connection.",
        reasons: ["Network error"],
        recommendations: ["Try again or call Safaricom on 0722 000 100 to verify"],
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
        <View style={[styles.iconBg, { backgroundColor: "#f59e0b20" }]}>
          <Feather name="phone-call" size={22} color="#f59e0b" />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.foreground }]}>Scam Call Detector</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Describe a suspicious call to check if it's a scam
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={[styles.label, { color: colors.foreground }]}>Caller Number (optional)</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder="e.g. 0712345678"
          placeholderTextColor={colors.mutedForeground}
          value={callerNumber}
          onChangeText={setCallerNumber}
          keyboardType="phone-pad"
        />

        <Text style={[styles.label, { color: colors.foreground }]}>What did the caller say? *</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
          ]}
          placeholder="Describe what the caller said, asked for, or claimed. Include as much detail as possible..."
          placeholderTextColor={colors.mutedForeground}
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />

        {/* Common Patterns */}
        {!description && (
          <View style={styles.patternsWrap}>
            <Text style={[styles.patternsTitle, { color: colors.mutedForeground }]}>Common scam patterns</Text>
            {COMMON_PATTERNS.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.patternChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => { setDescription(p); setResult(null); }}
                activeOpacity={0.7}
              >
                <Feather name="alert-circle" size={13} color="#f59e0b" />
                <Text style={[styles.patternText, { color: colors.foreground }]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.analyzeBtn,
            { backgroundColor: canSubmit ? "#f59e0b" : colors.muted },
          ]}
          onPress={analyze}
          disabled={!canSubmit || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="search" size={18} color={canSubmit ? "#fff" : colors.mutedForeground} />
              <Text style={[styles.analyzeBtnText, { color: canSubmit ? "#fff" : colors.mutedForeground }]}>
                Analyze Call
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {result && (
        <View style={styles.resultWrap}>
          <ResultCard result={result} onDismiss={() => setResult(null)} />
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
  form: { paddingHorizontal: 20, gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 8, marginBottom: 4 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  textArea: { minHeight: 120, textAlignVertical: "top" },
  patternsWrap: { marginTop: 6 },
  patternsTitle: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  patternChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 11,
    marginBottom: 7,
  },
  patternText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  analyzeBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  resultWrap: { paddingHorizontal: 20 },
});
