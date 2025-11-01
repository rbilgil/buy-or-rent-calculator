"use client"
import { Label } from "@/components/ui/label"

interface RangeSliderControlProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  unit?: string
  spread?: number
}

export default function RangeSliderControl({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "",
  spread = 2,
}: RangeSliderControlProps) {
  const formatValue = (val: number) => {
    if (unit === "$") {
      return `$${Math.round(val).toLocaleString()}`
    }
    return `${val.toFixed(step < 1 ? 2 : 0)}${unit}`
  }

  const valueMin = value - spread / 2
  const valueMax = value + spread / 2

  return (
    <div className="space-y-0.5">
      <div className="flex justify-between items-center">
        <Label className="text-xs font-medium text-slate-700">{label}</Label>
        <span className="text-xs font-semibold text-slate-600">
          {formatValue(valueMin)} - {formatValue(valueMax)}
        </span>
      </div>

      <div className="relative h-6 flex items-center">
        <div className="absolute inset-0 flex items-center pointer-events-none">
          <div className="w-full h-1 bg-slate-200 rounded"></div>
        </div>

        {/* Track progress bar */}
        <div
          className="absolute h-1 bg-emerald-500 rounded pointer-events-none"
          style={{
            left: `${((valueMin - min) / (max - min)) * 100}%`,
            right: `${100 - ((valueMax - min) / (max - min)) * 100}%`,
          }}
        ></div>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full appearance-none bg-transparent pointer-events-auto cursor-pointer relative z-5"
          style={{
            WebkitAppearance: "none",
          }}
        />
      </div>

      <style jsx>{`
        input[type="range"] {
          height: 6px;
          margin: 0;
          padding: 0;
        }

        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #059669;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          position: relative;
          top: -7px;
        }

        input[type="range"]::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #059669;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          margin-top: -7px;
        }

        input[type="range"]::-webkit-slider-runnable-track {
          appearance: none;
          background: transparent;
          height: 4px;
        }

        input[type="range"]::-moz-range-track {
          background: transparent;
          height: 4px;
          border: none;
        }
      `}</style>
    </div>
  )
}
