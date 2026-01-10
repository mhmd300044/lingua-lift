import { Flashcard } from "@/data/flashcards";

interface ChineseSentenceProps {
  flashcard: Flashcard;
  showAnswer: boolean;
}

const ChineseSentence = ({ flashcard, showAnswer }: ChineseSentenceProps) => {
  const { chineseCharacters, chinesePinyin, missingWordIndex } = flashcard;

  return (
    <div className="flex flex-col items-center gap-2 animate-fade-in">
      {/* Pinyin row */}
      <div className="flex items-center gap-1 text-xl font-medium text-muted-foreground font-body">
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

          return (
            <span
              key={index}
              className={`transition-colors duration-300 ${
                isMissing && showAnswer ? "text-answer font-semibold" : ""
              } ${isMissing && !showAnswer ? "opacity-0" : ""}`}
            >
              {pinyin}
            </span>
          );
        })}
      </div>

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

          return (
            <span
              key={index}
              className={`transition-all duration-300 ${
                isMissing && showAnswer 
                  ? "text-answer font-bold animate-scale-in" 
                  : "text-foreground"
              }`}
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
