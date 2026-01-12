import { useState, useRef } from "react";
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
  FileSpreadsheet,
  Upload,
  Download,
  X,
  SplitSquareVertical,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import type { GameSettingsState } from "@/hooks/useSettings";
import type { Flashcard, WordMapping } from "@/data/flashcards";

interface SettingsSidebarProps {
  settings: GameSettingsState;
  updateSetting: <K extends keyof GameSettingsState>(
    key: K,
    value: GameSettingsState[K]
  ) => void;
  resetToDefaults: () => void;
  quizMode: boolean;
  onQuizModeChange: (checked: boolean) => void;
  onExcelUpload: (flashcards: Flashcard[]) => void;
  hasCustomData: boolean;
  onClearCustomData: () => void;
}

// Three sidebar states: dot (minimal) → collapsed (icons) → expanded (full)
type SidebarState = 'dot' | 'collapsed' | 'expanded';

const SettingsSidebar = ({
  settings,
  updateSetting,
  resetToDefaults,
  quizMode,
  onQuizModeChange,
  onExcelUpload,
  hasCustomData,
  onClearCustomData,
}: SettingsSidebarProps) => {
  // Default to dot state (minimal circle)
  const [sidebarState, setSidebarState] = useState<SidebarState>('dot');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Excel upload functions
  const downloadTemplate = () => {
    const templateData = [
      [
        "English Sentence",
        "English Target Word", 
        "Chinese Characters (separated by |)",
        "Pinyin (separated by |)",
        "Missing Word Index (0-based)",
        "Distractors (separated by |)",
        "Word Mappings English (separated by |)",
        "Image URL (optional)"
      ],
      [
        "The apple is red.",
        "apple",
        "苹果|是|红色|的|。",
        "píngguǒ|shì|hóngsè|de|。",
        "0",
        "香蕉|橙子|葡萄",
        "apple|is|red|[particle]|.",
        ""
      ],
      [
        "I like delicious food.",
        "delicious",
        "我|喜欢|好吃|的|食物|。",
        "wǒ|xǐhuān|hǎochī|de|shíwù|。",
        "2",
        "难吃|奇怪|冷",
        "I|like|delicious|[particle]|food|.",
        ""
      ],
      [
        "The dog is sleeping.",
        "sleeping",
        "狗|在|睡觉|。",
        "gǒu|zài|shuìjiào|。",
        "2",
        "跑步|吃饭|玩耍",
        "dog|is|sleeping|.",
        ""
      ]
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(templateData);
    
    ws['!cols'] = [
      { wch: 25 }, { wch: 18 }, { wch: 30 }, { wch: 35 },
      { wch: 22 }, { wch: 20 }, { wch: 35 }, { wch: 30 },
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Flashcards");
    XLSX.writeFile(wb, "flashcard_template.xlsx");
    toast.success("Template downloaded!");
  };

  const parseExcelFile = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

        const startRow = jsonData[0]?.[0]?.toLowerCase().includes("english") ? 1 : 0;
        const rows = jsonData.slice(startRow).filter(row => row.length >= 6);

        if (rows.length === 0) {
          toast.error("No valid data found in Excel file");
          return;
        }

        const flashcards: Flashcard[] = rows.map((row, index) => {
          const englishSentence = String(row[0] || "").trim();
          const englishTargetWord = String(row[1] || "").trim();
          const chineseCharacters = String(row[2] || "").split("|").map(s => s.trim());
          const chinesePinyin = String(row[3] || "").split("|").map(s => s.trim());
          const missingWordIndex = parseInt(String(row[4] || "0"), 10);
          const distractors = String(row[5] || "").split("|").map(s => s.trim());
          const wordMappingsEnglish = row[6] ? String(row[6]).split("|").map(s => s.trim()) : [];
          const imageUrl = row[7] ? String(row[7]).trim() : "";

          const wordMappings: WordMapping[] = chineseCharacters
            .filter(char => char !== "。" && char !== "？" && char !== "！")
            .map((char, i) => ({
              chinese: char,
              pinyin: chinesePinyin[i] || "",
              english: wordMappingsEnglish[i] || "",
            }));

          return {
            id: index + 1,
            imageUrl: imageUrl || "/placeholder.svg",
            englishSentence,
            englishTargetWord,
            chineseCharacters,
            chinesePinyin,
            missingWordIndex,
            distractors,
            wordMappings,
          };
        });

        onExcelUpload(flashcards);
        toast.success(`Loaded ${flashcards.length} sentences from Excel`);
      } catch (error) {
        console.error("Error parsing Excel:", error);
        toast.error("Failed to parse Excel file. Please check the format.");
      }
    };

    reader.onerror = () => {
      toast.error("Failed to read file");
    };

    reader.readAsBinaryString(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      parseExcelFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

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
    imageRatio,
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

  // Dot state - minimal floating button
  if (sidebarState === 'dot') {
    return (
      <TooltipProvider delayDuration={100}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="w-10 h-10 rounded-full p-0 bg-card/95 backdrop-blur-sm border shadow-lg hover:bg-muted"
              onClick={cycleSidebarState}
            >
              <Settings className="w-5 h-5 text-muted-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>Open Settings</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Collapsed state - icon-only sidebar overlaying the image
  if (sidebarState === 'collapsed') {
    return (
      <TooltipProvider delayDuration={100}>
        <div className="flex flex-col bg-card/80 backdrop-blur-sm p-2 rounded-lg border shadow-lg">
          {/* Top section */}
          <div className="flex flex-col gap-[6px]">
            {/* Toggle button */}
            <Button
              variant="ghost"
              size="sm"
              className="w-9 h-8 p-0"
              onClick={cycleSidebarState}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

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

            {/* Layout ratio with popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-9 h-8 p-0 justify-center transition-all ${
                    imageRatio !== 40
                      ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                      : "bg-card/80 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <SplitSquareVertical className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="right" className="w-56 p-3">
                <Label className="text-[10px] text-muted-foreground mb-2 block">
                  Image: {imageRatio}% / Content: {100 - imageRatio}%
                </Label>
                <Slider
                  value={[imageRatio]}
                  onValueChange={([val]) => updateSetting("imageRatio", Math.round(val))}
                  min={20}
                  max={70}
                  step={5}
                  className="w-full"
                />
              </PopoverContent>
            </Popover>

            {/* Upload button */}
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-9 h-8 p-0 justify-center transition-all ${
                    hasCustomData
                      ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                      : "bg-card/80 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Upload Sentences from Excel</DialogTitle>
                  <DialogDescription>
                    Upload an Excel file (.xlsx, .xls) with your sentences.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="bg-muted p-3 rounded-lg text-sm">
                    <p className="font-medium mb-2">Expected Excel columns:</p>
                    <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-xs">
                      <li><strong>A:</strong> English Sentence</li>
                      <li><strong>B:</strong> English Target Word</li>
                      <li><strong>C:</strong> Chinese Characters (separated by |)</li>
                      <li><strong>D:</strong> Pinyin (separated by |)</li>
                      <li><strong>E:</strong> Missing Word Index (0-based)</li>
                      <li><strong>F:</strong> Distractors (separated by |)</li>
                      <li><strong>G:</strong> Word Mappings English (separated by |)</li>
                      <li><strong>H:</strong> Image URL (optional)</li>
                    </ol>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={downloadTemplate}
                      className="flex-1 gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download Template
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Button onClick={handleUploadClick} className="flex-1 gap-2">
                      <Upload className="w-4 h-4" />
                      Select Excel File
                    </Button>
                    
                    {hasCustomData && (
                      <Button variant="destructive" size="icon" onClick={onClearCustomData}>
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {hasCustomData && (
                    <p className="text-xs text-muted-foreground text-center">
                      Using custom uploaded data. Click X to reset to default sentences.
                    </p>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  // Expanded state - full sidebar with labels
  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex flex-col gap-[6px] bg-card/95 backdrop-blur-sm p-3 rounded-lg border shadow-lg w-[280px]">
        {/* Row 1: Header with collapse button */}
        <div className="flex items-center gap-2 h-8">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-9 h-8 p-0 -ml-1"
                onClick={cycleSidebarState}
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

        {/* Layout ratio slider */}
        <div className="flex items-center gap-2 bg-muted/50 px-3 h-8 rounded-md">
          <Tooltip>
            <TooltipTrigger asChild>
              <SplitSquareVertical className="w-4 h-4 text-muted-foreground cursor-help shrink-0" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Layout Ratio (Image/Content)</p>
            </TooltipContent>
          </Tooltip>
          <Label className="text-[10px] font-medium text-muted-foreground shrink-0">
            Layout:
          </Label>
          <Slider
            value={[imageRatio]}
            onValueChange={([val]) => updateSetting("imageRatio", Math.round(val))}
            min={20}
            max={70}
            step={5}
            className="flex-1 min-w-[120px]"
          />
          <span className="text-[10px] font-medium w-12 text-right shrink-0">
            {imageRatio}/{100 - imageRatio}
          </span>
        </div>

        {/* Upload section */}
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={`flex items-center gap-2 h-8 transition-all ${
                hasCustomData
                  ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                  : "bg-card/80 text-muted-foreground hover:bg-muted"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="text-sm">{hasCustomData ? "Custom Data" : "Upload Excel"}</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Upload Sentences from Excel</DialogTitle>
              <DialogDescription>
                Upload an Excel file (.xlsx, .xls) with your sentences.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg text-sm">
                <p className="font-medium mb-2">Expected Excel columns:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-xs">
                  <li><strong>A:</strong> English Sentence</li>
                  <li><strong>B:</strong> English Target Word</li>
                  <li><strong>C:</strong> Chinese Characters (separated by |)</li>
                  <li><strong>D:</strong> Pinyin (separated by |)</li>
                  <li><strong>E:</strong> Missing Word Index (0-based)</li>
                  <li><strong>F:</strong> Distractors (separated by |)</li>
                  <li><strong>G:</strong> Word Mappings English (separated by |)</li>
                  <li><strong>H:</strong> Image URL (optional)</li>
                </ol>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={downloadTemplate}
                  className="flex-1 gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Template
                </Button>
              </div>

              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button onClick={handleUploadClick} className="flex-1 gap-2">
                  <Upload className="w-4 h-4" />
                  Select Excel File
                </Button>
                
                {hasCustomData && (
                  <Button variant="destructive" size="icon" onClick={onClearCustomData}>
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {hasCustomData && (
                <p className="text-xs text-muted-foreground text-center">
                  Using custom uploaded data. Click X to reset to default sentences.
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
};

export default SettingsSidebar;
