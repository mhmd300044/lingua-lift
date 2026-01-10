import { useState } from "react";
import { Flashcard } from "@/data/flashcards";
import { Button } from "@/components/ui/button";

interface QuizOptionsProps {
  flashcard: Flashcard;
  onCorrectAnswer: () => void;
  showAnswer: boolean;
}

const QuizOptions = ({ flashcard, onCorrectAnswer, showAnswer }: QuizOptionsProps) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  const correctAnswer = flashcard.chineseCharacters[flashcard.missingWordIndex];
  
  // Shuffle options
  const allOptions = [correctAnswer, ...flashcard.distractors];
  const shuffledOptions = [...allOptions].sort(() => Math.random() - 0.5);

  const handleOptionClick = (option: string) => {
    if (showAnswer || selectedOption) return;
    
    setSelectedOption(option);
    
    if (option === correctAnswer) {
      onCorrectAnswer();
    }
  };

  // Reset selection when flashcard changes
  if (selectedOption && !showAnswer) {
    setSelectedOption(null);
  }

  return (
    <div className="grid grid-cols-2 gap-3 w-full max-w-sm animate-fade-in">
      {shuffledOptions.map((option, index) => {
        const isCorrect = option === correctAnswer;
        const isSelected = option === selectedOption;
        
        let variant: "default" | "outline" | "destructive" = "outline";
        let className = "h-14 text-lg font-chinese transition-all duration-200";
        
        if (showAnswer || selectedOption) {
          if (isCorrect) {
            className += " bg-green-500 text-primary-foreground border-green-500 hover:bg-green-500";
          } else if (isSelected && !isCorrect) {
            className += " bg-destructive text-destructive-foreground border-destructive hover:bg-destructive";
          }
        } else {
          className += " hover:bg-primary hover:text-primary-foreground";
        }

        return (
          <Button
            key={index}
            variant={variant}
            className={className}
            onClick={() => handleOptionClick(option)}
            disabled={showAnswer || !!selectedOption}
          >
            {option}
          </Button>
        );
      })}
    </div>
  );
};

export default QuizOptions;
