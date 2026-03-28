"use client";

import { useState, useRef } from "react";
import { X } from "lucide-react";
import { VIBE_WORD_SUGGESTIONS } from "@/lib/utils";

interface VibeSelectorProps {
  value: string[];
  onChange: (words: string[]) => void;
  maxWords?: number;
}

export default function VibeSelector({ value, onChange, maxWords = 3 }: VibeSelectorProps) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = VIBE_WORD_SUGGESTIONS.filter(
    (s) => s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s)
  );

  const addWord = (word: string) => {
    const trimmed = word.trim().toLowerCase();
    if (!trimmed || value.includes(trimmed) || value.length >= maxWords) return;
    onChange([...value, trimmed]);
    setInputValue("");
    setShowSuggestions(false);
  };

  const removeWord = (word: string) => onChange(value.filter((w) => w !== word));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) { e.preventDefault(); addWord(inputValue); }
    if (e.key === "Backspace" && !inputValue && value.length > 0) removeWord(value[value.length - 1]);
  };

  const canAdd = value.length < maxWords;

  return (
    <div className="space-y-5">
      {/* Selected words */}
      <div className="flex flex-wrap gap-2 min-h-[2rem]">
        {value.map((word) => (
          <span key={word} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-white/20 text-white/70">
            <span className="tracking-wide">{word}</span>
            <button onClick={() => removeWord(word)} className="text-white/25 hover:text-white/60 transition-colors">
              <X size={11} />
            </button>
          </span>
        ))}
        {value.length === 0 && (
          <p className="text-sm text-white/15 self-center">pick words that define you...</p>
        )}
      </div>

      {/* Input */}
      {canAdd && (
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            onKeyDown={handleKeyDown}
            placeholder={value.length === 0 ? "type or pick below..." : `add ${maxWords - value.length} more...`}
            className="w-full bg-transparent border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none focus:border-white/25 transition-colors"
          />

          {showSuggestions && filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-10 bg-[#0f0f0f] border border-white/10 border-t-0 max-h-44 overflow-y-auto">
              {filtered.slice(0, 8).map((s) => (
                <button
                  key={s}
                  onMouseDown={() => addWord(s)}
                  className="w-full text-left px-4 py-2.5 text-sm text-white/50 hover:text-white hover:bg-white/[0.03] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Progress dots */}
      <div className="flex items-center gap-2">
        {Array.from({ length: maxWords }).map((_, i) => (
          <div key={i} className={`h-[1px] w-6 transition-colors duration-300 ${i < value.length ? "bg-white/50" : "bg-white/10"}`} />
        ))}
        <span className="text-[10px] tracking-widest uppercase text-white/20 ml-1">
          {value.length} / {maxWords}
        </span>
      </div>

      {/* Quick picks */}
      {canAdd && (
        <div className="flex flex-wrap gap-1.5">
          {VIBE_WORD_SUGGESTIONS.filter((s) => !value.includes(s)).slice(0, 12).map((s) => (
            <button
              key={s}
              onClick={() => addWord(s)}
              className="px-2.5 py-1 text-xs border border-white/[0.07] text-white/35 hover:border-white/20 hover:text-white/60 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
