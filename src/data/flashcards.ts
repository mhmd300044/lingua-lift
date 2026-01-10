import flatTireImg from "@/assets/flat-tire.jpg";
import burntToastImg from "@/assets/burnt-toast.jpg";
import redAppleImg from "@/assets/red-apple.jpg";
import sleepingDogImg from "@/assets/sleeping-dog.jpg";
import deliciousFoodImg from "@/assets/delicious-food.jpg";

export interface WordMapping {
  chinese: string;
  pinyin: string;
  english: string;
}

export interface Flashcard {
  id: number;
  imageUrl: string;
  englishSentence: string;
  englishTargetWord: string;
  chineseCharacters: string[];
  chinesePinyin: string[];
  missingWordIndex: number;
  distractors: string[]; // 3 wrong options for quiz mode
  wordMappings: WordMapping[]; // Word-by-word mapping for color coding
}

// Color palette for word pairs (excluding punctuation)
export const wordColors = [
  "hsl(220, 90%, 56%)",   // Blue
  "hsl(142, 71%, 45%)",   // Green
  "hsl(280, 68%, 60%)",   // Purple
  "hsl(32, 95%, 52%)",    // Orange
  "hsl(340, 82%, 52%)",   // Pink/Red (answer color)
];

export const flashcards: Flashcard[] = [
  {
    id: 1,
    imageUrl: flatTireImg,
    englishSentence: "The tire is flat.",
    englishTargetWord: "flat",
    chineseCharacters: ["轮胎", "瘪", "了", "。"],
    chinesePinyin: ["lún tāi", "biě", "le", "。"],
    missingWordIndex: 1,
    distractors: ["坏", "新", "大"],
    wordMappings: [
      { chinese: "轮胎", pinyin: "lún tāi", english: "tire" },
      { chinese: "瘪", pinyin: "biě", english: "flat" },
      { chinese: "了", pinyin: "le", english: "is" },
    ],
  },
  {
    id: 2,
    imageUrl: burntToastImg,
    englishSentence: "The toast is burnt.",
    englishTargetWord: "burnt",
    chineseCharacters: ["吐司", "被", "烤焦", "了", "。"],
    chinesePinyin: ["tǔ sī", "bèi", "kǎo jiāo", "le", "。"],
    missingWordIndex: 2,
    distractors: ["烤好", "切片", "加热"],
    wordMappings: [
      { chinese: "吐司", pinyin: "tǔ sī", english: "toast" },
      { chinese: "被", pinyin: "bèi", english: "is" },
      { chinese: "烤焦", pinyin: "kǎo jiāo", english: "burnt" },
      { chinese: "了", pinyin: "le", english: "" },
    ],
  },
  {
    id: 3,
    imageUrl: redAppleImg,
    englishSentence: "The apple is red.",
    englishTargetWord: "red",
    chineseCharacters: ["苹果", "是", "红色", "的", "。"],
    chinesePinyin: ["píng guǒ", "shì", "hóng sè", "de", "。"],
    missingWordIndex: 2,
    distractors: ["绿色", "黄色", "蓝色"],
    wordMappings: [
      { chinese: "苹果", pinyin: "píng guǒ", english: "apple" },
      { chinese: "是", pinyin: "shì", english: "is" },
      { chinese: "红色", pinyin: "hóng sè", english: "red" },
      { chinese: "的", pinyin: "de", english: "" },
    ],
  },
  {
    id: 4,
    imageUrl: sleepingDogImg,
    englishSentence: "The dog is sleeping.",
    englishTargetWord: "sleeping",
    chineseCharacters: ["狗", "在", "睡觉", "。"],
    chinesePinyin: ["gǒu", "zài", "shuì jiào", "。"],
    missingWordIndex: 2,
    distractors: ["跑步", "吃饭", "玩耍"],
    wordMappings: [
      { chinese: "狗", pinyin: "gǒu", english: "dog" },
      { chinese: "在", pinyin: "zài", english: "is" },
      { chinese: "睡觉", pinyin: "shuì jiào", english: "sleeping" },
    ],
  },
  {
    id: 5,
    imageUrl: deliciousFoodImg,
    englishSentence: "The food is delicious.",
    englishTargetWord: "delicious",
    chineseCharacters: ["食物", "很", "好吃", "。"],
    chinesePinyin: ["shí wù", "hěn", "hǎo chī", "。"],
    missingWordIndex: 2,
    distractors: ["难吃", "便宜", "贵"],
    wordMappings: [
      { chinese: "食物", pinyin: "shí wù", english: "food" },
      { chinese: "很", pinyin: "hěn", english: "is" },
      { chinese: "好吃", pinyin: "hǎo chī", english: "delicious" },
    ],
  },
];
