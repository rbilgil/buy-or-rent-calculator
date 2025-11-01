"use client";

import {
	Area,
	CartesianGrid,
	ComposedChart,
	Legend,
	Line,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

interface ChartDataPoint {
	year: number;
	rentMin: number;
	rentMid: number;
	rentMax: number;
	buyMin: number;
	buyMid: number;
	buyMax: number;
	housePrice: number;
	monthlyRent: number;
}

interface CalculationChartProps {
	chartData: ChartDataPoint[];
}

export default function CalculationChart({ chartData }: CalculationChartProps) {
	if (!chartData || chartData.length === 0) {
		return null;
	}

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			maximumFractionDigits: 0,
		}).format(value);
	};

	return (
		<Card className="shadow-sm border rounded-lg">
			<CardHeader className="py-1.5 px-2">
				<CardTitle className="text-xs font-medium text-slate-800">
					Investment Growth Over Time
				</CardTitle>
				<CardDescription className="text-[10px] text-slate-500">
					Total assets (min/mid/max)
				</CardDescription>
			</CardHeader>
			<CardContent className="p-2 pt-1">
				<ResponsiveContainer width="100%" height={220}>
					<ComposedChart
						data={chartData}
						margin={{ top: 8, right: 16, left: 36, bottom: 8 }}
					>
						<CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
						<XAxis
							dataKey="year"
							height={22}
							tick={{ fontSize: 10, fill: "#475569" }}
							tickMargin={6}
						/>

						<YAxis
							tickFormatter={(value) => `$${(value / 1000000).toFixed(0)}M`}
							width={42}
							tick={{ fontSize: 10, fill: "#475569" }}
							tickMargin={4}
						/>

						<Tooltip
							formatter={(value: any) => formatCurrency(value)}
							labelStyle={{ color: "#0f172a" }}
							contentStyle={{
								backgroundColor: "#ffffff",
								border: "1px solid #e5e7eb",
							}}
						/>

						<Legend
							verticalAlign="top"
							align="left"
							height={20}
							wrapperStyle={{ fontSize: 10, paddingTop: 0 }}
						/>

						<Line
							type="monotone"
							dataKey="rentMid"
							stroke="#2563eb"
							name="Rent Scenario"
							strokeWidth={2}
							dot={false}
						/>

						<Line
							type="monotone"
							dataKey="buyMid"
							stroke="#dc2626"
							name="Buy Scenario"
							strokeWidth={2}
							dot={false}
						/>
					</ComposedChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
