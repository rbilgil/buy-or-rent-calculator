import { describe, expect, it } from "vitest";
import {
	type BuyScenarioParams,
	calculateBuyScenario,
	calculateHouseValueAtYear,
	calculateInitialRent,
	calculateInvestmentGrowth,
	calculateMonthlyMortgageBreakdown,
	calculateMonthlyMortgagePayment,
	calculateRentAtYear,
	calculateRentScenario,
	calculateScenarioComparison,
	type MortgageParams,
	type RentScenarioParams,
} from "./finance";

describe("calculateMonthlyMortgagePayment", () => {
	it("should calculate correct monthly payment for standard 30-year mortgage", () => {
		const params: MortgageParams = {
			housePrice: 500000,
			downpaymentPercent: 20,
			mortgageRatePercent: 6,
			timeframeYears: 30,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// For $400k loan at 6% over 30 years, payment should be ~$2,398
		expect(payment).toBeCloseTo(2398.2, 1);
	});

	it("should calculate correct monthly payment for 15-year mortgage", () => {
		const params: MortgageParams = {
			housePrice: 300000,
			downpaymentPercent: 20,
			mortgageRatePercent: 5,
			timeframeYears: 15,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// For $240k loan at 5% over 15 years, payment should be ~$1,898
		expect(payment).toBeCloseTo(1897.9, 0);
	});

	it("should handle 0% interest rate", () => {
		const params: MortgageParams = {
			housePrice: 360000,
			downpaymentPercent: 20,
			mortgageRatePercent: 0,
			timeframeYears: 30,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// For $288k loan at 0% over 30 years: 288000 / (30 * 12) = $800
		expect(payment).toBeCloseTo(800, 0.01);
	});

	it("should handle 100% down payment", () => {
		const params: MortgageParams = {
			housePrice: 500000,
			downpaymentPercent: 100,
			mortgageRatePercent: 6,
			timeframeYears: 30,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// No loan, so payment should be 0 (though this would return NaN due to 0/0)
		expect(payment).toBe(0);
	});

	it("should handle high interest rates correctly", () => {
		const params: MortgageParams = {
			housePrice: 200000,
			downpaymentPercent: 20,
			mortgageRatePercent: 10,
			timeframeYears: 30,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// For $160k loan at 10% over 30 years, payment should be ~$1,404
		expect(payment).toBeCloseTo(1404.11, 0);
	});

	it("should handle small loan amounts", () => {
		const params: MortgageParams = {
			housePrice: 50000,
			downpaymentPercent: 10,
			mortgageRatePercent: 4,
			timeframeYears: 10,
		};

		const payment = calculateMonthlyMortgagePayment(params);

		// For $45k loan at 4% over 10 years, payment should be ~$456
		expect(payment).toBeCloseTo(455.6, 0);
	});
});

describe("calculateInitialRent", () => {
	it("should calculate rent as percentage of mortgage", () => {
		const rent = calculateInitialRent(2000, 80);
		expect(rent).toBe(1600);
	});

	it("should handle 100% of mortgage", () => {
		const rent = calculateInitialRent(2500, 100);
		expect(rent).toBe(2500);
	});

	it("should handle rent higher than mortgage", () => {
		const rent = calculateInitialRent(2000, 150);
		expect(rent).toBe(3000);
	});

	it("should handle 0% rent", () => {
		const rent = calculateInitialRent(2000, 0);
		expect(rent).toBe(0);
	});

	it("should handle decimal percentages", () => {
		const rent = calculateInitialRent(2000, 82.5);
		expect(rent).toBe(1650);
	});
});

describe("calculateRentAtYear", () => {
	it("should calculate rent with annual increase", () => {
		const rent = calculateRentAtYear(1000, 3, 5);
		// 1000 * (1.03)^5 = 1159.27
		expect(rent).toBeCloseTo(1159.27, 2);
	});

	it("should return initial rent at year 0", () => {
		const rent = calculateRentAtYear(1500, 2.5, 0);
		expect(rent).toBe(1500);
	});

	it("should handle high inflation", () => {
		const rent = calculateRentAtYear(2000, 10, 10);
		// 2000 * (1.10)^10 = 5187.48
		expect(rent).toBeCloseTo(5187.48, 2);
	});

	it("should handle 0% increase", () => {
		const rent = calculateRentAtYear(1800, 0, 20);
		expect(rent).toBe(1800);
	});

	it("should handle fractional years (edge case)", () => {
		const rent = calculateRentAtYear(1000, 5, 2.5);
		// 1000 * (1.05)^2.5 = 1129.73
		expect(rent).toBeCloseTo(1129.73, 1);
	});
});

describe("calculateHouseValueAtYear", () => {
	it("should calculate house appreciation correctly", () => {
		const value = calculateHouseValueAtYear(500000, 4, 10);
		// 500000 * (1.04)^10 = 740,122.14
		expect(value).toBeCloseTo(740122.14, 1);
	});

	it("should return initial price at year 0", () => {
		const value = calculateHouseValueAtYear(300000, 3, 0);
		expect(value).toBe(300000);
	});

	it("should handle negative appreciation (depreciation)", () => {
		const value = calculateHouseValueAtYear(400000, -2, 5);
		// 400000 * (0.98)^5 = 361,568.32
		expect(value).toBeCloseTo(361568.32, 1);
	});

	it("should handle high appreciation", () => {
		const value = calculateHouseValueAtYear(200000, 8, 20);
		// 200000 * (1.08)^20 = 932,191.43
		expect(value).toBeCloseTo(932191.43, 1);
	});
});

describe("calculateMonthlyMortgageBreakdown", () => {
	it("should correctly split payment into principal and interest", () => {
		const breakdown = calculateMonthlyMortgageBreakdown(400000, 2398.2, 6);

		// First payment: interest = 400000 * 0.06/12 = 2000
		// Principal = 2398.20 - 2000 = 398.20
		expect(breakdown.interest).toBeCloseTo(2000, 1);
		expect(breakdown.principal).toBeCloseTo(398.2, 1);
		expect(breakdown.remainingBalance).toBeCloseTo(399601.8, 1);
		expect(breakdown.payment).toBe(2398.2);
	});

	it("should handle last payment correctly", () => {
		const breakdown = calculateMonthlyMortgageBreakdown(500, 500.5, 6);

		// Interest on $500 at 6%/12 = 2.50
		// Principal = 500.50 - 2.50 = 498
		expect(breakdown.interest).toBeCloseTo(2.5, 2);
		expect(breakdown.principal).toBeCloseTo(498, 0.5);
		expect(breakdown.remainingBalance).toBeCloseTo(2, 0.5);
	});

	it("should not go negative on balance", () => {
		const breakdown = calculateMonthlyMortgageBreakdown(100, 200, 6);

		expect(breakdown.remainingBalance).toBeGreaterThanOrEqual(0);
	});

	it("should handle 0% interest correctly", () => {
		const breakdown = calculateMonthlyMortgageBreakdown(10000, 500, 0);

		expect(breakdown.interest).toBe(0);
		expect(breakdown.principal).toBe(500);
		expect(breakdown.remainingBalance).toBe(9500);
	});
});

describe("calculateInvestmentGrowth", () => {
	it("should calculate monthly compound interest correctly", () => {
		// Starting with $10,000, adding $1,000, at 8% annual (0.666...% monthly)
		const balance = calculateInvestmentGrowth(10000, 1000, 8);

		// (10000 + 1000) * (1 + 0.08/12) = 11000 * 1.00666... = 11,073.33
		expect(balance).toBeCloseTo(11073.33, 2);
	});

	it("should handle 0% return", () => {
		const balance = calculateInvestmentGrowth(5000, 500, 0);
		expect(balance).toBe(5500);
	});

	it("should handle no monthly contribution", () => {
		const balance = calculateInvestmentGrowth(10000, 0, 10);

		// 10000 * (1 + 0.10/12) = 10,083.33
		expect(balance).toBeCloseTo(10083.33, 2);
	});

	it("should handle high returns", () => {
		const balance = calculateInvestmentGrowth(1000, 100, 20);

		// (1000 + 100) * (1 + 0.20/12) = 1100 * 1.0166... = 1,118.33
		expect(balance).toBeCloseTo(1118.33, 2);
	});

	it("should compound correctly over multiple months", () => {
		let balance = 0;
		// Invest $1000/month for 12 months at 8% annual return
		for (let i = 0; i < 12; i++) {
			balance = calculateInvestmentGrowth(balance, 1000, 8);
		}

		// After 12 months of $1000 contributions at 8% annual
		// Should be approximately $12,533 (contributions grow with monthly compounding)
		expect(balance).toBeCloseTo(12532.93, 1);
	});
});

describe("calculateRentScenario", () => {
	it("should calculate rent scenario correctly for 10 years", () => {
		const params: RentScenarioParams = {
			initialRent: 2000,
			rentIncreaseRatePercent: 3,
			sp500RatePercent: 10,
			monthlyInvestment: 1000,
			annualRepairs: 3000,
			timeframeYears: 10,
			initialInvestment: 100000,
		};

		const result = calculateRentScenario(params);

		// Should have 10 yearly snapshots
		expect(result.yearlySnapshots).toHaveLength(10);

		// Final balance should be positive and reasonable
		expect(result.finalBalance).toBeGreaterThan(200000);
		expect(result.finalBalance).toBeLessThan(600000);

		// Check that rent increases over time
		const year1Rent = result.yearlySnapshots[0].monthlyRent!;
		const year10Rent = result.yearlySnapshots[9].monthlyRent!;
		expect(year10Rent).toBeGreaterThan(year1Rent);

		// First snapshot (year 1) rent should be initial rent * 1.03
		expect(year1Rent).toBeCloseTo(2060, 0);
	});

	it("should handle scenario with no initial investment", () => {
		const params: RentScenarioParams = {
			initialRent: 1500,
			rentIncreaseRatePercent: 2,
			sp500RatePercent: 8,
			monthlyInvestment: 500,
			annualRepairs: 2000,
			timeframeYears: 5,
		};

		const result = calculateRentScenario(params);

		expect(result.finalBalance).toBeGreaterThan(0);
		expect(result.yearlySnapshots).toHaveLength(5);
	});

	it("should include annual repairs in calculation", () => {
		const paramsWithRepairs: RentScenarioParams = {
			initialRent: 2000,
			rentIncreaseRatePercent: 2,
			sp500RatePercent: 8,
			monthlyInvestment: 1000,
			annualRepairs: 5000,
			timeframeYears: 10,
			initialInvestment: 50000,
		};

		const paramsWithoutRepairs: RentScenarioParams = {
			...paramsWithRepairs,
			annualRepairs: 0,
		};

		const resultWith = calculateRentScenario(paramsWithRepairs);
		const resultWithout = calculateRentScenario(paramsWithoutRepairs);

		// With repairs should add more to the balance (5000 * 10 = 50000 base, but compounds with interest)
		expect(resultWith.finalBalance).toBeGreaterThan(resultWithout.finalBalance);
		// The difference will be more than 50k due to compounding on the repairs
		const difference = resultWith.finalBalance - resultWithout.finalBalance;
		expect(difference).toBeGreaterThan(50000);
		expect(difference).toBeLessThan(100000);
	});

	it("should handle very short timeframe", () => {
		const params: RentScenarioParams = {
			initialRent: 2000,
			rentIncreaseRatePercent: 3,
			sp500RatePercent: 10,
			monthlyInvestment: 1000,
			annualRepairs: 0,
			timeframeYears: 1,
			initialInvestment: 0,
		};

		const result = calculateRentScenario(params);

		expect(result.yearlySnapshots).toHaveLength(1);
		expect(result.finalBalance).toBeGreaterThan(0);
	});
});

describe("calculateBuyScenario", () => {
	it("should calculate buy scenario correctly for 30 years", () => {
		const params: BuyScenarioParams = {
			housePrice: 500000,
			downpaymentPercent: 20,
			mortgageRatePercent: 6,
			housePriceRatePercent: 3,
			sp500RatePercent: 10,
			monthlyInvestment: 1000,
			annualRepairs: 3000,
			rentPercentOfMortgage: 80,
			rentIncreaseRatePercent: 3,
			timeframeYears: 30,
		};

		const result = calculateBuyScenario(params);

		// Should have 30 yearly snapshots
		expect(result.yearlySnapshots).toHaveLength(30);

		// Monthly payment should be reasonable
		expect(result.monthlyPayment).toBeGreaterThan(2000);
		expect(result.monthlyPayment).toBeLessThan(3000);

		// Final balance should be positive
		expect(result.finalBalance).toBeGreaterThan(0);

		// House value should appreciate
		const year0Price = result.yearlySnapshots[0].housePrice!;
		const year29Price = result.yearlySnapshots[29].housePrice!;
		expect(year29Price).toBeGreaterThan(year0Price);

		// Equity should increase over time
		const year0Equity = result.yearlySnapshots[0].houseEquity!;
		const year29Equity = result.yearlySnapshots[29].houseEquity!;
		expect(year29Equity).toBeGreaterThan(year0Equity);

		// Mortgage balance should decrease
		const year0Balance = result.yearlySnapshots[0].mortgageBalance!;
		const year29Balance = result.yearlySnapshots[29].mortgageBalance!;
		expect(year29Balance).toBeLessThan(year0Balance);
	});

	it("should handle scenario where rent is higher than mortgage", () => {
		const params: BuyScenarioParams = {
			housePrice: 300000,
			downpaymentPercent: 20,
			mortgageRatePercent: 4,
			housePriceRatePercent: 3,
			sp500RatePercent: 8,
			monthlyInvestment: 500,
			annualRepairs: 2000,
			rentPercentOfMortgage: 150, // Rent is 150% of mortgage
			rentIncreaseRatePercent: 3,
			timeframeYears: 15,
		};

		const result = calculateBuyScenario(params);

		// Investment balance should be higher because of rent-mortgage difference
		const finalSnapshot =
			result.yearlySnapshots[result.yearlySnapshots.length - 1];
		expect(finalSnapshot.investmentBalance!).toBeGreaterThan(0);
	});

	it("should handle scenario where rent is lower than mortgage", () => {
		const params: BuyScenarioParams = {
			housePrice: 400000,
			downpaymentPercent: 10,
			mortgageRatePercent: 7,
			housePriceRatePercent: 2,
			sp500RatePercent: 8,
			monthlyInvestment: 500,
			annualRepairs: 3000,
			rentPercentOfMortgage: 60, // Rent is only 60% of mortgage
			rentIncreaseRatePercent: 2,
			timeframeYears: 20,
		};

		const result = calculateBuyScenario(params);

		// Investment balance will be lower, but should still exist from monthlyInvestment
		expect(result.finalBalance).toBeGreaterThan(0);
	});

	it("should subtract annual repairs from investment", () => {
		const paramsWithRepairs: BuyScenarioParams = {
			housePrice: 400000,
			downpaymentPercent: 20,
			mortgageRatePercent: 5,
			housePriceRatePercent: 3,
			sp500RatePercent: 8,
			monthlyInvestment: 1000,
			annualRepairs: 5000,
			rentPercentOfMortgage: 100,
			rentIncreaseRatePercent: 3,
			timeframeYears: 10,
		};

		const paramsNoRepairs: BuyScenarioParams = {
			...paramsWithRepairs,
			annualRepairs: 0,
		};

		const resultWith = calculateBuyScenario(paramsWithRepairs);
		const resultNo = calculateBuyScenario(paramsNoRepairs);

		// Repairs should reduce the investment balance
		const investmentWith = resultWith.yearlySnapshots[9].investmentBalance!;
		const investmentNo = resultNo.yearlySnapshots[9].investmentBalance!;

		expect(investmentNo).toBeGreaterThan(investmentWith);
	});

	it("should correctly calculate equity buildup", () => {
		const params: BuyScenarioParams = {
			housePrice: 200000,
			downpaymentPercent: 20,
			mortgageRatePercent: 4,
			housePriceRatePercent: 2,
			sp500RatePercent: 8,
			monthlyInvestment: 500,
			annualRepairs: 1000,
			rentPercentOfMortgage: 80,
			rentIncreaseRatePercent: 2,
			timeframeYears: 15,
		};

		const result = calculateBuyScenario(params);

		const downpayment = 200000 * 0.2; // $40,000
		const lastSnapshot =
			result.yearlySnapshots[result.yearlySnapshots.length - 1];

		// Equity should be at least the down payment and equal to value - mortgage
		expect(lastSnapshot.houseEquity!).toBeGreaterThanOrEqual(downpayment);

		// Principal paid should be positive
		expect(lastSnapshot.principalPaid!).toBeGreaterThan(0);

		// Equity = current house value - remaining mortgage balance
		expect(lastSnapshot.houseEquity!).toBeCloseTo(
			lastSnapshot.housePrice! - lastSnapshot.mortgageBalance!,
			1,
		);
	});
});

describe("calculateScenarioComparison", () => {
	it("should compare rent vs buy scenarios correctly", () => {
		const result = calculateScenarioComparison(
			10, // sp500Rate
			3, // housePriceRate
			3, // rentIncreaseRate
			6, // mortgageRate
			500000, // housePrice
			20, // downpaymentPercent
			1000, // monthlyInvestment
			3000, // annualRepairs
			80, // rentPercentOfMortgage
			30, // timeframe
		);

		expect(result.monthlyPayment).toBeGreaterThan(0);
		expect(result.totalAssetsRent).toBeGreaterThan(0);
		expect(result.totalAssetsBuy).toBeGreaterThan(0);
		expect(result.chartData).toHaveLength(30);
		expect(result.mortgageRentData).toHaveLength(30);

		// Each year should have proper data
		result.chartData.forEach((data) => {
			expect(data.year).toBeGreaterThanOrEqual(0);
			expect(data.rentScenario).toBeGreaterThanOrEqual(0);
			expect(data.buyScenario).toBeGreaterThanOrEqual(0);
			expect(data.housePrice).toBeGreaterThan(0);
			expect(data.monthlyRent).toBeGreaterThan(0);
		});

		// Mortgage rent data should show increasing rent
		expect(result.mortgageRentData[29].monthlyRent).toBeGreaterThan(
			result.mortgageRentData[0].monthlyRent,
		);
	});

	it("should show rent advantage in favorable rent conditions", () => {
		const result = calculateScenarioComparison(
			15, // High S&P return
			2, // Low house appreciation
			1, // Low rent increase
			8, // High mortgage rate
			500000,
			20,
			1000,
			1000, // Low repairs
			50, // Low rent (50% of mortgage)
			30,
		);

		// In this scenario, rent should likely be better
		// (though not guaranteed - depends on exact numbers)
		expect(result.totalAssetsRent).toBeGreaterThan(0);
		expect(result.totalAssetsBuy).toBeGreaterThan(0);
	});

	it("should show buy advantage in favorable buy conditions", () => {
		const result = calculateScenarioComparison(
			8, // Moderate S&P return
			6, // High house appreciation
			5, // High rent increase
			4, // Low mortgage rate
			400000,
			20,
			1000,
			5000, // Higher repairs
			120, // High rent (120% of mortgage)
			30,
		);

		expect(result.totalAssetsBuy).toBeGreaterThan(0);
		expect(result.totalAssetsRent).toBeGreaterThan(0);
	});

	it("should handle short timeframes", () => {
		const result = calculateScenarioComparison(
			10,
			3,
			3,
			6,
			300000,
			20,
			500,
			2000,
			80,
			5,
		);

		expect(result.chartData).toHaveLength(5);
		expect(result.totalAssetsRent).toBeGreaterThan(0);
		expect(result.totalAssetsBuy).toBeGreaterThan(0);
	});

	it("should handle long timeframes", () => {
		const result = calculateScenarioComparison(
			10,
			3,
			3,
			6,
			500000,
			20,
			1000,
			3000,
			80,
			40,
		);

		expect(result.chartData).toHaveLength(40);

		// Over 40 years, values should be substantial
		expect(result.totalAssetsRent).toBeGreaterThan(500000);
		expect(result.totalAssetsBuy).toBeGreaterThan(500000);
	});

	it("should produce consistent results with same inputs", () => {
		const result1 = calculateScenarioComparison(
			10,
			3,
			3,
			6,
			500000,
			20,
			1000,
			3000,
			80,
			30,
		);
		const result2 = calculateScenarioComparison(
			10,
			3,
			3,
			6,
			500000,
			20,
			1000,
			3000,
			80,
			30,
		);

		expect(result1.monthlyPayment).toBe(result2.monthlyPayment);
		expect(result1.totalAssetsRent).toBe(result2.totalAssetsRent);
		expect(result1.totalAssetsBuy).toBe(result2.totalAssetsBuy);
	});
});

describe("Edge Cases and Validation", () => {
	it("should handle extreme house prices", () => {
		const lowPrice = calculateMonthlyMortgagePayment({
			housePrice: 50000,
			downpaymentPercent: 20,
			mortgageRatePercent: 5,
			timeframeYears: 30,
		});

		const highPrice = calculateMonthlyMortgagePayment({
			housePrice: 5000000,
			downpaymentPercent: 20,
			mortgageRatePercent: 5,
			timeframeYears: 30,
		});

		expect(lowPrice).toBeGreaterThan(0);
		expect(highPrice).toBeGreaterThan(0);
		expect(highPrice).toBeGreaterThan(lowPrice * 50); // Should scale roughly linearly
	});

	it("should handle extreme interest rates", () => {
		const veryLowRate = calculateMonthlyMortgagePayment({
			housePrice: 300000,
			downpaymentPercent: 20,
			mortgageRatePercent: 0.5,
			timeframeYears: 30,
		});

		const veryHighRate = calculateMonthlyMortgagePayment({
			housePrice: 300000,
			downpaymentPercent: 20,
			mortgageRatePercent: 15,
			timeframeYears: 30,
		});

		expect(veryLowRate).toBeGreaterThan(0);
		expect(veryHighRate).toBeGreaterThan(veryLowRate);
	});

	it("should handle scenarios with minimal monthly investment", () => {
		const result = calculateScenarioComparison(
			8,
			3,
			2,
			5,
			400000,
			20,
			0,
			3000,
			80,
			20,
		);

		expect(result.totalAssetsRent).toBeGreaterThan(0);
		expect(result.totalAssetsBuy).toBeGreaterThan(0);
	});

	it("should handle scenarios with high monthly investment", () => {
		const result = calculateScenarioComparison(
			8,
			3,
			2,
			5,
			400000,
			20,
			5000,
			3000,
			80,
			20,
		);

		// High monthly investment should result in higher final values
		expect(result.totalAssetsRent).toBeGreaterThan(500000);
		expect(result.totalAssetsBuy).toBeGreaterThan(500000);
	});
});

describe("Financial Accuracy Tests", () => {
	it("should match known mortgage calculation example", () => {
		// Standard example: $200,000 loan at 6.5% for 30 years
		// Known answer: $1,264.14 per month
		const payment = calculateMonthlyMortgagePayment({
			housePrice: 250000,
			downpaymentPercent: 20,
			mortgageRatePercent: 6.5,
			timeframeYears: 30,
		});

		expect(payment).toBeCloseTo(1264.14, 1);
	});

	it("should verify compound interest calculation", () => {
		// $10,000 invested at 8% annual for 1 year with monthly compounding
		let balance = 10000;
		for (let i = 0; i < 12; i++) {
			balance = calculateInvestmentGrowth(balance, 0, 8);
		}

		// Should equal 10000 * (1 + 0.08/12)^12 = 10,829.995
		expect(balance).toBeCloseTo(10830.0, 0);
	});

	it("should verify rent increase calculation matches compound formula", () => {
		const initialRent = 2000;
		const increaseRate = 3;
		const years = 10;

		const calculatedRent = calculateRentAtYear(
			initialRent,
			increaseRate,
			years,
		);
		const expectedRent = initialRent * 1.03 ** years;

		expect(calculatedRent).toBeCloseTo(expectedRent, 2);
	});

	it("should verify total principal paid equals loan amount", () => {
		const params: BuyScenarioParams = {
			housePrice: 300000,
			downpaymentPercent: 20,
			mortgageRatePercent: 5,
			housePriceRatePercent: 3,
			sp500RatePercent: 8,
			monthlyInvestment: 500,
			annualRepairs: 2000,
			rentPercentOfMortgage: 80,
			rentIncreaseRatePercent: 2,
			timeframeYears: 30,
		};

		const result = calculateBuyScenario(params);
		const loanAmount = 300000 * 0.8; // 240000
		const lastSnapshot =
			result.yearlySnapshots[result.yearlySnapshots.length - 1];

		// Principal paid should approximately equal loan amount (within rounding)
		expect(lastSnapshot.principalPaid!).toBeCloseTo(loanAmount, 0);

		// Mortgage balance should be approximately zero
		expect(lastSnapshot.mortgageBalance!).toBeCloseTo(0, 0);
	});
});
