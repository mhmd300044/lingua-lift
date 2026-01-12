import { useState, useEffect, useCallback } from "react";

export interface GameSettingsState {
  timerDuration: number;
  showPinyin: boolean;
  showQuizPinyin: boolean;
  autoAdvance: boolean;
  showColorsEarly: boolean;
  quizFontSize: number;
  sentenceFontSize: number;
  imageRatio: number;
}

const DEFAULT_SETTINGS: GameSettingsState = {
  timerDuration: 4,
  showPinyin: false,
  showQuizPinyin: false,
  autoAdvance: false,
  showColorsEarly: false,
  quizFontSize: 1.3,
  sentenceFontSize: 1.1,
  imageRatio: 40,
};

const STORAGE_KEY = "flashcard-game-settings";

export const useSettings = () => {
  const [settings, setSettings] = useState<GameSettingsState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error("Failed to load settings:", e);
    }
    return DEFAULT_SETTINGS;
  });

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof GameSettingsState>(
    key: K,
    value: GameSettingsState[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    updateSetting,
    resetToDefaults,
    DEFAULT_SETTINGS,
  };
};
