"use client";

import { useMemo, useState } from "react";
import CalculationChart from "@/components/calculation-chart";
import MortgageRentChart from "@/components/mortgage-rent-chart";

// ResultsDisplay kept for reference elsewhere (currently unused)
import SliderControl from "@/components/slider-control";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateScenarioComparison } from "@/lib/finance";

export default function Home() {
	const [timeframe, setTimeframe] = useState(30);
	const [sp500Rate, setSp500Rate] = useState(10);
	const [housePriceRate, setHousePriceRate] = useState(5);
	const [rentIncreaseRate, setRentIncreaseRate] = useState(3.25);
	const [mortgageRate, setMortgageRate] = useState(6.5);

	const [housePrice, setHousePrice] = useState(500000);
	const [downpaymentPercent, setDownpaymentPercent] = useState(20);
	const [annualRepairs, setAnnualRepairs] = useState(3000);
	const [initialMonthlyRent, setInitialMonthlyRent] = useState(2000);

	const results = useMemo(() => {
		// Scenarios collapse to a single chosen value (keeps charts consistent)
		const scenarios = [
			{
				name: "Min",
				sp500: sp500Rate,
				housePrice: housePriceRate,
				rent: rentIncreaseRate,
				mortgage: mortgageRate,
			},
			{
				name: "Mid",
				sp500: sp500Rate,
				housePrice: housePriceRate,
				rent: rentIncreaseRate,
				mortgage: mortgageRate,
			},
			{
				name: "Max",
				sp500: sp500Rate,
				housePrice: housePriceRate,
				rent: rentIncreaseRate,
				mortgage: mortgageRate,
			},
		];

		// Use extracted finance functions to calculate each scenario
		const scenarioResults = scenarios.map((s) =>
			calculateScenarioComparison(
				s.sp500,
				s.housePrice,
				s.rent,
				s.mortgage,
				housePrice,
				downpaymentPercent,
				0,
				annualRepairs,
				100,
				timeframe,
				undefined,
				initialMonthlyRent,
			),
		);

		// Merge chart data from all scenarios for visualization
		const mergedChartData = scenarioResults[1].chartData.map(
			(midPoint, idx) => ({
				year: midPoint.year,
				rentMin: scenarioResults[0].chartData[idx].rentScenario || 0,
				rentMid: midPoint.rentScenario || 0,
				rentMax: scenarioResults[2].chartData[idx].rentScenario || 0,
				buyMin: scenarioResults[0].chartData[idx].buyScenario || 0,
				buyMid: midPoint.buyScenario || 0,
				buyMax: scenarioResults[2].chartData[idx].buyScenario || 0,
				housePrice: midPoint.housePrice || 0,
				monthlyRent: midPoint.monthlyRent || 0,
			}),
		);

		const midResult = scenarioResults[1];
		return {
			monthlyPayment: midResult.monthlyPayment,
			totalAssetsRent: midResult.totalAssetsRent,
			totalAssetsBuy: midResult.totalAssetsBuy,
			difference: midResult.totalAssetsBuy - midResult.totalAssetsRent,
			betterOption: (midResult.totalAssetsBuy > midResult.totalAssetsRent
				? "buy"
				: "rent") as "buy" | "rent",
			chartData: mergedChartData,
			mortgageRentData: midResult.mortgageRentData,
			scenarioResults,
			buySummary: midResult.buySummary,
			rentSummary: midResult.rentSummary,
		};
	}, [
		timeframe,
		sp500Rate,
		housePriceRate,
		rentIncreaseRate,
		mortgageRate,
		initialMonthlyRent,
		housePrice,
		downpaymentPercent,
		annualRepairs,
	]);

	return (
		<main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-2 md:p-3">
			<div className="max-w-7xl mx-auto">
				<div className="mb-1">
					<h1 className="text-2xl font-bold text-slate-900 text-center mt-2">
						Should You Buy or Rent?
					</h1>
				</div>

				{/* Assumptions card */}
				<Card className="mb-2">
					<CardHeader>
						<CardTitle className=" text-slate-700">Assumptions</CardTitle>
					</CardHeader>
					<CardContent className="text-sm text-slate-600 space-y-1">
						<p>
							<strong className="font-medium text-slate-800">
								Rent scenario:
							</strong>{" "}
							The down payment is invested in the S&P 500 on day 0. Each month,
							any difference between the rent and the mortgage is invested in
							the S&P 500 if the mortgage is higher than the rent. Each year,
							the amount you would have spent on house costs is added to the
							investment.
						</p>
						<p>
							<strong className="font-medium text-slate-800">
								Buy scenario:
							</strong>{" "}
							The down payment goes into home equity. Each month, any difference
							between mortgage and rent is invested in the S&P 500 if the rent
							is higher than the mortgage. Annual house costs are subtracted
							from the investment each year.
						</p>
					</CardContent>
				</Card>

				{/* Controls at the top */}
				<div className="grid lg:grid-cols-2 gap-2 mb-2 mt-6">
					<Card>
						<CardHeader>
							<CardTitle className="text-slate-700 text-sm">
								Market Conditions
							</CardTitle>
						</CardHeader>
						<CardContent>
							<SliderControl
								label="S&P 500 Return"
								value={sp500Rate}
								onChange={setSp500Rate}
								min={0}
								max={20}
								step={0.5}
								unit="%"
								variant="gray"
							/>
							<SliderControl
								label="House Appreciation / Year"
								value={housePriceRate}
								onChange={setHousePriceRate}
								min={0}
								max={10}
								step={0.5}
								unit="%"
								variant="gray"
							/>
							<SliderControl
								label="Rent Increase / Year"
								value={rentIncreaseRate}
								onChange={setRentIncreaseRate}
								min={0}
								max={5}
								step={0.25}
								unit="%"
								variant="gray"
							/>
							<SliderControl
								label="Mortgage Interest Rate"
								value={mortgageRate}
								onChange={setMortgageRate}
								min={2}
								max={10}
								step={0.25}
								unit="%"
								variant="gray"
							/>
						</CardContent>
					</Card>

					<Card className="shadow-sm border rounded-lg h-fit sticky top-2">
						<CardHeader>
							<CardTitle className="text-sm text-slate-700">
								Your Situation
							</CardTitle>
						</CardHeader>
						<CardContent className="pt-1.5 px-2 space-y-1">
							<SliderControl
								label="Timeframe"
								value={timeframe}
								onChange={setTimeframe}
								min={5}
								max={50}
								unit=" years"
							/>
							<SliderControl
								label="Initial Rent"
								value={initialMonthlyRent}
								onChange={setInitialMonthlyRent}
								min={500}
								max={10000}
								step={50}
								unit="$"
							/>

							<SliderControl
								label="House Price"
								value={housePrice}
								onChange={setHousePrice}
								min={250000}
								max={2000000}
								step={25000}
								unit="$"
							/>
							<SliderControl
								label="Down Payment"
								value={downpaymentPercent}
								onChange={setDownpaymentPercent}
								min={5}
								max={50}
								step={1}
								unit="%"
							/>
							<SliderControl
								label="Annual House Costs"
								value={annualRepairs}
								onChange={setAnnualRepairs}
								min={0}
								max={100000}
								step={1000}
								unit="$"
							/>
						</CardContent>
					</Card>
				</div>

				{/* Key results + summaries: Net worth + two summaries */}
				<div className="grid lg:grid-cols-3 gap-1 mb-2">
					<Card className="shadow-sm border rounded-lg">
						<CardHeader>
							<CardTitle className="font-medium text-slate-700">
								Net Worth After {timeframe} Years
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-2 gap-2">
								<div>
									<div className=" text-slate-600">Rent</div>
									<div
										className={`text-3xl font-semibold ${results.totalAssetsRent >= results.totalAssetsBuy ? "text-emerald-700" : "text-amber-700"}`}
									>
										${results.totalAssetsRent.toLocaleString()}
									</div>
								</div>
								<div>
									<div className=" text-slate-600">Buy</div>
									<div
										className={`text-3xl font-semibold ${results.totalAssetsBuy > results.totalAssetsRent ? "text-emerald-700" : "text-amber-700"}`}
									>
										${results.totalAssetsBuy.toLocaleString()}
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
					<Card className="shadow-sm border rounded-lg">
						<CardHeader>
							<CardTitle className="text-sm text-slate-800">
								Rent Summary
							</CardTitle>
						</CardHeader>
						<CardContent className="text-sm space-y-1">
							<div className="flex justify-between">
								<span className="text-slate-600">
									Starting Wealth (Downpayment)
								</span>
								<span className="font-semibold">
									${results.rentSummary.startingWealth.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">
									Monthly Rent (Start → End)
								</span>
								<span className="font-semibold">
									${results.rentSummary.initialMonthlyRent.toLocaleString()} → $
									{results.rentSummary.finalMonthlyRent.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">Total Rent Paid</span>
								<span className="font-semibold">
									${results.rentSummary.totalRentPaid.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">
									Additional Invested (House costs)
								</span>
								<span className="font-semibold">
									${results.rentSummary.totalRepairsAdded.toLocaleString()}
								</span>
							</div>
							<div className="h-px bg-slate-200" />
							<div className="flex justify-between">
								<span className="text-slate-600">S&P 500 Pot</span>
								<span className="font-semibold">
									${results.rentSummary.finalInvestmentBalance.toLocaleString()}
								</span>
							</div>
						</CardContent>
					</Card>
					<Card className="shadow-sm border rounded-lg">
						<CardHeader>
							<CardTitle className="text-sm text-slate-800">
								Buy Summary
							</CardTitle>
						</CardHeader>
						<CardContent className="text-sm space-y-1">
							<div className="flex justify-between">
								<span className="text-slate-600">
									Starting Wealth (Downpayment)
								</span>
								<span className="font-semibold">
									${results.buySummary.startingWealth.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">Monthly Mortgage</span>
								<span className="font-semibold">
									${results.buySummary.monthlyMortgage.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">Mortgage + Interest Paid</span>
								<span className="font-semibold">
									${results.buySummary.totalMortgagePaid.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">Additional Costs</span>
								<span className="font-semibold">
									${results.buySummary.totalRepairsPaid.toLocaleString()}
								</span>
							</div>
							<div className="h-px bg-slate-200" />
							<div className="flex justify-between">
								<span className="text-slate-600">Final House Value</span>
								<span className="font-semibold">
									${results.buySummary.finalHouseValue.toLocaleString()}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-slate-600">
									S&P 500 Pot (Invested Rent Savings)
								</span>
								<span className="font-semibold">
									${results.buySummary.finalInvestmentBalance.toLocaleString()}
								</span>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Investment chart full width */}
				<div className="grid grid-cols-1 gap-1 mb-2">
					<CalculationChart chartData={results.chartData} />
				</div>

				{/* Mortgage vs Rent chart full width */}
				<div className="grid grid-cols-1 gap-1">
					<MortgageRentChart mortgageRentData={results.mortgageRentData} />
				</div>
			</div>
		</main>
	);
}
