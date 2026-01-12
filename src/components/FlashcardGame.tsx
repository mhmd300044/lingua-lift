import { useState, useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { flashcards } from "@/data/flashcards";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { useSettings } from "@/hooks/useSettings";
import CountdownTimer from "./CountdownTimer";
import ChineseSentence from "./ChineseSentence";
import EnglishSentence from "./EnglishSentence";
import QuizOptions from "./QuizOptions";
import VoiceControls from "./VoiceControls";
import SettingsSidebar from "./SettingsSidebar";

const FlashcardGame = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const hasStarted = useRef(false);

  const { settings, updateSetting, resetToDefaults } = useSettings();
  const {
    timerDuration,
    showPinyin,
    showQuizPinyin,
    autoAdvance,
    showColorsEarly,
    quizFontSize,
    sentenceFontSize,
  } = settings;

  const currentCard = flashcards[currentIndex];
  
  // Get the full Chinese sentence for speech
  const chineseSentence = currentCard.chineseCharacters.join("");
  
  const { speak, stop, isSpeaking, repeatCount, setRepeatCount } = useSpeechSynthesis({
    lang: "zh-CN",
    rate: 0.8,
  });

  const handleSpeak = useCallback(() => {
    speak(chineseSentence, repeatCount);
  }, [speak, chineseSentence, repeatCount]);

  const goToNext = useCallback(() => {
    stop();
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
      setIsTimerRunning(false);
      hasStarted.current = false;
    }
  }, [currentIndex, stop]);

  const startRound = useCallback(() => {
    setShowAnswer(false);
    setIsTimerRunning(true);
    setTimerKey((prev) => prev + 1);
    hasStarted.current = true;
  }, []);

  const toggleTimer = useCallback(() => {
    if (showAnswer) return; // Don't toggle after answer shown
    setIsTimerRunning(prev => !prev);
  }, [showAnswer]);

  const handleTimerComplete = useCallback(() => {
    setIsTimerRunning(false);
    setShowAnswer(true);
    // Auto-speak the Chinese sentence when answer is revealed
    setTimeout(() => {
      speak(chineseSentence, repeatCount);
    }, 300);
    
    // Auto advance if enabled
    if (autoAdvance) {
      setTimeout(() => {
        goToNext();
      }, 2000);
    }
  }, [speak, chineseSentence, repeatCount, autoAdvance, goToNext]);

  const handleQuizCorrect = useCallback(() => {
    setShowAnswer(true);
    setIsTimerRunning(false);
    // Auto-speak when quiz answered correctly
    setTimeout(() => {
      speak(chineseSentence, repeatCount);
    }, 300);
    
    // Auto advance if enabled
    if (autoAdvance) {
      setTimeout(() => {
        goToNext();
      }, 2000);
    }
  }, [speak, chineseSentence, repeatCount, autoAdvance, goToNext]);

  const handleQuizWrong = useCallback(() => {
    // Wrong answer - don't show answer yet, let user try again or wait
  }, []);

  const goToPrevious = useCallback(() => {
    stop();
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
      setIsTimerRunning(false);
      hasStarted.current = false;
    }
  }, [currentIndex, stop]);

  // Auto-start timer when not in quiz mode
  useEffect(() => {
    if (!quizMode && !hasStarted.current && !showAnswer) {
      const timeout = setTimeout(() => {
        startRound();
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, quizMode, startRound, showAnswer]);

  // Auto-start quiz mode immediately
  useEffect(() => {
    if (quizMode && !hasStarted.current && !showAnswer) {
      hasStarted.current = true;
    }
  }, [currentIndex, quizMode, showAnswer]);

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-auto">
      {/* Settings sidebar - overlays content when expanded */}
      <SettingsSidebar
        settings={settings}
        updateSetting={updateSetting}
        resetToDefaults={resetToDefaults}
      />

      {/* Main content - fixed position relative to collapsed sidebar */}
      <div className="flex flex-col ml-[60px] py-4">
        {/* Controls above image */}
        <div className="w-full max-w-2xl mx-auto flex items-center justify-between px-1 py-2">
          {/* Left: Sentence counter */}
          <span className="text-sm font-medium text-muted-foreground">
            {currentIndex + 1} / {flashcards.length}
          </span>
          
          {/* Right: Quiz mode toggle */}
          <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border">
            <Lightbulb className="w-4 h-4 text-muted-foreground" />
            <Label htmlFor="quiz-mode" className="text-sm font-medium">
              Quiz
            </Label>
            <Switch
              id="quiz-mode"
              checked={quizMode}
              onCheckedChange={(checked) => {
                setQuizMode(checked);
                setShowAnswer(false);
                setIsTimerRunning(false);
                hasStarted.current = false;
                stop();
              }}
            />
          </div>
        </div>

        {/* Image container */}
        <div className="relative w-full max-w-2xl mx-auto aspect-[4/3] overflow-hidden border-4 border-foreground/10 bg-card animate-fade-in rounded-lg">
          <img
            src={currentCard.imageUrl}
            alt={currentCard.englishSentence}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Repetition count - below image on left */}
        <div className="w-full max-w-2xl mx-auto flex items-center py-1">
          <span className="text-xs text-muted-foreground">
            Repeat: {repeatCount}x
          </span>
        </div>

        {/* Content below image */}
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto py-2">
          {/* English sentence */}
          <EnglishSentence flashcard={currentCard} showAnswer={showAnswer} showColorsEarly={showColorsEarly} fontSize={sentenceFontSize} />

          {/* Timer or Quiz options */}
          {!quizMode && (
            <div className="h-32 flex items-center justify-center">
              <CountdownTimer
                key={timerKey}
                seconds={timerDuration}
                isRunning={isTimerRunning}
                onComplete={handleTimerComplete}
                onToggle={toggleTimer}
              />
            </div>
          )}

          {quizMode && (
            <QuizOptions
              flashcard={currentCard}
              onCorrectAnswer={handleQuizCorrect}
              onWrongAnswer={handleQuizWrong}
              showAnswer={showAnswer}
              showQuizPinyin={showQuizPinyin}
              quizFontSize={quizFontSize}
            />
          )}

          {/* Chinese sentence */}
          <ChineseSentence flashcard={currentCard} showAnswer={showAnswer} showPinyin={showPinyin} showColorsEarly={showColorsEarly} fontSize={sentenceFontSize} />

          {/* Voice controls - always visible */}
          <VoiceControls
            repeatCount={repeatCount}
            setRepeatCount={setRepeatCount}
            isSpeaking={isSpeaking}
            onSpeak={handleSpeak}
            onStop={stop}
          />

          {/* Navigation */}
          <div className="flex items-center gap-4 mt-4 pb-4">
            <Button
              variant="outline"
              size="lg"
              onClick={goToPrevious}
              disabled={currentIndex === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={goToNext}
              disabled={currentIndex === flashcards.length - 1}
              className="gap-2"
            >
              Next
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardGame;
