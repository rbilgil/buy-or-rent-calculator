"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface MortgageRentChartProps {
  mortgageRentData: Array<{
    year: number
    monthlyPayment: number
    monthlyRent: number
  }>
}

export default function MortgageRentChart({ mortgageRentData }: MortgageRentChartProps) {
  if (!mortgageRentData || mortgageRentData.length === 0) {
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
      <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-t-lg py-2 px-3">
        <CardTitle className="text-sm">Monthly Mortgage vs Rent</CardTitle>
        <CardDescription className="text-indigo-100 text-xs">
          Compare when your rent exceeds your monthly mortgage payment
        </CardDescription>
      </CardHeader>
      <CardContent className="p-2">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={mortgageRentData} margin={{ top: 5, right: 40, left: 50, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="year"
              label={{ value: "Year", position: "insideBottomRight", offset: -8 }}
              height={30}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              label={{ value: "Monthly Amount ($)", angle: -90, position: "insideLeft", offset: 5 }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
              width={50}
              tick={{ fontSize: 11 }}
            />
            <Tooltip formatter={(value: any) => formatCurrency(value)} />
            <Legend wrapperStyle={{ paddingTop: "4px", overflow: "hidden", fontSize: "11px" }} height={35} />
            <Line
              type="monotone"
              dataKey="monthlyPayment"
              stroke="#3b82f6"
              name="Monthly Mortgage Payment"
              strokeWidth={3}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="monthlyRent"
              stroke="#ef4444"
              name="Monthly Rent"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
