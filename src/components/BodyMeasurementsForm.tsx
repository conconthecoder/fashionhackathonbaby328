"use client";

import { useState } from "react";
import Input from "@/components/ui/Input";
import { cn, HAIR_COLORS, EYE_COLORS } from "@/lib/utils";
import type { Measurements } from "@/types";

interface BodyMeasurementsFormProps {
  value: Partial<Measurements>;
  onChange: (measurements: Partial<Measurements>) => void;
}

const SUIT_SIZES_US = [
  "36S", "36R", "36L", "38S", "38R", "38L",
  "40S", "40R", "40L", "42S", "42R", "42L",
  "44S", "44R", "44L", "46R", "46L", "48R",
];
const SUIT_SIZES_EU = [
  "46", "48", "50", "52", "54", "56", "58"
];

export default function BodyMeasurementsForm({
  value,
  onChange,
}: BodyMeasurementsFormProps) {
  const [unit, setUnit] = useState<"imperial" | "metric">("imperial");

  const update = (field: keyof Measurements, val: string | number) => {
    onChange({ ...value, [field]: val });
  };

  return (
    <div className="space-y-8">
      {/* Unit toggle */}
      <div className="flex items-center gap-1 self-start">
        <span className="text-[10px] tracking-widest uppercase text-white/30 mr-2">Units</span>
        {(["imperial", "metric"] as const).map((u) => (
          <button
            key={u}
            onClick={() => setUnit(u)}
            className={cn(
              "px-3 py-1 text-xs tracking-widest uppercase transition-colors",
              unit === u
                ? "bg-[#C9A84C]/10 border border-[#C9A84C]/40 text-[#C9A84C]"
                : "border border-white/10 text-white/30 hover:text-white/50"
            )}
          >
            {u === "imperial" ? "in / lbs" : "cm / kg"}
          </button>
        ))}
      </div>

      {/* Physical measurements */}
      <div>
        <p className="label-sm mb-4">Physical</p>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Height"
            type="number"
            placeholder={unit === "imperial" ? "73" : "185"}
            unit={unit === "imperial" ? "in" : "cm"}
            hint={unit === "imperial" ? "e.g. 73 for 6'1\"" : "e.g. 185 cm"}
            value={value.height || ""}
            onChange={(e) => update("height", parseFloat(e.target.value))}
          />
          <Input
            label="Waist"
            type="number"
            placeholder={unit === "imperial" ? "30" : "76"}
            unit={unit === "imperial" ? "in" : "cm"}
            value={value.waist || ""}
            onChange={(e) => update("waist", parseFloat(e.target.value))}
          />
          <Input
            label="Inseam"
            type="number"
            placeholder={unit === "imperial" ? "33" : "84"}
            unit={unit === "imperial" ? "in" : "cm"}
            hint="Floor to crotch seam"
            value={value.inseam || ""}
            onChange={(e) => update("inseam", parseFloat(e.target.value))}
          />
          <Input
            label="Collar"
            type="number"
            placeholder="15.5"
            unit={unit === "imperial" ? "in" : "cm"}
            hint="Neck circumference"
            value={value.collar || ""}
            onChange={(e) => update("collar", parseFloat(e.target.value))}
          />
          <Input
            label="Shoe Size (US)"
            type="number"
            placeholder="10"
            hint="US men's sizing"
            value={value.shoeUS || ""}
            onChange={(e) => update("shoeUS", parseFloat(e.target.value))}
          />
          <Input
            label="Chest"
            type="number"
            placeholder={unit === "imperial" ? "38" : "97"}
            unit={unit === "imperial" ? "in" : "cm"}
            hint="Optional"
            value={value.chest || ""}
            onChange={(e) => update("chest", parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* Suit size */}
      <div>
        <p className="label-sm mb-4">Suit Size</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium tracking-widest uppercase text-white/50">
              US Size
            </label>
            <select
              value={value.suitUS || ""}
              onChange={(e) => update("suitUS", e.target.value)}
              className="bg-white/[0.03] border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors appearance-none"
            >
              <option value="" className="bg-black">Select size</option>
              {SUIT_SIZES_US.map((s) => (
                <option key={s} value={s} className="bg-black">{s}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium tracking-widest uppercase text-white/50">
              EU Size
            </label>
            <select
              value={value.suitEU || ""}
              onChange={(e) => update("suitEU", e.target.value)}
              className="bg-white/[0.03] border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors appearance-none"
            >
              <option value="" className="bg-black">Select size</option>
              {SUIT_SIZES_EU.map((s) => (
                <option key={s} value={s} className="bg-black">{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Natural features */}
      <div>
        <p className="label-sm mb-4">Natural Features</p>
        <p className="text-xs text-white/30 mb-4">
          Used for color theory — what palette complements your natural coloring
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium tracking-widest uppercase text-white/50">
              Hair Color
            </label>
            <select
              value={value.hairColor || ""}
              onChange={(e) => update("hairColor", e.target.value)}
              className="bg-white/[0.03] border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors appearance-none"
            >
              <option value="" className="bg-black">Select color</option>
              {HAIR_COLORS.map((c) => (
                <option key={c} value={c} className="bg-black">{c}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium tracking-widest uppercase text-white/50">
              Eye Color
            </label>
            <select
              value={value.eyeColor || ""}
              onChange={(e) => update("eyeColor", e.target.value)}
              className="bg-white/[0.03] border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]/50 transition-colors appearance-none"
            >
              <option value="" className="bg-black">Select color</option>
              {EYE_COLORS.map((c) => (
                <option key={c} value={c} className="bg-black">{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Comp card preview */}
      {value.height && value.waist && (
        <div className="border border-[#C9A84C]/20 p-4 bg-[#C9A84C]/[0.02]">
          <p className="label-sm mb-3">Your Comp Card Preview</p>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "HT", value: value.height ? `${Math.floor(value.height / 12)}'${value.height % 12}"` : "—" },
              { label: "WT", value: value.waist ? `${value.waist}"` : "—" },
              { label: "SUIT", value: value.suitUS || "—" },
              { label: "INSEAM", value: value.inseam ? `${value.inseam}"` : "—" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-[10px] tracking-widest text-white/30 mb-1">{stat.label}</p>
                <p className="text-sm font-mono text-[#C9A84C]">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
