import { useRef } from "react";
import { Upload, FileSpreadsheet, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import type { Flashcard, WordMapping } from "@/data/flashcards";

const downloadTemplate = () => {
  // Sample data with headers and example rows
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

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(templateData);
  
  // Set column widths
  ws['!cols'] = [
    { wch: 25 }, // English Sentence
    { wch: 18 }, // English Target Word
    { wch: 30 }, // Chinese Characters
    { wch: 35 }, // Pinyin
    { wch: 22 }, // Missing Word Index
    { wch: 20 }, // Distractors
    { wch: 35 }, // Word Mappings
    { wch: 30 }, // Image URL
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Flashcards");
  
  // Generate and download
  XLSX.writeFile(wb, "flashcard_template.xlsx");
  toast.success("Template downloaded!");
};

interface ExcelUploadProps {
  onUpload: (flashcards: Flashcard[]) => void;
  hasCustomData: boolean;
  onClear: () => void;
}

const ExcelUpload = ({ onUpload, hasCustomData, onClear }: ExcelUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseExcelFile = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

        // Skip header row if present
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

          // Build word mappings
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

        onUpload(flashcards);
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
    // Reset input so the same file can be uploaded again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`gap-2 ${hasCustomData ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          {hasCustomData ? "Custom Data" : "Upload"}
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
          {/* Expected format */}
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
              <Button variant="destructive" size="icon" onClick={onClear}>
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
  );
};

export default ExcelUpload;
