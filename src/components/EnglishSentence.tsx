import { Flashcard } from "@/data/flashcards";

interface EnglishSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
}

const EnglishSentence = ({ flashcard, showAnswer }: EnglishSentenceProps) => {
  const { englishSentence, englishTargetWord } = flashcard;

  // Split sentence to highlight the target word
  const parts = englishSentence.split(new RegExp(`(${englishTargetWord})`, 'i'));

  return (
    <p className="text-2xl font-medium text-foreground text-center font-body animate-fade-in">
      {parts.map((part, index) => {
        const isTarget = part.toLowerCase() === englishTargetWord.toLowerCase();
        
        return (
          <span
            key={index}
            className={`transition-colors duration-300 ${
              isTarget && showAnswer ? "text-answer font-bold" : ""
            }`}
          >
            {part}
          </span>
        );
      })}
    </p>
  );
};

export default EnglishSentence;
