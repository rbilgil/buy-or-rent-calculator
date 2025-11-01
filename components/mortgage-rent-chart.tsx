"use client";

import {
	CartesianGrid,
	Legend,
	Line,
	LineChart,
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

interface MortgageRentChartProps {
	mortgageRentData: Array<{
		year: number;
		monthlyPayment: number;
		monthlyRent: number;
	}>;
}

export default function MortgageRentChart({
	mortgageRentData,
}: MortgageRentChartProps) {
	if (!mortgageRentData || mortgageRentData.length === 0) {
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
					Monthly Mortgage vs Rent
				</CardTitle>
				<CardDescription className="text-[10px] text-slate-500">
					Compare when rent exceeds your mortgage payment
				</CardDescription>
			</CardHeader>
			<CardContent className="p-2 pt-1">
				<ResponsiveContainer width="100%" height={190}>
					<LineChart
						data={mortgageRentData}
						margin={{ top: 8, right: 40, left: 36, bottom: 8 }}
					>
						<CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
						<XAxis
							dataKey="year"
							height={22}
							tick={{ fontSize: 10, fill: "#475569" }}
							tickMargin={6}
						/>
						<YAxis
							tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
							width={42}
							tick={{ fontSize: 10, fill: "#475569" }}
							tickMargin={4}
						/>
						<Tooltip
							formatter={(value: number) => formatCurrency(value)}
							contentStyle={{
								backgroundColor: "#fff",
								border: "1px solid #e5e7eb",
							}}
						/>
						<Legend
							verticalAlign="top"
							align="left"
							height={20}
							wrapperStyle={{ fontSize: 10 }}
						/>
						<Line
							type="monotone"
							dataKey="monthlyPayment"
							stroke="#d97706"
							name="Monthly Mortgage"
							strokeWidth={2.25}
							dot={false}
						/>
						<Line
							type="monotone"
							dataKey="monthlyRent"
							stroke="#1e3a8a"
							name="Monthly Rent"
							strokeWidth={2.25}
							dot={false}
						/>
					</LineChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
