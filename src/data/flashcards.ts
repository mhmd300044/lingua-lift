import flatTireImg from "@/assets/flat-tire.jpg";
import burntToastImg from "@/assets/burnt-toast.jpg";
import redAppleImg from "@/assets/red-apple.jpg";
import sleepingDogImg from "@/assets/sleeping-dog.jpg";
import deliciousFoodImg from "@/assets/delicious-food.jpg";

export interface Flashcard {
  id: number;
  imageUrl: string;
  englishSentence: string;
  englishTargetWord: string;
  chineseCharacters: string[];
  chinesePinyin: string[];
  missingWordIndex: number;
  distractors: string[]; // 3 wrong options for quiz mode
}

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
  },
];
