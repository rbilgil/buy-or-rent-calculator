import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ResultsProps {
  results: {
    monthlyPayment: number
    totalAssetsRent: number
    totalAssetsBuy: number
    difference: number
    betterOption: "buy" | "rent"
  } | null
}

export default function ResultsDisplay({ results }: ResultsProps) {
  if (!results) {
    return (
      <Card className="shadow-lg border-0 h-full bg-slate-50">
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-12">
          <p className="text-slate-500">Results will calculate automatically</p>
        </CardContent>
      </Card>
    )
  }

  const isRentBetter = results.betterOption === "rent"

  return (
    <div className="space-y-1">
      {/* Primary Result - Top Card */}
      <Card
        className={`shadow-lg border-0 ${
          isRentBetter
            ? "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200"
            : "bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200"
        }`}
      >
        <CardHeader className="py-2 px-3">
          <CardTitle className={`text-sm ${isRentBetter ? "text-emerald-900" : "text-amber-900"}`}>
            {isRentBetter ? "Rent & Invest" : "Buy a House"}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 py-1">
          <div className="text-xl font-bold">
            {results.betterOption === "buy"
              ? results.totalAssetsBuy.toLocaleString("en-US", { style: "currency", currency: "USD" })
              : results.totalAssetsRent.toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            +{Math.abs(results.difference).toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </p>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <Card className="shadow-lg border-0">
        <CardHeader className="py-2 px-3">
          <CardTitle className="text-sm">Key Metrics</CardTitle>
        </CardHeader>
        <CardContent className="px-3 py-1 space-y-1">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-600">Monthly Mortgage</span>
            <span className="text-xs font-semibold text-slate-900">${results.monthlyPayment.toLocaleString()}</span>
          </div>
          <div className="h-px bg-slate-200" />
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-600">Rent Total</span>
            <span className="text-xs font-semibold text-slate-900">
              {results.totalAssetsRent.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                notation: "compact",
              })}
            </span>
          </div>
          <div className="h-px bg-slate-200" />
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-600">Buy Total</span>
            <span className="text-xs font-semibold text-slate-900">
              {results.totalAssetsBuy.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                notation: "compact",
              })}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
