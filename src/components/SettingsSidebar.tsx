import { useState } from "react";
import {
  Timer,
  Eye,
  EyeOff,
  SkipForward,
  Palette,
  Type,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Languages,
  Settings,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { GameSettingsState } from "@/hooks/useSettings";

interface SettingsSidebarProps {
  settings: GameSettingsState;
  updateSetting: <K extends keyof GameSettingsState>(
    key: K,
    value: GameSettingsState[K]
  ) => void;
  resetToDefaults: () => void;
  quizMode: boolean;
  onQuizModeChange: (checked: boolean) => void;
}

// Three sidebar states: dot (minimal) → collapsed (icons) → expanded (full)
type SidebarState = 'dot' | 'collapsed' | 'expanded';

const SettingsSidebar = ({
  settings,
  updateSetting,
  resetToDefaults,
  quizMode,
  onQuizModeChange,
}: SettingsSidebarProps) => {
  // Default to dot state (minimal circle)
  const [sidebarState, setSidebarState] = useState<SidebarState>('dot');

  // Cycle through states: dot → collapsed → expanded → dot
  const cycleSidebarState = () => {
    setSidebarState(prev => {
      if (prev === 'dot') return 'collapsed';
      if (prev === 'collapsed') return 'expanded';
      return 'dot';
    });
  };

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
          className={`flex items-center gap-2 h-8 transition-all ${
            isOn
              ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
              : "bg-card/80 text-muted-foreground hover:bg-muted"
          }`}
          onClick={onToggle}
        >
          {isOn ? iconOn : iconOff}
          <span className="text-sm">{label}</span>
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
          className={`w-9 h-8 p-0 justify-center transition-all ${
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

  // Dot state - minimal floating button positioned outside image on left
  if (sidebarState === 'dot') {
    return (
      <TooltipProvider delayDuration={100}>
        <div className="absolute top-0 left-0 -translate-x-full p-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-9 h-8 p-0 bg-card/95 backdrop-blur-sm border shadow-lg hover:bg-muted"
                onClick={cycleSidebarState}
              >
                <Settings className="w-4 h-4 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Open Settings</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    );
  }

  // Collapsed state - toggle outside, icons overlay image
  if (sidebarState === 'collapsed') {
    return (
      <TooltipProvider delayDuration={100}>
        <div className="flex h-full">
          {/* Toggle button - outside image */}
          <div className="absolute top-0 left-0 -translate-x-full p-2">
            <Button
              variant="outline"
              size="sm"
              className="w-9 h-8 p-0 bg-card/95 backdrop-blur-sm border shadow-lg hover:bg-muted"
              onClick={cycleSidebarState}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Icons sidebar - overlays image */}
          <div className="flex flex-col bg-card/95 backdrop-blur-sm p-2 rounded-r-lg border-r border-y shadow-lg h-full">
            {/* Top section */}
            <div className="flex flex-col gap-[6px]">

            {/* Quiz Mode toggle */}
            <IconButton
              icon={<Lightbulb className="w-4 h-4" />}
              tooltip="Quiz Mode"
              onClick={() => onQuizModeChange(!quizMode)}
              isActive={quizMode}
            />

            {/* Timer with popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-9 h-8 p-0 justify-center bg-card/80 text-muted-foreground hover:bg-muted"
                >
                  <Timer className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 p-3">
                <Label className="text-[10px] text-muted-foreground mb-2 block">
                  Timer: {timerDuration}s
                </Label>
                <Slider
                  value={[timerDuration]}
                  onValueChange={([val]) => updateSetting("timerDuration", Math.round(val))}
                  min={1}
                  max={30}
                  step={1}
                  className="w-full"
                />
              </PopoverContent>
            </Popover>

            {/* Pinyin toggle */}
            <IconButton
              icon={showPinyin ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              tooltip="Show Pinyin in Sentence"
              onClick={() => updateSetting("showPinyin", !showPinyin)}
              isActive={showPinyin}
            />

            {/* Quiz Pinyin toggle */}
            <IconButton
              icon={<Languages className="w-4 h-4" />}
              tooltip="Show Pinyin in Quiz Options"
              onClick={() => updateSetting("showQuizPinyin", !showQuizPinyin)}
              isActive={showQuizPinyin}
            />

            {/* Auto-advance toggle */}
            <IconButton
              icon={<SkipForward className="w-4 h-4" />}
              tooltip="Auto-Advance to Next Card"
              onClick={() => updateSetting("autoAdvance", !autoAdvance)}
              isActive={autoAdvance}
            />

            {/* Colors toggle */}
            <IconButton
              icon={<Palette className="w-4 h-4" />}
              tooltip="Show Colors Before Answer"
              onClick={() => updateSetting("showColorsEarly", !showColorsEarly)}
              isActive={showColorsEarly}
            />
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Bottom section - font sizes */}
          <div className="flex flex-col gap-[6px]">
            {/* Quiz font size with popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-9 h-8 p-0 justify-center transition-all ${
                    quizFontSize !== 1.3
                      ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                      : "bg-card/80 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Type className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 p-3">
                <Label className="text-[10px] text-muted-foreground mb-2 block">
                  Quiz: {(quizFontSize * 100).toFixed(0)}%
                </Label>
                <Slider
                  value={[quizFontSize]}
                  onValueChange={([val]) => updateSetting("quizFontSize", val)}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </PopoverContent>
            </Popover>

            {/* Text font size with popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-9 h-8 p-0 justify-center transition-all ${
                    sentenceFontSize !== 1.1
                      ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                      : "bg-card/80 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 p-3">
                <Label className="text-[10px] text-muted-foreground mb-2 block">
                  Text: {(sentenceFontSize * 100).toFixed(0)}%
                </Label>
                <Slider
                  value={[sentenceFontSize]}
                  onValueChange={([val]) => updateSetting("sentenceFontSize", val)}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </PopoverContent>
            </Popover>
            </div>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  // Expanded state - toggle outside, full sidebar overlays image
  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex h-full">
        {/* Toggle button - outside image */}
        <div className="absolute top-0 left-0 -translate-x-full p-2">
          <Button
            variant="outline"
            size="sm"
            className="w-9 h-8 p-0 bg-card/95 backdrop-blur-sm border shadow-lg hover:bg-muted"
            onClick={cycleSidebarState}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Full sidebar - overlays image */}
        <div className="flex flex-col gap-[6px] bg-card/95 backdrop-blur-sm p-3 rounded-r-lg border-r border-y shadow-lg w-[280px] h-full">
          {/* Row 1: Header */}
          <div className="flex items-center gap-2 h-8">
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

        {/* Row 2: Timer duration slider */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 h-8 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Timer className="w-4 h-4 text-muted-foreground cursor-help shrink-0" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Timer Duration</p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-[10px] font-medium text-muted-foreground shrink-0">
            Timer:
          </Label>
          <Slider
            value={[timerDuration]}
            onValueChange={([val]) => updateSetting("timerDuration", Math.round(val))}
            min={1}
            max={30}
            step={1}
            className="flex-1 min-w-[120px]"
          />
          <span className="text-[10px] font-medium w-6 text-right shrink-0">
            {timerDuration}s
          </span>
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

        {/* Quiz Mode toggle */}
        <ToggleButton
          isOn={quizMode}
          onToggle={() => onQuizModeChange(!quizMode)}
          iconOn={<Lightbulb className="w-4 h-4" />}
          iconOff={<Lightbulb className="w-4 h-4" />}
          label={quizMode ? "Quiz: ON" : "Quiz: OFF"}
          tooltip="Enable quiz mode with multiple choice options"
        />

        {/* Row 7: Quiz font size slider */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 h-8 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Type className="w-4 h-4 text-muted-foreground cursor-help shrink-0" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Quiz Font Size</p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-[10px] font-medium text-muted-foreground shrink-0">
            Quiz:
          </Label>
          <Slider
            value={[quizFontSize]}
            onValueChange={([val]) => updateSetting("quizFontSize", val)}
            min={0.5}
            max={2}
            step={0.1}
            className="flex-1 min-w-[120px]"
          />
          <span className="text-[10px] font-medium w-8 text-right shrink-0">
            {(quizFontSize * 100).toFixed(0)}%
          </span>
        </div>

        {/* Row 8: Text font size slider */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 h-8 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <Type className="w-4 h-4 text-muted-foreground cursor-help shrink-0" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Sentence Font Size</p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-[10px] font-medium text-muted-foreground shrink-0">
            Text:
          </Label>
          <Slider
            value={[sentenceFontSize]}
            onValueChange={([val]) => updateSetting("sentenceFontSize", val)}
            min={0.5}
            max={2}
            step={0.1}
            className="flex-1 min-w-[120px]"
          />
          <span className="text-[10px] font-medium w-8 text-right shrink-0">
            {(sentenceFontSize * 100).toFixed(0)}%
          </span>
        </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default SettingsSidebar;
