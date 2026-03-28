// ─── Vibe Profile ────────────────────────────────────────────────────────────

export interface ColorPalette {
  primary: string[];
  accent: string[];
  neutral: string[];
  dominant: string;
}

export interface VibeProfile {
  id?: string;
  userId?: string;
  vibeWords: [string, string, string];
  moodboardUrl?: string;
  colorPalette: ColorPalette;
  silhouettePreferences: string[];
  styleArchetypes: string[];
  textureThemes: string[];
  formalityLevel: "casual" | "smart-casual" | "business" | "formal" | "black-tie";
  createdAt?: string;
}

// ─── Body Profile ─────────────────────────────────────────────────────────────

export interface Measurements {
  height: number;         // inches
  waist: number;          // inches
  suitUS: string;         // e.g. "38R", "40L"
  suitEU: string;         // e.g. "48", "50"
  collar: number;         // inches
  inseam: number;         // inches
  shoeUS: number;         // US size
  hairColor: string;
  eyeColor: string;
  weight?: number;        // lbs (optional)
  chest?: number;         // inches (optional)
  hip?: number;           // inches (optional)
}

export interface Proportions {
  torsoToLegRatio: number;
  shoulderToWaistRatio?: number;
  bodyType: "athletic" | "slim" | "regular" | "broad";
  heightCategory: "short" | "average" | "tall" | "extra-tall";
  waistCategory: "slim" | "medium" | "full";
  colorUndertone: "warm" | "cool" | "neutral";
}

export interface SizeMapping {
  brand: string;
  category: string;
  recommendedSize: string;
  fitNote: string;
}

export interface BodyProfile {
  id?: string;
  userId?: string;
  measurements: Measurements;
  proportions: Proportions;
  fitAnalysis: string;
  colorTheory: string;
  sizeMappings: SizeMapping[];
  createdAt?: string;
}

// ─── Style DNA ────────────────────────────────────────────────────────────────

export interface StyleDNA {
  id?: string;
  userId?: string;
  vibeProfile: VibeProfile;
  bodyProfile: BodyProfile;
  headline: string;
  summary: string;
  keyPieces: string[];
  avoidPieces: string[];
  colorRecommendations: string[];
  moodboardGeneratedUrl?: string;
  createdAt?: string;
}

// ─── Recommendations ─────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  sizes: string[];
  colors: string[];
  availableInYourSize: boolean;
}

export interface Recommendation {
  id: string;
  product: Product;
  vibeReason: string;
  bodyReason: string;
  recommendedSize: string;
  confidenceScore: number;
  tags: string[];
}

export interface StyleInspiration {
  name: string;
  role: string;
  why: string;
  keywords: string[];
}

export interface RecommendationSet {
  id?: string;
  userId?: string;
  styleDNAId: string;
  recommendations: Recommendation[];
  inspirations?: StyleInspiration[];
  occasion?: string;
  generatedAt: string;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId?: string;
  messages: ChatMessage[];
  styleDNAContext?: StyleDNA;
}

// ─── API Payloads ─────────────────────────────────────────────────────────────

export interface AnalyzeVibePayload {
  vibeWords: [string, string, string];
  moodboardBase64?: string;
  moodboardMimeType?: string;
}

export interface AnalyzeBodyPayload {
  measurements: Measurements;
}

export interface RecommendationsPayload {
  vibeProfile: VibeProfile;
  bodyProfile: BodyProfile;
  occasion?: string;
  count?: number;
}

export interface ChatPayload {
  messages: { role: "user" | "assistant"; content: string }[];
  styleDNA?: StyleDNA;
}

// ─── Supabase DB ──────────────────────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name?: string;
          avatar_url?: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      vibe_profiles: {
        Row: VibeProfile & { id: string; user_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["vibe_profiles"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["vibe_profiles"]["Insert"]>;
      };
      body_profiles: {
        Row: BodyProfile & { id: string; user_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["body_profiles"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["body_profiles"]["Insert"]>;
      };
      style_dnas: {
        Row: StyleDNA & { id: string; user_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["style_dnas"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["style_dnas"]["Insert"]>;
      };
    };
  };
}
