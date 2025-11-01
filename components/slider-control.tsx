"use client"

import { useState } from "react"
import { Label } from "@/components/ui/label"

interface SliderControlProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  unit?: string
  variant?: "blue" | "gray"
}

export default function SliderControl({ label, value, onChange, min, max, step = 1, unit = "", variant = "blue" }: SliderControlProps) {
  const [isFocused, setIsFocused] = useState(false)

  const formatValue = () => {
    if (unit === "$") {
      return `$${Math.round(value).toLocaleString()}`
    }
    return `${value.toFixed(step < 1 ? 2 : 0)}${unit}`
  }

  const progressColor = variant === "gray" ? "#94a3b8" : "#60a5fa"
  const accentClass = variant === "gray" ? "accent-slate-600" : "accent-blue-600"
  const valueFocusClass = variant === "gray" ? "text-slate-700" : "text-blue-600"

  return (
    <div className="space-y-0.5">
      <div className="flex justify-between items-center">
        <Label className="text-xs font-medium text-slate-700">{label}</Label>
        <span className={`text-xs font-semibold transition-colors ${isFocused ? valueFocusClass : "text-slate-600"}`}>
          {formatValue()}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number.parseFloat(e.target.value))}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer ${accentClass} align-middle`}
        style={{
          background: `linear-gradient(to right, ${progressColor} 0%, ${progressColor} ${((value - min) / (max - min)) * 100}%, #e2e8f0 ${((value - min) / (max - min)) * 100}%, #e2e8f0 100%)`,
        }}
      />
    </div>
  )
}
