import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import { useColors } from "@/hooks/useColors";
import { useHistory } from "@/contexts/HistoryContext";
import { ResultCard } from "@/components/ResultCard";
import type { RiskLevel } from "@/contexts/HistoryContext";

export default function ScreenshotScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan } = useHistory();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: false,
      allowsEditing: false,
    });
    if (!pickerResult.canceled && pickerResult.assets[0]) {
      setImageUri(pickerResult.assets[0].uri);
      setResult(null);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return;
    const pickerResult = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: false,
      allowsEditing: false,
    });
    if (!pickerResult.canceled && pickerResult.assets[0]) {
      setImageUri(pickerResult.assets[0].uri);
      setResult(null);
    }
  };

  const analyze = async () => {
    if (!imageUri) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setResult(null);
    try {
      let imageBase64: string;
      let mimeType = "image/jpeg";

      if (Platform.OS === "web") {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        mimeType = blob.type || "image/jpeg";
        imageBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result as string;
            resolve(dataUrl.split(",")[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } else {
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        imageBase64 = base64;
        if (imageUri.endsWith(".png")) mimeType = "image/png";
      }

      const res = await fetch(`https://${process.env.EXPO_PUBLIC_DOMAIN}/api/detect/screenshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType }),
      });
      const data = await res.json();
      setResult(data);
      addScan({
        type: "screenshot",
        input: "Payment screenshot",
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
        summary: "Could not analyze screenshot. Check your connection.",
        reasons: ["Network error"],
        recommendations: ["Try again with a clearer image"],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBg, { backgroundColor: "#8b5cf620" }]}>
          <Feather name="image" size={22} color="#8b5cf6" />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.foreground }]}>Screenshot Detector</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Upload a payment screenshot to verify it's authentic
          </Text>
        </View>
      </View>

      {/* Image Area */}
      {imageUri ? (
        <View style={[styles.imageContainer, { borderColor: colors.border }]}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />
          <TouchableOpacity
            style={[styles.removeBtn, { backgroundColor: colors.destructive }]}
            onPress={() => { setImageUri(null); setResult(null); }}
          >
            <Feather name="x" size={14} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.dropZone, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="upload" size={32} color={colors.mutedForeground} />
          <Text style={[styles.dropText, { color: colors.foreground }]}>
            Add a payment screenshot
          </Text>
          <Text style={[styles.dropSubtext, { color: colors.mutedForeground }]}>
            M-PESA confirmation, bank transfer proof, or any payment screenshot
          </Text>
          <View style={styles.pickButtons}>
            <TouchableOpacity
              style={[styles.pickBtn, { backgroundColor: "#8b5cf620" }]}
              onPress={pickImage}
              activeOpacity={0.7}
            >
              <Feather name="folder" size={16} color="#8b5cf6" />
              <Text style={[styles.pickBtnText, { color: "#8b5cf6" }]}>Gallery</Text>
            </TouchableOpacity>
            {Platform.OS !== "web" && (
              <TouchableOpacity
                style={[styles.pickBtn, { backgroundColor: "#3b82f620" }]}
                onPress={takePhoto}
                activeOpacity={0.7}
              >
                <Feather name="camera" size={16} color="#3b82f6" />
                <Text style={[styles.pickBtnText, { color: "#3b82f6" }]}>Camera</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {imageUri && (
        <TouchableOpacity
          style={[styles.analyzeBtn, { backgroundColor: "#8b5cf6" }]}
          onPress={analyze}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="search" size={18} color="#fff" />
              <Text style={styles.analyzeBtnText}>Analyze Screenshot</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {result && (
        <View style={styles.resultWrap}>
          <ResultCard result={result} onDismiss={() => setResult(null)} />
        </View>
      )}

      {/* Tips */}
      {!result && !loading && (
        <View style={[styles.tipsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.tipsTitle, { color: colors.foreground }]}>What we detect</Text>
          {[
            "Photoshopped transaction amounts",
            "Altered transaction codes or dates",
            "Inconsistent M-PESA branding or fonts",
            "Pixelation around edited numbers",
            "Copy-paste artifacts or blurring",
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Feather name="check" size={13} color={colors.safe} />
              <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
            </View>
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
  dropZone: {
    marginHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: 30,
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  dropText: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  dropSubtext: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  pickButtons: { flexDirection: "row", gap: 12, marginTop: 12 },
  pickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pickBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  imageContainer: {
    marginHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 14,
    position: "relative",
  },
  previewImage: { width: "100%", height: 260 },
  removeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 16,
    marginBottom: 14,
  },
  analyzeBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  resultWrap: { paddingHorizontal: 20 },
  tipsCard: {
    marginHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  tipsTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tipText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
});
