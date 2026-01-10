import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface VoiceControlsProps {
  repeatCount: number;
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
  return (
    <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm px-4 py-2 rounded-lg border shadow-sm animate-fade-in">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium text-muted-foreground">Repeat:</Label>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((num) => (
            <Button
              key={num}
              variant={repeatCount === num ? "default" : "outline"}
              size="sm"
              className="w-8 h-8 p-0"
              onClick={() => setRepeatCount(num)}
            >
              {num}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="w-px h-6 bg-border" />
      
      <Button
        variant="outline"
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
      
      {!isSpeaking && (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1"
          onClick={onSpeak}
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};

export default VoiceControls;
