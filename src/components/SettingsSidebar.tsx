import { useState } from "react";
import {
  Timer,
  Minus,
  Plus,
  Eye,
  EyeOff,
  SkipForward,
  Palette,
  Type,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Settings,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { GameSettingsState } from "@/hooks/useSettings";

interface SettingsSidebarProps {
  settings: GameSettingsState;
  updateSetting: <K extends keyof GameSettingsState>(
    key: K,
    value: GameSettingsState[K]
  ) => void;
  resetToDefaults: () => void;
}

const SettingsSidebar = ({
  settings,
  updateSetting,
  resetToDefaults,
}: SettingsSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const {
    timerDuration,
    showPinyin,
    showQuizPinyin,
    autoAdvance,
    showColorsEarly,
    quizFontSize,
    sentenceFontSize,
  } = settings;

  // Toggle button component with clear on/off states
  const ToggleButton = ({
    isOn,
    onToggle,
    iconOn,
    iconOff,
    label,
    tooltip,
  }: {
    isOn: boolean;
    onToggle: () => void;
    iconOn: React.ReactNode;
    iconOff: React.ReactNode;
    label: string;
    tooltip: string;
  }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`flex items-center gap-2 transition-all ${
            isOn
              ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
              : "bg-card/80 text-muted-foreground hover:bg-muted"
          } ${isCollapsed ? "w-9 h-9 p-0 justify-center" : ""}`}
          onClick={onToggle}
        >
          {isOn ? iconOn : iconOff}
          {!isCollapsed && <span className="text-sm">{label}</span>}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p>{tooltip}</p>
        <p className="text-xs text-muted-foreground">
          {isOn ? "Currently: ON" : "Currently: OFF"}
        </p>
      </TooltipContent>
    </Tooltip>
  );

  // Compact icon shortcuts for collapsed state
  if (isCollapsed) {
    return (
      <TooltipProvider delayDuration={100}>
        <div className="fixed top-4 left-4 flex flex-col gap-2 z-50">
          {/* Expand button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-9 h-9 p-0 bg-card/90 backdrop-blur-sm"
                onClick={() => setIsCollapsed(false)}
              >
                <Settings className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Open Settings</p>
            </TooltipContent>
          </Tooltip>

          {/* Compact icon shortcuts in rows */}
          <div className="flex flex-wrap gap-1 max-w-[84px]">
            <ToggleButton
              isOn={showPinyin}
              onToggle={() => updateSetting("showPinyin", !showPinyin)}
              iconOn={<Eye className="w-4 h-4" />}
              iconOff={<EyeOff className="w-4 h-4" />}
              label=""
              tooltip="Show Pinyin in Sentence"
            />
            <ToggleButton
              isOn={showQuizPinyin}
              onToggle={() => updateSetting("showQuizPinyin", !showQuizPinyin)}
              iconOn={<Languages className="w-4 h-4" />}
              iconOff={<Languages className="w-4 h-4" />}
              label=""
              tooltip="Show Pinyin in Quiz Options"
            />
            <ToggleButton
              isOn={autoAdvance}
              onToggle={() => updateSetting("autoAdvance", !autoAdvance)}
              iconOn={<SkipForward className="w-4 h-4" />}
              iconOff={<SkipForward className="w-4 h-4" />}
              label=""
              tooltip="Auto-Advance to Next Card"
            />
            <ToggleButton
              isOn={showColorsEarly}
              onToggle={() => updateSetting("showColorsEarly", !showColorsEarly)}
              iconOn={<Palette className="w-4 h-4" />}
              iconOff={<Palette className="w-4 h-4" />}
              label=""
              tooltip="Show Colors Before Answer"
            />
          </div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div className="fixed top-4 left-4 flex flex-col gap-2 z-50 bg-card/95 backdrop-blur-sm p-3 rounded-lg border shadow-lg max-w-[220px]">
        {/* Header with collapse button */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </span>
          <div className="flex gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-7 h-7 p-0"
                  onClick={resetToDefaults}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Reset to Defaults</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-7 h-7 p-0"
                  onClick={() => setIsCollapsed(true)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Collapse Sidebar</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Timer duration */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Timer className="w-4 h-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Timer Duration</p>
              <p className="text-xs text-muted-foreground">
                How long before answer reveals
              </p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-sm font-medium text-muted-foreground">
            Timer:
          </Label>
          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting("timerDuration", Math.max(timerDuration - 1, 1))
              }
              disabled={timerDuration <= 1}
            >
              <Minus className="w-3 h-3" />
            </Button>
            <span className="w-6 text-center font-medium text-sm">
              {timerDuration}s
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting("timerDuration", Math.min(timerDuration + 1, 30))
              }
              disabled={timerDuration >= 30}
            >
              <Plus className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Toggle buttons */}
        <ToggleButton
          isOn={showPinyin}
          onToggle={() => updateSetting("showPinyin", !showPinyin)}
          iconOn={<Eye className="w-4 h-4" />}
          iconOff={<EyeOff className="w-4 h-4" />}
          label={showPinyin ? "Pinyin: ON" : "Pinyin: OFF"}
          tooltip="Show pinyin text below Chinese characters in the sentence"
        />

        <ToggleButton
          isOn={showQuizPinyin}
          onToggle={() => updateSetting("showQuizPinyin", !showQuizPinyin)}
          iconOn={<Languages className="w-4 h-4" />}
          iconOff={<Languages className="w-4 h-4" />}
          label={showQuizPinyin ? "Quiz Pinyin: ON" : "Quiz Pinyin: OFF"}
          tooltip="Show pinyin in the quiz answer options"
        />

        <ToggleButton
          isOn={autoAdvance}
          onToggle={() => updateSetting("autoAdvance", !autoAdvance)}
          iconOn={<SkipForward className="w-4 h-4" />}
          iconOff={<SkipForward className="w-4 h-4" />}
          label={autoAdvance ? "Auto: ON" : "Auto: OFF"}
          tooltip="Automatically advance to next card after answering"
        />

        <ToggleButton
          isOn={showColorsEarly}
          onToggle={() => updateSetting("showColorsEarly", !showColorsEarly)}
          iconOn={<Palette className="w-4 h-4" />}
          iconOff={<Palette className="w-4 h-4" />}
          label={showColorsEarly ? "Colors: Early" : "Colors: After"}
          tooltip="Show color hints before or after revealing the answer"
        />

        {/* Font size controls */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Type className="w-4 h-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Quiz Font Size</p>
              <p className="text-xs text-muted-foreground">
                Size of text in quiz options
              </p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-sm font-medium text-muted-foreground">
            Quiz:
          </Label>
          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting("quizFontSize", Math.max(quizFontSize - 0.25, 0.5))
              }
              disabled={quizFontSize <= 0.5}
            >
              <Minus className="w-3 h-3" />
            </Button>
            <span className="w-10 text-center font-medium text-xs">
              {(quizFontSize * 100).toFixed(0)}%
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting("quizFontSize", Math.min(quizFontSize + 0.25, 2))
              }
              disabled={quizFontSize >= 2}
            >
              <Plus className="w-3 h-3" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Type className="w-4 h-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Sentence Font Size</p>
              <p className="text-xs text-muted-foreground">
                Size of Chinese/English sentences
              </p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-sm font-medium text-muted-foreground">
            Text:
          </Label>
          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting(
                  "sentenceFontSize",
                  Math.max(sentenceFontSize - 0.25, 0.5)
                )
              }
              disabled={sentenceFontSize <= 0.5}
            >
              <Minus className="w-3 h-3" />
            </Button>
            <span className="w-10 text-center font-medium text-xs">
              {(sentenceFontSize * 100).toFixed(0)}%
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-6 h-6 p-0"
              onClick={() =>
                updateSetting(
                  "sentenceFontSize",
                  Math.min(sentenceFontSize + 0.25, 2)
                )
              }
              disabled={sentenceFontSize >= 2}
            >
              <Plus className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default SettingsSidebar;
