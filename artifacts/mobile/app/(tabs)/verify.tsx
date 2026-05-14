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

interface FormData {
  transactionCode: string;
  amount: string;
  senderName: string;
  senderNumber: string;
  notes: string;
}

export default function VerifyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan } = useHistory();
  const [form, setForm] = useState<FormData>({
    transactionCode: "",
    amount: "",
    senderName: "",
    senderNumber: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const updateField = (key: keyof FormData) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canSubmit = form.transactionCode.trim() && form.amount.trim();

  const verify = async () => {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`https://${process.env.EXPO_PUBLIC_DOMAIN}/api/verify/transaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionCode: form.transactionCode.trim().toUpperCase(),
          amount: form.amount.trim(),
          senderName: form.senderName.trim() || undefined,
          senderNumber: form.senderNumber.trim() || undefined,
          notes: form.notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      setResult(data);
      addScan({
        type: "transaction",
        input: `${form.transactionCode.toUpperCase()} - KSH ${form.amount}`,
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
        summary: "Could not verify transaction. Check your connection.",
        reasons: ["Network error"],
        recommendations: ["Try again or verify via *334#"],
      });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }];
  const labelStyle = [styles.label, { color: colors.foreground }];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBg, { backgroundColor: "#10b98120" }]}>
          <Feather name="check-circle" size={22} color="#10b981" />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.foreground }]}>Verify Transaction</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Enter transaction details to check if it's legitimate
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={labelStyle}>Transaction Code *</Text>
        <TextInput
          style={inputStyle}
          placeholder="e.g. QJK1234XYZ"
          placeholderTextColor={colors.mutedForeground}
          value={form.transactionCode}
          onChangeText={updateField("transactionCode")}
          autoCapitalize="characters"
          autoCorrect={false}
        />

        <Text style={labelStyle}>Amount (KSH) *</Text>
        <TextInput
          style={inputStyle}
          placeholder="e.g. 5000"
          placeholderTextColor={colors.mutedForeground}
          value={form.amount}
          onChangeText={updateField("amount")}
          keyboardType="numeric"
        />

        <Text style={labelStyle}>Sender Name</Text>
        <TextInput
          style={inputStyle}
          placeholder="e.g. John Kariuki"
          placeholderTextColor={colors.mutedForeground}
          value={form.senderName}
          onChangeText={updateField("senderName")}
          autoCapitalize="words"
        />

        <Text style={labelStyle}>Sender Number</Text>
        <TextInput
          style={inputStyle}
          placeholder="e.g. 0712345678"
          placeholderTextColor={colors.mutedForeground}
          value={form.senderNumber}
          onChangeText={updateField("senderNumber")}
          keyboardType="phone-pad"
        />

        <Text style={labelStyle}>Additional Notes</Text>
        <TextInput
          style={[inputStyle, { minHeight: 80, textAlignVertical: "top" }]}
          placeholder="Any other context about this transaction..."
          placeholderTextColor={colors.mutedForeground}
          value={form.notes}
          onChangeText={updateField("notes")}
          multiline
        />

        <TouchableOpacity
          style={[
            styles.verifyBtn,
            { backgroundColor: canSubmit ? "#10b981" : colors.muted },
          ]}
          onPress={verify}
          disabled={!canSubmit || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="check-circle" size={18} color={canSubmit ? "#fff" : colors.mutedForeground} />
              <Text style={[styles.verifyBtnText, { color: canSubmit ? "#fff" : colors.mutedForeground }]}>
                Verify Transaction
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

      {!result && (
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="info" size={16} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Fields marked * are required. Adding sender details improves detection accuracy.
          </Text>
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
  verifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  verifyBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  resultWrap: { paddingHorizontal: 20 },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginTop: 8,
  },
  infoText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
});
