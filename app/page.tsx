"use client";

import { useMemo, useState } from "react";
import CalculationChart from "@/components/calculation-chart";
import MortgageRentChart from "@/components/mortgage-rent-chart";
import RangeSliderControl from "@/components/range-slider-control";
import ResultsDisplay from "@/components/results-display";
import SliderControl from "@/components/slider-control";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { calculateScenarioComparison } from "@/lib/finance";

export default function Home() {
	const [timeframe, setTimeframe] = useState(30);
	const [sp500RateMin, setSp500RateMin] = useState(8);
	const [sp500RateMax, setSp500RateMax] = useState(12);
	const [housePriceRateMin, setHousePriceRateMin] = useState(2);
	const [housePriceRateMax, setHousePriceRateMax] = useState(4);
	const [rentIncreaseRateMin, setRentIncreaseRateMin] = useState(2);
	const [rentIncreaseRateMax, setRentIncreaseRateMax] = useState(3);
	const [mortgageRateMin, setMortgageRateMin] = useState(6);
	const [mortgageRateMax, setMortgageRateMax] = useState(7);

	const [rentPercentOfMortgage, setRentPercentOfMortgage] = useState(80);
	const [housePrice, setHousePrice] = useState(500000);
	const [downpaymentPercent, setDownpaymentPercent] = useState(20);
	const [monthlyInvestment, setMonthlyInvestment] = useState(1000);
	const [annualRepairs, setAnnualRepairs] = useState(3000);

	const results = useMemo(() => {
		// Calculate for min, mid, and max scenarios
		const scenarios = [
			{
				name: "Min",
				sp500: sp500RateMin,
				housePrice: housePriceRateMin,
				rent: rentIncreaseRateMin,
				mortgage: mortgageRateMin,
			},
			{
				name: "Mid",
				sp500: (sp500RateMin + sp500RateMax) / 2,
				housePrice: (housePriceRateMin + housePriceRateMax) / 2,
				rent: (rentIncreaseRateMin + rentIncreaseRateMax) / 2,
				mortgage: (mortgageRateMin + mortgageRateMax) / 2,
			},
			{
				name: "Max",
				sp500: sp500RateMax,
				housePrice: housePriceRateMax,
				rent: rentIncreaseRateMax,
				mortgage: mortgageRateMax,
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
				monthlyInvestment,
				annualRepairs,
				rentPercentOfMortgage,
				timeframe,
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
		};
	}, [
		timeframe,
		sp500RateMin,
		sp500RateMax,
		housePriceRateMin,
		housePriceRateMax,
		rentIncreaseRateMin,
		rentIncreaseRateMax,
		mortgageRateMin,
		mortgageRateMax,
		rentPercentOfMortgage,
		housePrice,
		downpaymentPercent,
		monthlyInvestment,
		annualRepairs,
	]);

	return (
		<main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-2 md:p-3">
			<div className="max-w-7xl mx-auto">
				<div className="mb-1">
					<h1 className="text-xl font-bold text-slate-900">
						Investment Calculator
					</h1>
					<p className="text-xs text-slate-600">
						Compare renting vs buying over time
					</p>
				</div>

				<div className="grid lg:grid-cols-2 gap-1 mb-2">
					<CalculationChart chartData={results.chartData} />
					<MortgageRentChart mortgageRentData={results.mortgageRentData} />
				</div>

				<div className="grid lg:grid-cols-3 gap-1">
					{/* Market Variables */}
					<Card className="shadow-lg border-0 h-fit sticky top-2">
						<CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-t-lg py-1.5 px-2">
							<CardTitle className="text-xs">Market Variables</CardTitle>
							<CardDescription className="text-emerald-100 text-xs">
								Ranges
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-1.5 px-2 space-y-1">
							<RangeSliderControl
								label="S&P 500 Return"
								value={(sp500RateMin + sp500RateMax) / 2}
								onChange={(val) => {
									const spread = sp500RateMax - sp500RateMin;
									setSp500RateMin(val - spread / 2);
									setSp500RateMax(val + spread / 2);
								}}
								min={0}
								max={20}
								step={0.5}
								unit="%"
								spread={sp500RateMax - sp500RateMin}
							/>
							<RangeSliderControl
								label="House Appreciation"
								value={(housePriceRateMin + housePriceRateMax) / 2}
								onChange={(val) => {
									const spread = housePriceRateMax - housePriceRateMin;
									setHousePriceRateMin(val - spread / 2);
									setHousePriceRateMax(val + spread / 2);
								}}
								min={0}
								max={10}
								step={0.5}
								unit="%"
								spread={housePriceRateMax - housePriceRateMin}
							/>
							<RangeSliderControl
								label="Rent Increase"
								value={(rentIncreaseRateMin + rentIncreaseRateMax) / 2}
								onChange={(val) => {
									const spread = rentIncreaseRateMax - rentIncreaseRateMin;
									setRentIncreaseRateMin(val - spread / 2);
									setRentIncreaseRateMax(val + spread / 2);
								}}
								min={0}
								max={5}
								step={0.25}
								unit="%"
								spread={rentIncreaseRateMax - rentIncreaseRateMin}
							/>
							<RangeSliderControl
								label="Mortgage Rate"
								value={(mortgageRateMin + mortgageRateMax) / 2}
								onChange={(val) => {
									const spread = mortgageRateMax - mortgageRateMin;
									setMortgageRateMin(val - spread / 2);
									setMortgageRateMax(val + spread / 2);
								}}
								min={2}
								max={10}
								step={0.25}
								unit="%"
								spread={mortgageRateMax - mortgageRateMin}
							/>
						</CardContent>
					</Card>

					{/* Your Scenario */}
					<Card className="shadow-lg border-0 h-fit sticky top-2">
						<CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg py-1.5 px-2">
							<CardTitle className="text-xs">Your Scenario</CardTitle>
							<CardDescription className="text-blue-100 text-xs">
								Your assumptions
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-1.5 px-2 space-y-1">
							<SliderControl
								label="Timeframe"
								value={timeframe}
								onChange={setTimeframe}
								min={5}
								max={50}
								unit="years"
							/>
							<SliderControl
								label="Initial Rent (% of Mortgage)"
								value={rentPercentOfMortgage}
								onChange={setRentPercentOfMortgage}
								min={10}
								max={150}
								step={5}
								unit="%"
							/>
							<SliderControl
								label="House Price"
								value={housePrice}
								onChange={setHousePrice}
								min={100000}
								max={1000000}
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
								label="Monthly Investment"
								value={monthlyInvestment}
								onChange={setMonthlyInvestment}
								min={0}
								max={5000}
								step={100}
								unit="$"
							/>
							<SliderControl
								label="Annual Repairs"
								value={annualRepairs}
								onChange={setAnnualRepairs}
								min={0}
								max={10000}
								step={500}
								unit="$"
							/>
						</CardContent>
					</Card>

					{/* Results */}
					<div className="lg:col-span-1">
						<ResultsDisplay results={results} />
					</div>
				</div>
			</div>
		</main>
	);
}
