import { useCallback, useState, useEffect, useRef } from "react";

interface UseSpeechSynthesisOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
}

export const useSpeechSynthesis = (options: UseSpeechSynthesisOptions = {}) => {
  const { lang = "zh-CN", rate = 0.8, pitch = 1 } = options;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [repeatCount, setRepeatCount] = useState(2); // -1 means infinite
  const stopRef = useRef(false);

  const speak = useCallback(
    (text: string, times: number = repeatCount) => {
      if (!("speechSynthesis" in window)) {
        console.warn("Speech synthesis not supported");
        return;
      }

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      stopRef.current = false;

      const isInfinite = times === -1;
      let currentRepeat = 0;

      const speakOnce = () => {
        if (stopRef.current) {
          setIsSpeaking(false);
          return;
        }

        if (!isInfinite && currentRepeat >= times) {
          setIsSpeaking(false);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;
        utterance.pitch = pitch;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          if (stopRef.current) {
            setIsSpeaking(false);
            return;
          }
          
          currentRepeat++;
          if (isInfinite || currentRepeat < times) {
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
    stopRef.current = true;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRef.current = true;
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
