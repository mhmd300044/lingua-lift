import { useState, useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { flashcards } from "@/data/flashcards";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import CountdownTimer from "./CountdownTimer";
import ChineseSentence from "./ChineseSentence";
import EnglishSentence from "./EnglishSentence";
import QuizOptions from "./QuizOptions";
import VoiceControls from "./VoiceControls";
import GameSettings from "./GameSettings";

const FlashcardGame = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [timerDuration, setTimerDuration] = useState(4); // Default 4 seconds
  const [showPinyin, setShowPinyin] = useState(false);
  const [showQuizPinyin, setShowQuizPinyin] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [showColorsEarly, setShowColorsEarly] = useState(false);
  const [quizFontSize, setQuizFontSize] = useState(1.3);
  const [sentenceFontSize, setSentenceFontSize] = useState(1.1);
  const hasStarted = useRef(false);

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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* Header with quiz mode toggle */}
      <div className="fixed top-4 right-4 flex items-center gap-2 bg-card px-4 py-2 rounded-lg shadow-sm border">
        <Lightbulb className="w-4 h-4 text-muted-foreground" />
        <Label htmlFor="quiz-mode" className="text-sm font-medium">
          Quiz Mode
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

      {/* Progress indicator and timer settings */}
      <div className="fixed top-4 left-4 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            {currentIndex + 1} / {flashcards.length}
          </span>
          <div className="flex gap-1">
            {flashcards.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
        <GameSettings 
          timerDuration={timerDuration} 
          setTimerDuration={setTimerDuration}
          showPinyin={showPinyin}
          setShowPinyin={setShowPinyin}
          showQuizPinyin={showQuizPinyin}
          setShowQuizPinyin={setShowQuizPinyin}
          autoAdvance={autoAdvance}
          setAutoAdvance={setAutoAdvance}
          showColorsEarly={showColorsEarly}
          setShowColorsEarly={setShowColorsEarly}
          quizFontSize={quizFontSize}
          setQuizFontSize={setQuizFontSize}
          sentenceFontSize={sentenceFontSize}
          setSentenceFontSize={setSentenceFontSize}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-col items-center gap-6 w-full max-w-md">
        {/* Image */}
        <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border-4 border-foreground/10 shadow-lg bg-card animate-fade-in">
          <img
            src={currentCard.imageUrl}
            alt={currentCard.englishSentence}
            className="w-full h-full object-cover"
          />
        </div>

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
        <div className="flex items-center gap-4 mt-6">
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
  );
};

export default FlashcardGame;
