import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54);
}

export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function heightToFeetInches(totalInches: number): string {
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function formatPrice(price: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(price);
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

export const VIBE_WORD_SUGGESTIONS = [
  "minimal",
  "elevated",
  "streetwear",
  "dark academia",
  "old money",
  "techwear",
  "parisian",
  "editorial",
  "avant-garde",
  "classic",
  "preppy",
  "bohemian",
  "luxury",
  "athletic",
  "monochrome",
  "maximalist",
  "utilitarian",
  "romantic",
  "androgynous",
  "rock",
  "coastal",
  "business casual",
  "grunge",
  "cottagecore",
];

export const HAIR_COLORS = [
  "Black",
  "Dark Brown",
  "Medium Brown",
  "Light Brown",
  "Dirty Blonde",
  "Blonde",
  "Platinum Blonde",
  "Red",
  "Auburn",
  "Gray",
  "White",
  "Other",
];

export const EYE_COLORS = [
  "Brown",
  "Dark Brown",
  "Hazel",
  "Green",
  "Blue",
  "Gray",
  "Amber",
  "Other",
];
