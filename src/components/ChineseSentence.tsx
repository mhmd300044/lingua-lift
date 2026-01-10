import { Flashcard, wordColors } from "@/data/flashcards";

interface ChineseSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
  showPinyin?: boolean;
}

const ChineseSentence = ({ flashcard, showAnswer, showPinyin = true }: ChineseSentenceProps) => {
  const { chineseCharacters, chinesePinyin, missingWordIndex, wordMappings = [] } = flashcard;

  const getWordColor = (index: number): string | undefined => {
    if (!showAnswer || !wordMappings.length) return undefined;
    
    // Find the mapping for this index
    const mapping = wordMappings[index];
    if (!mapping) return undefined;
    
    // Use the answer color (red/pink) for the missing word
    if (index === missingWordIndex) {
      return wordColors[4]; // Pink/Red for answer
    }
    
    // Use other colors for other words
    const colorIndex = index % 4; // Use first 4 colors for non-answer words
    return wordColors[colorIndex];
  };

  return (
    <div className="flex flex-col items-center gap-2 animate-fade-in">
      {/* Pinyin row - conditionally rendered */}
      {showPinyin && (
        <div className="flex items-center gap-1 text-xl font-medium font-body">
          {chinesePinyin.map((pinyin, index) => {
            const isMissing = index === missingWordIndex;
            const isPunctuation = pinyin === "。" || pinyin === "，" || pinyin === "！" || pinyin === "？";
            
            if (isPunctuation) {
              return (
                <span key={index} className="text-foreground">
                  {pinyin}
                </span>
              );
            }

            const color = getWordColor(index);

            return (
              <span
                key={index}
                className={`transition-colors duration-300 ${
                  isMissing && !showAnswer ? "opacity-0" : ""
                }`}
                style={showAnswer && color ? { color, fontWeight: isMissing ? 600 : 500 } : undefined}
              >
                {pinyin}
              </span>
            );
          })}
        </div>
      )}

      {/* Chinese characters row */}
      <div className="flex items-center gap-0 text-4xl font-chinese font-medium">
        {chineseCharacters.map((char, index) => {
          const isMissing = index === missingWordIndex;
          const isPunctuation = char === "。" || char === "，" || char === "！" || char === "？";

          if (isPunctuation) {
            return (
              <span key={index} className="text-foreground">
                {char}
              </span>
            );
          }

          if (isMissing && !showAnswer) {
            return (
              <span
                key={index}
                className="inline-flex items-end mx-1"
              >
                <span className="w-16 h-1 bg-foreground/30 rounded-full mb-2" />
              </span>
            );
          }

          const color = getWordColor(index);

          return (
            <span
              key={index}
              className={`transition-all duration-300 ${
                isMissing && showAnswer ? "animate-scale-in" : ""
              }`}
              style={showAnswer && color ? { color, fontWeight: isMissing ? 700 : 500 } : undefined}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default ChineseSentence;
