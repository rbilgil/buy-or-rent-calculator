"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface ChartDataPoint {
  year: number
  rentMin: number
  rentMid: number
  rentMax: number
  buyMin: number
  buyMid: number
  buyMax: number
  housePrice: number
  monthlyRent: number
}

interface CalculationChartProps {
  chartData: ChartDataPoint[]
}

export default function CalculationChart({ chartData }: CalculationChartProps) {
  if (!chartData || chartData.length === 0) {
    return null
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-t-lg py-2 px-3">
        <CardTitle className="text-sm">Investment Growth & Housing Costs Over Time</CardTitle>
        <CardDescription className="text-purple-100 text-xs">
          Left axis: Total assets with range (min/mid/max) | Right axis: House price & Monthly rent
        </CardDescription>
      </CardHeader>
      <CardContent className="p-2">
        <ResponsiveContainer width="100%" height={250}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 60, left: 50, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="year"
              label={{ value: "Year", position: "insideBottomRight", offset: -8 }}
              height={30}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              yAxisId="left"
              label={{ value: "Total Assets ($)", angle: -90, position: "insideLeft", offset: 5 }}
              tickFormatter={(value) => `$${(value / 1000000).toFixed(0)}M`}
              width={50}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              label={{ value: "House / Rent ($)", angle: 90, position: "insideRight", offset: 5 }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
              width={50}
              tick={{ fontSize: 11 }}
            />

            <Tooltip
              formatter={(value: any) => formatCurrency(value)}
              labelStyle={{ color: "#000" }}
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #ccc" }}
            />

            <Legend wrapperStyle={{ paddingTop: "4px", overflow: "hidden", fontSize: "11px" }} height={35} />

            <Area
              yAxisId="left"
              type="monotone"
              dataKey="rentMax"
              fill="#93c5fd"
              stroke="none"
              isAnimationActive={false}
              name="Rent Scenario (Max)"
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="rentMin"
              fill="white"
              stroke="none"
              isAnimationActive={false}
              name="Rent Scenario (Min)"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="rentMid"
              stroke="#3b82f6"
              name="Rent Scenario (Mid)"
              strokeWidth={3}
              dot={false}
            />

            <Area
              yAxisId="left"
              type="monotone"
              dataKey="buyMax"
              fill="#fca5a5"
              stroke="none"
              isAnimationActive={false}
              name="Buy Scenario (Max)"
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="buyMin"
              fill="white"
              stroke="none"
              isAnimationActive={false}
              name="Buy Scenario (Min)"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="buyMid"
              stroke="#ef4444"
              name="Buy Scenario (Mid)"
              strokeWidth={3}
              dot={false}
            />

            {/* Right axis lines */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="housePrice"
              stroke="#8b5cf6"
              name="House Price"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="monthlyRent"
              stroke="#f59e0b"
              name="Monthly Rent"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
