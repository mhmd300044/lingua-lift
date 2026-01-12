import { useState, useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { flashcards as defaultFlashcards, Flashcard } from "@/data/flashcards";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { useSettings } from "@/hooks/useSettings";
import { useSwipe } from "@/hooks/useSwipe";
import CountdownTimer from "./CountdownTimer";
import ChineseSentence from "./ChineseSentence";
import EnglishSentence from "./EnglishSentence";
import QuizOptions from "./QuizOptions";
import VoiceControls from "./VoiceControls";
import SettingsSidebar from "./SettingsSidebar";
import ProgressBar from "./ProgressBar";

const FlashcardGame = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [customFlashcards, setCustomFlashcards] = useState<Flashcard[] | null>(null);
  const hasStarted = useRef(false);
  const hasEverStarted = useRef(false); // Track if user has ever manually started

  // Use custom flashcards if uploaded, otherwise default
  const flashcards = customFlashcards || defaultFlashcards;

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
    hasEverStarted.current = true; // Mark that user has started at least once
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

  // Auto-start timer when not in quiz mode (only after user has started once)
  useEffect(() => {
    if (!quizMode && !hasStarted.current && !showAnswer && hasEverStarted.current) {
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

  const handleQuizModeChange = useCallback((checked: boolean) => {
    setQuizMode(checked);
    setShowAnswer(false);
    setIsTimerRunning(false);
    hasStarted.current = false;
    stop();
  }, [stop]);

  const handleExcelUpload = useCallback((newFlashcards: Flashcard[]) => {
    setCustomFlashcards(newFlashcards);
    setCurrentIndex(0);
    setShowAnswer(false);
    setIsTimerRunning(false);
    hasStarted.current = false;
    hasEverStarted.current = false;
    stop();
  }, [stop]);

  const handleClearCustomData = useCallback(() => {
    setCustomFlashcards(null);
    setCurrentIndex(0);
    setShowAnswer(false);
    setIsTimerRunning(false);
    hasStarted.current = false;
    hasEverStarted.current = false;
    stop();
  }, [stop]);

  const handleProgressNavigate = useCallback((index: number) => {
    if (index !== currentIndex && index >= 0 && index < flashcards.length) {
      stop();
      setCurrentIndex(index);
      setShowAnswer(false);
      setIsTimerRunning(false);
      hasStarted.current = false;
    }
  }, [currentIndex, flashcards.length, stop]);

  // Swipe handlers for mobile navigation
  const swipeHandlers = useSwipe({
    onSwipeLeft: goToNext,
    onSwipeRight: goToPrevious,
    minSwipeDistance: 50,
  });

  return (
    <div 
      className="h-screen w-screen bg-background flex flex-col overflow-hidden"
      {...swipeHandlers}
    >
      {/* Main content - fills viewport with minimal padding */}
      <div className="flex flex-col flex-1 min-h-0 pt-0.5 pb-0 px-0.5 sm:pt-1 sm:pb-0 sm:px-1">
        {/* Image container with overlays - larger responsive height */}
        <div className="relative w-full max-w-2xl mx-auto flex-shrink-0 border-4 border-foreground/10 bg-card animate-fade-in rounded-lg overflow-hidden"
          style={{ height: 'clamp(150px, 45vh, 500px)' }}>
          <img
            src={currentCard.imageUrl}
            alt={currentCard.englishSentence}
            className="w-full h-full object-cover"
          />
          
          {/* Settings sidebar - positioned at upper left corner of image */}
          <div className="absolute top-2 left-2 z-50">
            <SettingsSidebar
              settings={settings}
              updateSetting={updateSetting}
              resetToDefaults={resetToDefaults}
              quizMode={quizMode}
              onQuizModeChange={handleQuizModeChange}
              onExcelUpload={handleExcelUpload}
              hasCustomData={customFlashcards !== null}
              onClearCustomData={handleClearCustomData}
            />
          </div>
          
          {/* Repetition count - lower left corner of image */}
          <div className="absolute bottom-2 left-2 bg-card/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-muted-foreground">
            Repeat: {repeatCount}x
          </div>
          
          {/* Page navigation - lower right corner of image */}
          <div className="absolute bottom-2 right-2 bg-card/80 backdrop-blur-sm px-2 py-1 rounded text-sm font-medium text-foreground">
            {currentIndex + 1} / {flashcards.length}
          </div>
        </div>

        {/* Progress bar - directly below image, no margin */}
        <div className="w-full max-w-2xl mx-auto flex-shrink-0">
          <ProgressBar
            current={currentIndex}
            total={flashcards.length}
            onNavigate={handleProgressNavigate}
          />
        </div>

        {/* Content below image - flex-1 to fill remaining space, minimal gap */}
        <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1 w-full max-w-2xl mx-auto flex-1 min-h-0 overflow-y-auto">
          {/* Sentences with navigation arrows */}
          <div className="relative w-full flex items-center flex-shrink-0">
            {/* Left arrow - extended clickable area */}
            <button
              onClick={goToPrevious}
              disabled={currentIndex === 0}
              className={`absolute left-0 top-0 bottom-0 w-12 sm:w-16 z-10 flex items-center justify-center transition-all duration-200 rounded-l-lg ${
                currentIndex === 0 
                  ? "opacity-30 cursor-not-allowed" 
                  : "bg-foreground/5 hover:bg-foreground/15 cursor-pointer group"
              }`}
              aria-label="Previous"
            >
              <ChevronLeft className={`w-6 h-6 sm:w-8 sm:h-8 transition-all duration-200 ${
                currentIndex === 0 
                  ? "" 
                  : "opacity-60 group-hover:opacity-100 group-hover:translate-x-[-4px] group-hover:text-primary"
              }`} />
            </button>

            {/* Content */}
            <div className="flex flex-col items-center gap-2 sm:gap-4 w-full px-12 sm:px-16">
              {/* English sentence */}
              <EnglishSentence flashcard={currentCard} showAnswer={showAnswer} showColorsEarly={showColorsEarly} fontSize={sentenceFontSize} />

              {/* Timer or Quiz options */}
              {!quizMode && (
                <div className="h-20 sm:h-28 flex items-center justify-center">
                  <CountdownTimer
                    key={timerKey}
                    seconds={timerDuration}
                    isRunning={isTimerRunning}
                    onComplete={handleTimerComplete}
                    onToggle={showAnswer ? undefined : (hasEverStarted.current ? toggleTimer : startRound)}
                    showStart={currentIndex === 0 && !hasEverStarted.current && !isTimerRunning && !showAnswer}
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
            </div>

            {/* Right arrow - extended clickable area */}
            <button
              onClick={goToNext}
              disabled={currentIndex === flashcards.length - 1}
              className={`absolute right-0 top-0 bottom-0 w-12 sm:w-16 z-10 flex items-center justify-center transition-all duration-200 rounded-r-lg ${
                currentIndex === flashcards.length - 1 
                  ? "opacity-30 cursor-not-allowed" 
                  : "bg-foreground/5 hover:bg-foreground/15 cursor-pointer group"
              }`}
              aria-label="Next"
            >
              <ChevronRight className={`w-6 h-6 sm:w-8 sm:h-8 transition-all duration-200 ${
                currentIndex === flashcards.length - 1 
                  ? "" 
                  : "opacity-60 group-hover:opacity-100 group-hover:translate-x-[4px] group-hover:text-primary"
              }`} />
            </button>
          </div>

          {/* Voice controls - always visible */}
          <VoiceControls
            repeatCount={repeatCount}
            setRepeatCount={setRepeatCount}
            isSpeaking={isSpeaking}
            onSpeak={handleSpeak}
            onStop={stop}
          />
        </div>
      </div>
    </div>
  );
};

export default FlashcardGame;
