import { Timer, Minus, Plus, Eye, EyeOff, SkipForward, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface GameSettingsProps {
  timerDuration: number;
  setTimerDuration: (duration: number) => void;
  showPinyin: boolean;
  setShowPinyin: (show: boolean) => void;
  showQuizPinyin: boolean;
  setShowQuizPinyin: (show: boolean) => void;
  autoAdvance: boolean;
  setAutoAdvance: (auto: boolean) => void;
  showColorsEarly: boolean;
  setShowColorsEarly: (show: boolean) => void;
}

const GameSettings = ({ 
  timerDuration, 
  setTimerDuration, 
  showPinyin, 
  setShowPinyin,
  showQuizPinyin,
  setShowQuizPinyin,
  autoAdvance,
  setAutoAdvance,
  showColorsEarly,
  setShowColorsEarly
}: GameSettingsProps) => {
  const increment = () => {
    setTimerDuration(Math.min(timerDuration + 1, 30));
  };

  const decrement = () => {
    setTimerDuration(Math.max(timerDuration - 1, 1));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border shadow-sm">
        <Timer className="w-4 h-4 text-muted-foreground" />
        <Label className="text-sm font-medium text-muted-foreground">Timer:</Label>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="w-6 h-6 p-0"
            onClick={decrement}
            disabled={timerDuration <= 1}
          >
            <Minus className="w-3 h-3" />
          </Button>
          <span className="w-6 text-center font-medium">{timerDuration}s</span>
          <Button
            variant="outline"
            size="sm"
            className="w-6 h-6 p-0"
            onClick={increment}
            disabled={timerDuration >= 30}
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
      </div>
      
      <Button
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 bg-card/80 backdrop-blur-sm ${showPinyin ? 'border-primary' : ''}`}
        onClick={() => setShowPinyin(!showPinyin)}
      >
        {showPinyin ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        <span className="text-sm">Show Pinyin</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        className="flex items-center gap-2 bg-card/80 backdrop-blur-sm"
        onClick={() => setShowQuizPinyin(!showQuizPinyin)}
      >
        {showQuizPinyin ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        <span className="text-sm">{showQuizPinyin ? "Hide" : "Show"} Quiz Pinyin</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 bg-card/80 backdrop-blur-sm ${autoAdvance ? 'border-primary' : ''}`}
        onClick={() => setAutoAdvance(!autoAdvance)}
      >
        <SkipForward className="w-4 h-4" />
        <span className="text-sm">Auto: {autoAdvance ? "On" : "Off"}</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 bg-card/80 backdrop-blur-sm ${showColorsEarly ? 'border-primary' : ''}`}
        onClick={() => setShowColorsEarly(!showColorsEarly)}
      >
        <Palette className="w-4 h-4" />
        <span className="text-sm">Colors: {showColorsEarly ? "Early" : "After"}</span>
      </Button>
    </div>
  );
};

export default GameSettings;
