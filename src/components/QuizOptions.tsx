import { useState, useEffect, useMemo, useRef } from "react";
import { Flashcard } from "@/data/flashcards";
import { Button } from "@/components/ui/button";

interface QuizOptionsProps {
  flashcard: Flashcard;
  onCorrectAnswer: () => void;
  onWrongAnswer: () => void;
  showAnswer: boolean;
  showQuizPinyin: boolean;
}

// Sound effects
const playCorrectSound = () => {
  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.frequency.value = 800;
  oscillator.type = "sine";
  gain.gain.value = 0.3;
  oscillator.start();
  oscillator.frequency.exponentialRampToValueAtTime(1200, audio.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + 0.3);
  oscillator.stop(audio.currentTime + 0.3);
};

const playWrongSound = () => {
  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.frequency.value = 300;
  oscillator.type = "sawtooth";
  gain.gain.value = 0.2;
  oscillator.start();
  oscillator.frequency.exponentialRampToValueAtTime(150, audio.currentTime + 0.2);
  gain.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + 0.3);
  oscillator.stop(audio.currentTime + 0.3);
};

const QuizOptions = ({ 
  flashcard, 
  onCorrectAnswer, 
  onWrongAnswer, 
  showAnswer, 
  showQuizPinyin 
}: QuizOptionsProps) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [shakeOption, setShakeOption] = useState<string | null>(null);
  const prevFlashcardId = useRef(flashcard.id);
  
  const correctAnswer = flashcard.chineseCharacters[flashcard.missingWordIndex];
  
  // Shuffle options only once per flashcard using useMemo with flashcard.id as dependency
  const shuffledOptions = useMemo(() => {
    const allOptions = [correctAnswer, ...flashcard.distractors];
    return [...allOptions].sort(() => Math.random() - 0.5);
  }, [flashcard.id]);

  // Get pinyin for an option
  const getPinyin = (option: string): string => {
    const index = flashcard.chineseCharacters.indexOf(option);
    if (index !== -1) {
      return flashcard.chinesePinyin[index];
    }
    // For distractors, we don't have pinyin - return empty or placeholder
    return "";
  };

  const handleOptionClick = (option: string) => {
    if (showAnswer || selectedOption) return;
    
    setSelectedOption(option);
    
    if (option === correctAnswer) {
      playCorrectSound();
      onCorrectAnswer();
    } else {
      playWrongSound();
      setShakeOption(option);
      setTimeout(() => setShakeOption(null), 500);
      onWrongAnswer();
    }
  };

  // Reset selection when flashcard changes
  useEffect(() => {
    if (prevFlashcardId.current !== flashcard.id) {
      setSelectedOption(null);
      setShakeOption(null);
      prevFlashcardId.current = flashcard.id;
    }
  }, [flashcard.id]);

  return (
    <div className="grid grid-cols-2 gap-3 w-full max-w-sm animate-fade-in">
      {shuffledOptions.map((option, index) => {
        const isCorrect = option === correctAnswer;
        const isSelected = option === selectedOption;
        const isShaking = option === shakeOption;
        const pinyin = getPinyin(option);
        
        let className = "h-auto min-h-14 text-lg font-chinese transition-all duration-200 flex flex-col items-center justify-center py-2";
        
        if (showAnswer || selectedOption) {
          if (isCorrect) {
            className += " bg-green-500 text-primary-foreground border-green-500 hover:bg-green-500 scale-105";
          } else if (isSelected && !isCorrect) {
            className += " bg-destructive text-destructive-foreground border-destructive hover:bg-destructive";
          }
        } else {
          className += " hover:bg-primary hover:text-primary-foreground";
        }
        
        if (isShaking) {
          className += " animate-shake";
        }

        return (
          <Button
            key={`${flashcard.id}-${index}`}
            variant="outline"
            className={className}
            onClick={() => handleOptionClick(option)}
            disabled={showAnswer || !!selectedOption}
          >
            <span>{option}</span>
            {showQuizPinyin && pinyin && (
              <span className="text-xs opacity-70 mt-0.5">{pinyin}</span>
            )}
          </Button>
        );
      })}
    </div>
  );
};

export default QuizOptions;
