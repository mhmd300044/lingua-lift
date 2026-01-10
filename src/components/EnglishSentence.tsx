import { Flashcard, wordColors } from "@/data/flashcards";

interface EnglishSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
}

const EnglishSentence = ({ flashcard, showAnswer }: EnglishSentenceProps) => {
  const { englishSentence, wordMappings = [], missingWordIndex } = flashcard;

  // Parse the English sentence into words
  const words = englishSentence.split(/(\s+|(?=[.,!?])|(?<=[.,!?]))/g).filter(w => w.trim());

  const getWordColor = (word: string): string | undefined => {
    if (!showAnswer || !wordMappings.length) return undefined;
    
    const cleanWord = word.toLowerCase().replace(/[.,!?]/g, "");
    if (!cleanWord) return undefined;
    
    // Find which mapping this word belongs to
    const mappingIndex = wordMappings.findIndex(
      m => m.english.toLowerCase() === cleanWord
    );
    
    if (mappingIndex === -1) return undefined;
    
    // Use the answer color for the target word
    if (mappingIndex === missingWordIndex) {
      return wordColors[4]; // Pink/Red for answer
    }
    
    // Use other colors for other words
    const colorIndex = mappingIndex % 4;
    return wordColors[colorIndex];
  };

  return (
    <p className="text-2xl font-medium text-foreground text-center font-body animate-fade-in">
      {words.map((word, index) => {
        const isPunctuation = /^[.,!?]$/.test(word);
        
        if (isPunctuation) {
          return <span key={index}>{word}</span>;
        }
        
        const color = getWordColor(word);
        const cleanWord = word.toLowerCase().replace(/[.,!?]/g, "");
        const isTarget = wordMappings.some(
          (m, i) => m.english.toLowerCase() === cleanWord && i === missingWordIndex
        );
        
        return (
          <span
            key={index}
            className={`transition-colors duration-300`}
            style={showAnswer && color ? { 
              color, 
              fontWeight: isTarget ? 700 : 500 
            } : undefined}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
};

export default EnglishSentence;
