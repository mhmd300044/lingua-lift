import { Flashcard, wordColors } from "@/data/flashcards";

interface EnglishSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
  showColorsEarly?: boolean;
  fontSize?: number;
}

const EnglishSentence = ({ flashcard, showAnswer, showColorsEarly = false, fontSize = 1 }: EnglishSentenceProps) => {
  const { englishSentence, wordMappings = [], missingWordIndex } = flashcard;

  // Parse the English sentence into words (split by spaces, keep punctuation attached)
  const words = englishSentence.split(/\s+/).filter(w => w.length > 0);

  const shouldShowColors = showAnswer || showColorsEarly;

  const getWordColor = (word: string): string | undefined => {
    if (!shouldShowColors || !wordMappings.length) return undefined;
    
    const cleanWord = word.toLowerCase().replace(/[.,!?]/g, "");
    if (!cleanWord) return undefined;
    
    // Find which mapping this word belongs to
    const mappingIndex = wordMappings.findIndex(
      m => m.english.toLowerCase() === cleanWord
    );
    
    if (mappingIndex === -1) return undefined;
    
    // Don't show color for target word until answer is revealed
    if (mappingIndex === missingWordIndex && !showAnswer) {
      return undefined;
    }
    
    // Use the answer color for the target word
    if (mappingIndex === missingWordIndex) {
      return wordColors[4]; // Pink/Red for answer
    }
    
    // Use other colors for other words
    const colorIndex = mappingIndex % 4;
    return wordColors[colorIndex];
  };

  const baseFontSize = 24 * fontSize;

  return (
    <p 
      className="font-medium text-foreground text-center font-body animate-fade-in"
      style={{ fontSize: `${baseFontSize}px` }}
    >
      {words.map((word, index) => {
        const color = getWordColor(word);
        const cleanWord = word.toLowerCase().replace(/[.,!?]/g, "");
        const isTarget = wordMappings.some(
          (m, i) => m.english.toLowerCase() === cleanWord && i === missingWordIndex
        );
        
        return (
          <span key={index}>
            {index > 0 && " "}
            <span
              className="transition-colors duration-300"
              style={color ? { 
                color, 
                fontWeight: isTarget ? 700 : 500 
              } : undefined}
            >
              {word}
            </span>
          </span>
        );
      })}
    </p>
  );
};

export default EnglishSentence;
