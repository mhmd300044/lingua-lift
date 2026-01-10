import { useCallback, useState, useEffect } from "react";

interface UseSpeechSynthesisOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
}

export const useSpeechSynthesis = (options: UseSpeechSynthesisOptions = {}) => {
  const { lang = "zh-CN", rate = 0.8, pitch = 1 } = options;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [repeatCount, setRepeatCount] = useState(1);

  const speak = useCallback(
    (text: string, times: number = repeatCount) => {
      if (!("speechSynthesis" in window)) {
        console.warn("Speech synthesis not supported");
        return;
      }

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      let currentRepeat = 0;

      const speakOnce = () => {
        if (currentRepeat >= times) {
          setIsSpeaking(false);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;
        utterance.pitch = pitch;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          currentRepeat++;
          if (currentRepeat < times) {
            // Small delay between repeats
            setTimeout(speakOnce, 500);
          } else {
            setIsSpeaking(false);
          }
        };
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
      };

      speakOnce();
    },
    [lang, rate, pitch, repeatCount]
  );

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    repeatCount,
    setRepeatCount,
  };
};
