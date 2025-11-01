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
      <Card className="shadow-sm border rounded-lg">
        <CardHeader className="py-1.5 px-2">
          <CardTitle className="text-xs font-medium text-slate-800">
            {isRentBetter ? "Rent & Invest" : "Buy a House"}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 py-1">
          <div className="text-lg font-semibold text-slate-900">
            {results.betterOption === "buy"
              ? results.totalAssetsBuy.toLocaleString("en-US", { style: "currency", currency: "USD" })
              : results.totalAssetsRent.toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5">
            +{Math.abs(results.difference).toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </p>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <Card className="shadow-sm border rounded-lg">
        <CardHeader className="py-1.5 px-2">
          <CardTitle className="text-xs font-medium text-slate-800">Key Metrics</CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-2 pt-1">
          <div className="grid grid-cols-2 gap-y-1 gap-x-2">
            <div className="text-[11px] text-slate-600">Monthly Mortgage</div>
            <div className="text-[11px] font-semibold text-right text-slate-900">${results.monthlyPayment.toLocaleString()}</div>

            <div className="text-[11px] text-slate-600">Rent Total</div>
            <div className="text-[11px] font-semibold text-right text-slate-900">
              {results.totalAssetsRent.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact" })}
            </div>

            <div className="text-[11px] text-slate-600">Buy Total</div>
            <div className="text-[11px] font-semibold text-right text-slate-900">
              {results.totalAssetsBuy.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact" })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
