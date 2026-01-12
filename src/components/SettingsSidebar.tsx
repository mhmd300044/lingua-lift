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

  // Icon-only button for collapsed state
  const IconButton = ({
    icon,
    tooltip,
    onClick,
    isActive,
  }: {
    icon: React.ReactNode;
    tooltip: string;
    onClick?: () => void;
    isActive?: boolean;
  }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`w-9 h-9 p-0 justify-center transition-all ${
            isActive
              ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
              : "bg-card/80 text-muted-foreground hover:bg-muted"
          }`}
          onClick={onClick}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p>{tooltip}</p>
        {isActive !== undefined && (
          <p className="text-xs text-muted-foreground">
            {isActive ? "Currently: ON" : "Currently: OFF"}
          </p>
        )}
      </TooltipContent>
    </Tooltip>
  );

  // Compact icon shortcuts for collapsed state - same height as expanded
  if (isCollapsed) {
    return (
      <TooltipProvider delayDuration={100}>
        <div className="fixed top-4 left-4 flex flex-col gap-1 z-50 bg-card/95 backdrop-blur-sm p-2 rounded-lg border shadow-lg">
          {/* Expand button - same position as collapse button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-9 h-9 p-0"
                onClick={() => setIsCollapsed(false)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Expand Settings</p>
            </TooltipContent>
          </Tooltip>

          {/* Timer - icon only */}
          <IconButton
            icon={<Timer className="w-4 h-4" />}
            tooltip={`Timer: ${timerDuration}s`}
          />

          {/* Toggle buttons - all in single column */}
          <IconButton
            icon={showPinyin ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            tooltip="Show Pinyin in Sentence"
            onClick={() => updateSetting("showPinyin", !showPinyin)}
            isActive={showPinyin}
          />
          <IconButton
            icon={<Languages className="w-4 h-4" />}
            tooltip="Show Pinyin in Quiz Options"
            onClick={() => updateSetting("showQuizPinyin", !showQuizPinyin)}
            isActive={showQuizPinyin}
          />
          <IconButton
            icon={<SkipForward className="w-4 h-4" />}
            tooltip="Auto-Advance to Next Card"
            onClick={() => updateSetting("autoAdvance", !autoAdvance)}
            isActive={autoAdvance}
          />
          <IconButton
            icon={<Palette className="w-4 h-4" />}
            tooltip="Show Colors Before Answer"
            onClick={() => updateSetting("showColorsEarly", !showColorsEarly)}
            isActive={showColorsEarly}
          />

          {/* Font size icons */}
          <IconButton
            icon={<Type className="w-4 h-4" />}
            tooltip={`Quiz Font: ${(quizFontSize * 100).toFixed(0)}%`}
          />
          <IconButton
            icon={<Type className="w-4 h-4" />}
            tooltip={`Text Font: ${(sentenceFontSize * 100).toFixed(0)}%`}
          />
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div className="fixed top-4 left-4 flex flex-col gap-2 z-50 bg-card/95 backdrop-blur-sm p-3 rounded-lg border shadow-lg max-w-[220px]">
        {/* Header with collapse button at top-left for consistent position */}
        <div className="flex items-center gap-2 mb-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-9 h-9 p-0 -ml-1"
                onClick={() => setIsCollapsed(true)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Collapse Sidebar</p>
            </TooltipContent>
          </Tooltip>
          <span className="text-sm font-semibold text-foreground">Settings</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-7 h-7 p-0 ml-auto"
                onClick={resetToDefaults}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Reset to Defaults</p>
            </TooltipContent>
          </Tooltip>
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
