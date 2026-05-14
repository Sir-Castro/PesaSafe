import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ScanType = "message" | "screenshot" | "call" | "transaction";
export type RiskLevel = "safe" | "low" | "medium" | "high" | "critical";

export interface ScanResult {
  id: string;
  type: ScanType;
  timestamp: number;
  input: string;
  riskLevel: RiskLevel;
  isScam: boolean;
  confidence: number;
  summary: string;
  reasons: string[];
  recommendations: string[];
}

interface HistoryContextValue {
  history: ScanResult[];
  addScan: (scan: Omit<ScanResult, "id" | "timestamp">) => void;
  clearHistory: () => void;
  loading: boolean;
}

const HistoryContext = createContext<HistoryContextValue>({
  history: [],
  addScan: () => {},
  clearHistory: () => {},
  loading: true,
});

const STORAGE_KEY = "@scamdetector_history";

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setHistory(JSON.parse(raw));
        } catch {}
      }
      setLoading(false);
    });
  }, []);

  const addScan = useCallback((scan: Omit<ScanResult, "id" | "timestamp">) => {
    const newScan: ScanResult = {
      ...scan,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };
    setHistory((prev) => {
      const updated = [newScan, ...prev].slice(0, 100);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <HistoryContext.Provider value={{ history, addScan, clearHistory, loading }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  return useContext(HistoryContext);
}
