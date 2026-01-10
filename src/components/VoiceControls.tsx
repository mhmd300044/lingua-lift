import { Volume2, VolumeX, Infinity, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface VoiceControlsProps {
  repeatCount: number; // -1 means infinite
  setRepeatCount: (count: number) => void;
  isSpeaking: boolean;
  onSpeak: () => void;
  onStop: () => void;
}

const VoiceControls = ({
  repeatCount,
  setRepeatCount,
  isSpeaking,
  onSpeak,
  onStop,
}: VoiceControlsProps) => {
  const isInfinite = repeatCount === -1;
  const displayCount = isInfinite ? "∞" : repeatCount;

  const increment = () => {
    if (isInfinite) return;
    setRepeatCount(repeatCount + 1);
  };

  const decrement = () => {
    if (repeatCount > 1) {
      setRepeatCount(repeatCount - 1);
    }
  };

  const toggleInfinite = () => {
    setRepeatCount(isInfinite ? 1 : -1);
  };

  return (
    <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm px-4 py-2 rounded-lg border shadow-sm animate-fade-in">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium text-muted-foreground">Repeat:</Label>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 p-0"
            onClick={decrement}
            disabled={isInfinite || repeatCount <= 1}
          >
            <Minus className="w-3 h-3" />
          </Button>
          <span className="w-8 text-center font-medium text-lg">{displayCount}</span>
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 p-0"
            onClick={increment}
            disabled={isInfinite}
          >
            <Plus className="w-3 h-3" />
          </Button>
          <Button
            variant={isInfinite ? "default" : "outline"}
            size="sm"
            className="w-8 h-8 p-0 ml-1"
            onClick={toggleInfinite}
            title="Infinite repeat"
          >
            <Infinity className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div className="w-px h-6 bg-border" />
      
      <Button
        variant={isSpeaking ? "destructive" : "default"}
        size="sm"
        className="gap-1"
        onClick={isSpeaking ? onStop : onSpeak}
      >
        {isSpeaking ? (
          <>
            <VolumeX className="w-4 h-4" />
            Stop
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4" />
            Play
          </>
        )}
      </Button>
    </div>
  );
};

export default VoiceControls;
