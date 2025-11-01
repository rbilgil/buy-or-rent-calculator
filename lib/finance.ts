/**
 * Financial calculation functions for mortgage vs rent comparison
 */

export interface MortgageParams {
	housePrice: number;
	downpaymentPercent: number;
	mortgageRatePercent: number;
	timeframeYears: number;
}

export interface RentScenarioParams {
	initialRent: number;
	rentIncreaseRatePercent: number;
	sp500RatePercent: number;
	monthlyInvestment: number;
	annualRepairs: number;
	timeframeYears: number;
	initialInvestment?: number;
}

export interface BuyScenarioParams {
	housePrice: number;
	downpaymentPercent: number;
	mortgageRatePercent: number;
	housePriceRatePercent: number;
	sp500RatePercent: number;
	monthlyInvestment: number;
	annualRepairs: number;
	rentPercentOfMortgage: number;
	rentIncreaseRatePercent: number;
	timeframeYears: number;
}

export interface MonthlyMortgageDetails {
	payment: number;
	principal: number;
	interest: number;
	remainingBalance: number;
}

export interface YearlySnapshot {
	year: number;
	rentScenario?: number;
	buyScenario?: number;
	housePrice?: number;
	houseEquity?: number;
	investmentBalance?: number;
	sp500Balance?: number;
	monthlyRent?: number;
	mortgageBalance?: number;
	principalPaid?: number;
}

export interface ScenarioResult {
	monthlyPayment: number;
	totalAssetsRent: number;
	totalAssetsBuy: number;
	chartData: YearlySnapshot[];
	mortgageRentData: Array<{
		year: number;
		monthlyPayment: number;
		monthlyRent: number;
	}>;
}

/**
 * Calculate the monthly mortgage payment using the standard amortization formula
 * Formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
 * Where:
 * - M = Monthly payment
 * - P = Principal (loan amount)
 * - r = Monthly interest rate (annual rate / 12)
 * - n = Total number of payments (years * 12)
 */
export function calculateMonthlyMortgagePayment(
	params: MortgageParams,
): number {
	const {
		housePrice,
		downpaymentPercent,
		mortgageRatePercent,
		timeframeYears,
	} = params;

	const downpayment = housePrice * (downpaymentPercent / 100);
	const loanAmount = housePrice - downpayment;

	// Handle edge case of 0% interest rate
	if (mortgageRatePercent === 0) {
		return loanAmount / (timeframeYears * 12);
	}

	const monthlyRate = mortgageRatePercent / 100 / 12;
	const numPayments = timeframeYears * 12;

	const monthlyPayment =
		(loanAmount * (monthlyRate * (1 + monthlyRate) ** numPayments)) /
		((1 + monthlyRate) ** numPayments - 1);

	return monthlyPayment;
}

/**
 * Calculate the initial monthly rent as a percentage of the mortgage payment
 */
export function calculateInitialRent(
	monthlyMortgage: number,
	rentPercentOfMortgage: number,
): number {
	return (monthlyMortgage * rentPercentOfMortgage) / 100;
}

/**
 * Calculate rent at a specific year given initial rent and annual increase rate
 * Uses compound growth formula: FV = PV * (1 + r)^n
 */
export function calculateRentAtYear(
	initialRent: number,
	rentIncreaseRatePercent: number,
	year: number,
): number {
	return initialRent * (1 + rentIncreaseRatePercent / 100) ** year;
}

/**
 * Calculate house value at a specific year given initial price and appreciation rate
 */
export function calculateHouseValueAtYear(
	initialPrice: number,
	housePriceRatePercent: number,
	year: number,
): number {
	return initialPrice * (1 + housePriceRatePercent / 100) ** year;
}

/**
 * Calculate the monthly mortgage payment breakdown (principal vs interest)
 */
export function calculateMonthlyMortgageBreakdown(
	remainingBalance: number,
	monthlyPayment: number,
	monthlyRatePercent: number,
): MonthlyMortgageDetails {
	const monthlyRate = monthlyRatePercent / 100 / 12;
	const interest = remainingBalance * monthlyRate;
	const principal = monthlyPayment - interest;
	const newBalance = Math.max(0, remainingBalance - principal);

	return {
		payment: monthlyPayment,
		principal,
		interest,
		remainingBalance: newBalance,
	};
}

/**
 * Calculate investment balance with monthly contributions and compound interest
 * Applies compound interest monthly
 */
export function calculateInvestmentGrowth(
	currentBalance: number,
	monthlyContribution: number,
	annualRatePercent: number,
): number {
	const monthlyRate = annualRatePercent / 100 / 12;
	const newBalance = (currentBalance + monthlyContribution) * (1 + monthlyRate);
	return newBalance;
}

/**
 * Calculate the rent scenario: renting and investing in S&P 500
 * Returns year-by-year snapshots and final balance
 */
export function calculateRentScenario(params: RentScenarioParams): {
	finalBalance: number;
	yearlySnapshots: YearlySnapshot[];
} {
	const {
		initialRent,
		rentIncreaseRatePercent,
		sp500RatePercent,
		monthlyInvestment,
		annualRepairs,
		timeframeYears,
		initialInvestment = 0,
	} = params;

	let sp500Balance = initialInvestment;
	const yearlySnapshots: YearlySnapshot[] = [];

	for (let month = 1; month <= timeframeYears * 12; month++) {
		const year = Math.floor(month / 12);
		const monthInYear = month % 12;

		// Add monthly investment
		sp500Balance += monthlyInvestment;

		// Apply monthly compound interest
		sp500Balance = calculateInvestmentGrowth(
			sp500Balance - monthlyInvestment,
			monthlyInvestment,
			sp500RatePercent,
		);

		// Add annual repairs cost at the start of each year
		if (monthInYear === 0) {
			sp500Balance += annualRepairs;
		}

		// Record yearly snapshot
		if (monthInYear === 0) {
			const currentRent = calculateRentAtYear(
				initialRent,
				rentIncreaseRatePercent,
				year,
			);
			yearlySnapshots.push({
				year,
				sp500Balance,
				monthlyRent: currentRent,
			});
		}
	}

	return {
		finalBalance: sp500Balance,
		yearlySnapshots,
	};
}

/**
 * Calculate the buy scenario: buying a house with mortgage and investing the difference
 * Returns year-by-year snapshots and final balance (equity + investments)
 */
export function calculateBuyScenario(params: BuyScenarioParams): {
	finalBalance: number;
	monthlyPayment: number;
	yearlySnapshots: YearlySnapshot[];
} {
	const {
		housePrice,
		downpaymentPercent,
		mortgageRatePercent,
		housePriceRatePercent,
		sp500RatePercent,
		monthlyInvestment,
		annualRepairs,
		rentPercentOfMortgage,
		rentIncreaseRatePercent,
		timeframeYears,
	} = params;

	// Calculate mortgage details
	const downpayment = housePrice * (downpaymentPercent / 100);
	const loanAmount = housePrice - downpayment;
	const monthlyPayment = calculateMonthlyMortgagePayment({
		housePrice,
		downpaymentPercent,
		mortgageRatePercent,
		timeframeYears,
	});
	const initialMonthlyRent = calculateInitialRent(
		monthlyPayment,
		rentPercentOfMortgage,
	);

	// Initialize tracking variables
	let houseValue = housePrice;
	let investmentBalance = 0;
	let mortgageBalance = loanAmount;
	let principalPaid = 0;
	const yearlySnapshots: YearlySnapshot[] = [];

	for (let month = 1; month <= timeframeYears * 12; month++) {
		const year = Math.floor(month / 12);
		const monthInYear = month % 12;

		// Update house value annually
		if (monthInYear === 0) {
			houseValue *= 1 + housePriceRatePercent / 100;
		}

		// Calculate mortgage payment breakdown
		const breakdown = calculateMonthlyMortgageBreakdown(
			mortgageBalance,
			monthlyPayment,
			mortgageRatePercent,
		);
		mortgageBalance = breakdown.remainingBalance;
		principalPaid += breakdown.principal;

		// Calculate current rent (what we would be paying if renting)
		const currentRent = calculateRentAtYear(
			initialMonthlyRent,
			rentIncreaseRatePercent,
			year,
		);

		// Invest the difference between rent and mortgage, plus the base monthly investment
		const rentMortgageDifference = Math.max(0, currentRent - monthlyPayment);
		const totalInvestment = monthlyInvestment + rentMortgageDifference;

		// Add investment and apply compound interest
		investmentBalance = calculateInvestmentGrowth(
			investmentBalance,
			totalInvestment,
			sp500RatePercent,
		);

		// Subtract annual repairs at the start of each year
		if (monthInYear === 0 && month > 0) {
			investmentBalance -= annualRepairs;
		}

		// Record yearly snapshot
		if (monthInYear === 0) {
			const houseEquity = downpayment + principalPaid;
			yearlySnapshots.push({
				year,
				housePrice: houseValue,
				houseEquity,
				investmentBalance,
				mortgageBalance,
				principalPaid,
				monthlyRent: currentRent,
			});
		}
	}

	const finalHouseEquity = downpayment + principalPaid;
	const finalBalance = finalHouseEquity + investmentBalance;

	return {
		finalBalance,
		monthlyPayment,
		yearlySnapshots,
	};
}

/**
 * Compare rent vs buy scenarios and return comprehensive results
 */
export function calculateScenarioComparison(
	sp500Rate: number,
	housePriceRate: number,
	rentIncreaseRate: number,
	mortgageRate: number,
	housePrice: number,
	downpaymentPercent: number,
	monthlyInvestment: number,
	annualRepairs: number,
	rentPercentOfMortgage: number,
	timeframe: number,
): ScenarioResult {
	// Calculate buy scenario first to get monthly payment
	const buyResult = calculateBuyScenario({
		housePrice,
		downpaymentPercent,
		mortgageRatePercent: mortgageRate,
		housePriceRatePercent: housePriceRate,
		sp500RatePercent: sp500Rate,
		monthlyInvestment,
		annualRepairs,
		rentPercentOfMortgage,
		rentIncreaseRatePercent: rentIncreaseRate,
		timeframeYears: timeframe,
	});

	const initialRent = calculateInitialRent(
		buyResult.monthlyPayment,
		rentPercentOfMortgage,
	);
	const downpayment = housePrice * (downpaymentPercent / 100);

	// Calculate rent scenario with downpayment + repairs as initial investment
	const rentResult = calculateRentScenario({
		initialRent,
		rentIncreaseRatePercent: rentIncreaseRate,
		sp500RatePercent: sp500Rate,
		monthlyInvestment,
		annualRepairs,
		timeframeYears: timeframe,
		initialInvestment: downpayment + annualRepairs,
	});

	// Merge data for charting
	const chartData: YearlySnapshot[] = buyResult.yearlySnapshots.map(
		(buySnapshot, idx) => {
			const rentSnapshot = rentResult.yearlySnapshots[idx];
			return {
				year: buySnapshot.year,
				rentScenario: Math.round(rentSnapshot?.sp500Balance || 0),
				buyScenario: Math.round(
					(buySnapshot.houseEquity || 0) + (buySnapshot.investmentBalance || 0),
				),
				housePrice: Math.round(buySnapshot.housePrice || 0),
				monthlyRent: Math.round(buySnapshot.monthlyRent || 0),
			};
		},
	);

	const mortgageRentData = buyResult.yearlySnapshots.map((snapshot) => ({
		year: snapshot.year,
		monthlyPayment: Math.round(buyResult.monthlyPayment),
		monthlyRent: Math.round(snapshot.monthlyRent || 0),
	}));

	return {
		monthlyPayment: Math.round(buyResult.monthlyPayment),
		totalAssetsRent: Math.round(rentResult.finalBalance),
		totalAssetsBuy: Math.round(buyResult.finalBalance),
		chartData,
		mortgageRentData,
	};
}
