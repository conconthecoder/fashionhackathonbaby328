"use client";

import { useState, useRef } from "react";
import { X, Plus } from "lucide-react";
import { cn, VIBE_WORD_SUGGESTIONS } from "@/lib/utils";

interface VibeSelectorProps {
  value: string[];
  onChange: (words: string[]) => void;
  maxWords?: number;
}

export default function VibeSelector({
  value,
  onChange,
  maxWords = 3,
}: VibeSelectorProps) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = VIBE_WORD_SUGGESTIONS.filter(
    (s) =>
      s.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(s)
  );

  const addWord = (word: string) => {
    const trimmed = word.trim().toLowerCase();
    if (!trimmed || value.includes(trimmed) || value.length >= maxWords) return;
    onChange([...value, trimmed]);
    setInputValue("");
    setShowSuggestions(false);
  };

  const removeWord = (word: string) => {
    onChange(value.filter((w) => w !== word));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      addWord(inputValue);
    }
    if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeWord(value[value.length - 1]);
    }
  };

  const canAdd = value.length < maxWords;

  return (
    <div className="space-y-4">
      {/* Selected words */}
      <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
        {value.map((word, i) => (
          <span
            key={word}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 text-sm border",
              i === 0 && "border-[#C9A84C]/60 text-[#C9A84C] bg-[#C9A84C]/[0.06]",
              i === 1 && "border-[#C9A84C]/40 text-[#E8C97A]/80 bg-[#C9A84C]/[0.04]",
              i === 2 && "border-[#C9A84C]/20 text-[#C9A84C]/60 bg-[#C9A84C]/[0.02]"
            )}
          >
            <span className="text-[10px] text-white/30 font-mono">{String(i + 1).padStart(2, "0")}</span>
            <span className="tracking-wide">{word}</span>
            <button
              onClick={() => removeWord(word)}
              className="text-white/30 hover:text-white/70 transition-colors"
            >
              <X size={12} />
            </button>
          </span>
        ))}

        {value.length === 0 && (
          <p className="text-sm text-white/20 italic self-center">
            Choose {maxWords} words that define your aesthetic...
          </p>
        )}
      </div>

      {/* Input */}
      {canAdd && (
        <div className="relative">
          <div className="flex items-center gap-3 border border-white/10 bg-white/[0.02] focus-within:border-[#C9A84C]/30 transition-colors">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={handleKeyDown}
              placeholder={`Add vibe word ${value.length + 1} of ${maxWords}...`}
              className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none"
            />
            {inputValue && (
              <button
                onClick={() => addWord(inputValue)}
                className="mr-3 p-1 text-[#C9A84C] hover:text-[#E8C97A] transition-colors"
              >
                <Plus size={16} />
              </button>
            )}
          </div>

          {/* Suggestions dropdown */}
          {showSuggestions && filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-10 bg-[#111111] border border-white/10 border-t-0 max-h-48 overflow-y-auto">
              {filtered.slice(0, 8).map((suggestion) => (
                <button
                  key={suggestion}
                  onMouseDown={() => addWord(suggestion)}
                  className="w-full text-left px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex gap-1">
          {Array.from({ length: maxWords }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-[2px] w-8 transition-colors duration-300",
                i < value.length ? "bg-[#C9A84C]" : "bg-white/10"
              )}
            />
          ))}
        </div>
        <span className="text-[10px] tracking-widest uppercase text-white/30">
          {value.length}/{maxWords} defined
        </span>
      </div>

      {/* Quick suggestions */}
      {canAdd && (
        <div>
          <p className="text-[10px] tracking-widest uppercase text-white/20 mb-2">
            Popular choices
          </p>
          <div className="flex flex-wrap gap-2">
            {VIBE_WORD_SUGGESTIONS.filter((s) => !value.includes(s))
              .slice(0, 10)
              .map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => addWord(suggestion)}
                  className="px-3 py-1.5 text-xs border border-white/[0.06] text-white/40 hover:border-[#C9A84C]/40 hover:text-[#C9A84C]/70 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
