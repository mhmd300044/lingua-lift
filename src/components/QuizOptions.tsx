import { useState, useEffect, useMemo, useRef } from "react";
import { Flashcard, wordColors } from "@/data/flashcards";
import { Button } from "@/components/ui/button";

// Pinyin data for common distractors
const distractorPinyin: Record<string, string> = {
  "坏": "huài",
  "新": "xīn", 
  "大": "dà",
  "烤好": "kǎo hǎo",
  "切片": "qiē piàn",
  "加热": "jiā rè",
  "绿色": "lǜ sè",
  "黄色": "huáng sè",
  "蓝色": "lán sè",
  "跑步": "pǎo bù",
  "吃饭": "chī fàn",
  "玩耍": "wán shuǎ",
  "难吃": "nán chī",
  "便宜": "pián yi",
  "贵": "guì",
};

interface QuizOptionsProps {
  flashcard: Flashcard;
  onCorrectAnswer: () => void;
  onWrongAnswer: () => void;
  showAnswer: boolean;
  showQuizPinyin: boolean;
  quizFontSize: number;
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
  showQuizPinyin,
  quizFontSize = 1
}: QuizOptionsProps) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [wrongSelections, setWrongSelections] = useState<string[]>([]);
  const [shakeOption, setShakeOption] = useState<string | null>(null);
  const prevFlashcardId = useRef(flashcard.id);
  
  const correctAnswer = flashcard.chineseCharacters[flashcard.missingWordIndex];
  
  // Get the answer color from wordMappings
  const answerColor = useMemo(() => {
    const answerMapping = flashcard.wordMappings.find(
      m => m.chinese === correctAnswer
    );
    if (answerMapping) {
      const mappingIndex = flashcard.wordMappings.indexOf(answerMapping);
      return wordColors[mappingIndex % wordColors.length];
    }
    return wordColors[wordColors.length - 1]; // Default to last color (pink/red)
  }, [flashcard, correctAnswer]);
  
  // Shuffle options only once per flashcard using useMemo with flashcard.id as dependency
  const shuffledOptions = useMemo(() => {
    const allOptions = [correctAnswer, ...flashcard.distractors];
    return [...allOptions].sort(() => Math.random() - 0.5);
  }, [flashcard.id]);

  // Get pinyin for an option (including distractors)
  const getPinyin = (option: string): string => {
    // First check if it's from the flashcard
    const index = flashcard.chineseCharacters.indexOf(option);
    if (index !== -1) {
      return flashcard.chinesePinyin[index];
    }
    // Check distractor pinyin lookup
    if (distractorPinyin[option]) {
      return distractorPinyin[option];
    }
    return "";
  };

  const handleOptionClick = (option: string) => {
    // Allow clicking if not showing answer and either no selection or previous was wrong
    if (showAnswer) return;
    if (selectedOption === correctAnswer) return; // Already got it right
    
    setSelectedOption(option);
    
    if (option === correctAnswer) {
      playCorrectSound();
      onCorrectAnswer();
    } else {
      playWrongSound();
      setWrongSelections(prev => [...prev, option]);
      setShakeOption(option);
      setTimeout(() => setShakeOption(null), 500);
      onWrongAnswer();
    }
  };

  // Reset selection when flashcard changes
  useEffect(() => {
    if (prevFlashcardId.current !== flashcard.id) {
      setSelectedOption(null);
      setWrongSelections([]);
      setShakeOption(null);
      prevFlashcardId.current = flashcard.id;
    }
  }, [flashcard.id]);

  // Calculate font size based on quizFontSize multiplier
  const baseFontSize = 18 * quizFontSize;
  const pinyinSize = 12 * quizFontSize;

  return (
    <div className="grid grid-cols-2 gap-3 w-full max-w-sm animate-fade-in">
      {shuffledOptions.map((option, index) => {
        const isCorrect = option === correctAnswer;
        const isSelected = option === selectedOption;
        const wasSelectedWrong = wrongSelections.includes(option);
        const isShaking = option === shakeOption;
        const pinyin = getPinyin(option);
        
        let className = "h-auto min-h-14 min-w-[120px] font-chinese transition-all duration-200 flex flex-row items-center justify-center gap-2 py-2 px-3 border-2";
        
        // Custom style for correct answer with word mapping color
        let customStyle: React.CSSProperties = {};
        
        // Soft pastel backgrounds for default state
        const optionColors = [
          "bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-400",
          "bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-400",
          "bg-emerald-50 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-400",
          "bg-purple-50 border-purple-200 hover:bg-purple-100 hover:border-purple-400",
        ];
        
        // Only show correct answer styling when showAnswer is true OR user selected correctly
        if (showAnswer || selectedOption === correctAnswer) {
          if (isCorrect) {
            customStyle = { 
              backgroundColor: answerColor, 
              borderColor: answerColor,
              color: 'white'
            };
            className += " scale-105";
          } else if (wasSelectedWrong) {
            className += " bg-destructive/50 text-destructive-foreground border-destructive/50 opacity-60";
          } else {
            className += " " + optionColors[index % optionColors.length] + " opacity-60";
          }
        } else if (wasSelectedWrong) {
          // Wrong selection but correct not found yet - dim this option
          className += " bg-destructive/30 border-destructive/30 opacity-50";
        } else {
          className += " " + optionColors[index % optionColors.length];
        }
        
        if (isShaking) {
          className += " animate-shake";
        }

        return (
          <Button
            key={`${flashcard.id}-${index}`}
            variant="outline"
            className={className}
            style={customStyle}
            onClick={() => handleOptionClick(option)}
            disabled={showAnswer || selectedOption === correctAnswer || wasSelectedWrong}
          >
            <span style={{ fontSize: `${baseFontSize}px` }}>{option}</span>
            {showQuizPinyin && pinyin && (
              <span className="opacity-70" style={{ fontSize: `${pinyinSize}px` }}>{pinyin}</span>
            )}
          </Button>
        );
      })}
    </div>
  );
};

export default QuizOptions;
