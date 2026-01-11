import { Flashcard, wordColors } from "@/data/flashcards";

interface ChineseSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
  showPinyin?: boolean;
  showColorsEarly?: boolean;
}

const ChineseSentence = ({ flashcard, showAnswer, showPinyin = true, showColorsEarly = false }: ChineseSentenceProps) => {
  const { chineseCharacters, chinesePinyin, missingWordIndex, wordMappings = [] } = flashcard;

  const shouldShowColors = showAnswer || showColorsEarly;

  const getWordColor = (index: number): string | undefined => {
    if (!shouldShowColors || !wordMappings.length) return undefined;
    
    // Find the mapping for this index
    const mapping = wordMappings[index];
    if (!mapping) return undefined;
    
    // Don't show color for missing word until answer is revealed
    if (index === missingWordIndex && !showAnswer) {
      return undefined;
    }
    
    // Use the answer color (red/pink) for the missing word
    if (index === missingWordIndex) {
      return wordColors[4]; // Pink/Red for answer
    }
    
    // Use other colors for other words
    const colorIndex = index % 4; // Use first 4 colors for non-answer words
    return wordColors[colorIndex];
  };

  return (
    <div className="flex items-center justify-center gap-0 animate-fade-in">
      {chineseCharacters.map((char, index) => {
        const isMissing = index === missingWordIndex;
        const isPunctuation = char === "。" || char === "，" || char === "！" || char === "？";
        const pinyin = chinesePinyin[index];
        const color = getWordColor(index);

        if (isPunctuation) {
          return (
            <span key={index} className="text-4xl font-chinese text-foreground self-end pb-0">
              {char}
            </span>
          );
        }

        if (isMissing && !showAnswer) {
          return (
            <div key={index} className="flex flex-col items-center mx-1">
              {/* Reserve space for pinyin even when hidden */}
              <span className={`text-xl font-body font-medium h-7 ${showPinyin ? 'opacity-0' : 'opacity-0'}`}>
                {pinyin}
              </span>
              <span className="inline-flex items-end">
                <span className="w-16 h-1 bg-foreground/30 rounded-full mb-2" />
              </span>
            </div>
          );
        }

        return (
          <div key={index} className="flex flex-col items-center">
            {/* Pinyin - always reserve space, only show content when showPinyin is true */}
            <span
              className={`text-xl font-body font-medium h-7 transition-colors duration-300 ${
                !showPinyin ? 'invisible' : ''
              } ${isMissing && !showAnswer ? 'opacity-0' : ''}`}
              style={color ? { color, fontWeight: isMissing ? 600 : 500 } : undefined}
            >
              {pinyin}
            </span>
            {/* Chinese character */}
            <span
              className={`text-4xl font-chinese font-medium transition-all duration-300 ${
                isMissing && showAnswer ? "animate-scale-in" : ""
              }`}
              style={color ? { color, fontWeight: isMissing ? 700 : 500 } : undefined}
            >
              {char}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default ChineseSentence;
