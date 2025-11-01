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
	// Optional: initial monthly income budget for rent+invest path. When provided,
	// monthly contribution becomes max(0, income - currentRent) instead of a fixed amount.
	initialIncomeMonthly?: number;
	// Optional: mortgage monthly payment from the buy scenario, used to invest the
	// difference (mortgage - rent) while mortgage > rent
	mortgageMonthlyPayment?: number;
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
	// Optional: initial monthly income budget for buy+invest path. When provided,
	// monthly contribution becomes max(0, income - mortgagePayment) instead of legacy logic.
	initialIncomeMonthly?: number;
	// Optional: use a fixed initial monthly rent (from UI slider) instead of a % of mortgage
	fixedInitialMonthlyRent?: number;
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
	buySummary: BuySummary;
	rentSummary: RentSummary;
}

export interface RentSummary {
	startingWealth: number; // downpayment invested at t0
	totalRentPaid: number;
	totalRepairsAdded: number;
	finalInvestmentBalance: number;
	initialMonthlyRent: number;
	finalMonthlyRent: number;
}

export interface BuySummary {
	startingWealth: number; // downpayment
	totalMortgagePaid: number; // sum of monthly payments
	totalInterestPaid: number;
	totalPrincipalPaid: number;
	totalRepairsPaid: number;
	finalHouseValue: number;
	finalMortgageBalance: number;
	finalEquity: number;
	finalInvestmentBalance: number;
	monthlyMortgage: number;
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
	totalRentPaid: number;
	totalRepairsAdded: number;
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
	let totalRentPaid = 0;
	let totalRepairsAdded = 0;

	for (let month = 1; month <= timeframeYears * 12; month++) {
		const year = Math.floor(month / 12);
		const monthInYear = month % 12;

		// Determine current rent and income for this year when income override is provided
		const currentRent = calculateRentAtYear(
			initialRent,
			rentIncreaseRatePercent,
			year,
		);
		const currentIncome =
			params.initialIncomeMonthly !== undefined
				? calculateRentAtYear(
						params.initialIncomeMonthly,
						rentIncreaseRatePercent,
						year,
					)
				: undefined;

		let contribution =
			currentIncome !== undefined
				? Math.max(0, currentIncome - currentRent)
				: monthlyInvestment;

		// If a mortgage payment is provided, invest the difference while mortgage > rent
		if (params.mortgageMonthlyPayment !== undefined) {
			const diff = params.mortgageMonthlyPayment - currentRent;
			if (diff > 0) contribution += diff;
		}

		// Apply monthly contribution and compound interest once
		sp500Balance = calculateInvestmentGrowth(
			sp500Balance,
			contribution,
			sp500RatePercent,
		);

		// Add annual repairs cost at the start of each year
		if (monthInYear === 0) {
			sp500Balance += annualRepairs;
			totalRepairsAdded += annualRepairs;
		}

		// Record yearly snapshot
		if (monthInYear === 0) {
			yearlySnapshots.push({
				year,
				sp500Balance,
				monthlyRent: currentRent,
			});
		}

		// Track rent paid each month for summary (not used in balances)
		totalRentPaid += currentRent;
	}

	return {
		finalBalance: sp500Balance,
		yearlySnapshots,
		totalRentPaid,
		totalRepairsAdded,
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
	totalMortgagePaid: number;
	totalInterestPaid: number;
	totalPrincipalPaid: number;
	totalRepairsPaid: number;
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
	const initialMonthlyRent =
		params.fixedInitialMonthlyRent !== undefined
			? params.fixedInitialMonthlyRent
			: calculateInitialRent(monthlyPayment, rentPercentOfMortgage);

	// Initialize tracking variables
	let houseValue = housePrice;
	let investmentBalance = 0;
	let mortgageBalance = loanAmount;
	let principalPaid = 0;
	const yearlySnapshots: YearlySnapshot[] = [];
	let totalInterestPaid = 0;
	let totalRepairsPaid = 0;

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
		totalInterestPaid += breakdown.interest;

		// Determine current income if provided, otherwise fall back to legacy logic
		const currentIncome =
			params.initialIncomeMonthly !== undefined
				? calculateRentAtYear(
						params.initialIncomeMonthly,
						rentIncreaseRatePercent,
						year,
					)
				: undefined;
		let totalInvestment: number;
		if (currentIncome !== undefined) {
			totalInvestment = Math.max(0, currentIncome - monthlyPayment);
		} else {
			// Legacy behavior: invest base monthlyInvestment + (rent - mortgage) if positive
			const currentRentLegacy = calculateRentAtYear(
				initialMonthlyRent,
				rentIncreaseRatePercent,
				year,
			);
			const rentMortgageDifference = Math.max(
				0,
				currentRentLegacy - monthlyPayment,
			);
			console.log(
				"rentMortgageDifference",
				rentMortgageDifference,
				currentRentLegacy,
				monthlyPayment,
			);
			totalInvestment = monthlyInvestment + rentMortgageDifference;
			console.log("totalInvestment", totalInvestment);
		}

		// Add investment and apply compound interest
		investmentBalance = calculateInvestmentGrowth(
			investmentBalance,
			totalInvestment,
			sp500RatePercent,
		);

		// Subtract annual house costs at the start of each year, but do not allow
		// the investment pot to go negative (you can't invest a negative amount).
		if (monthInYear === 0 && month > 0) {
			investmentBalance -= annualRepairs;
			totalRepairsPaid += annualRepairs;
			if (investmentBalance < 0) investmentBalance = 0;
		}

		// Record yearly snapshot
		if (monthInYear === 0) {
			const houseEquity = Math.max(0, houseValue - mortgageBalance);
			yearlySnapshots.push({
				year,
				housePrice: houseValue,
				houseEquity,
				investmentBalance,
				mortgageBalance,
				principalPaid,
				// monthlyRent omitted in new model; kept optional
			});
		}
	}

	const finalHouseEquity = Math.max(0, houseValue - mortgageBalance);
	const finalBalance = finalHouseEquity + investmentBalance;
	const totalMortgagePaid = monthlyPayment * timeframeYears * 12;

	return {
		finalBalance,
		monthlyPayment,
		yearlySnapshots,
		totalMortgagePaid,
		totalInterestPaid,
		totalPrincipalPaid: principalPaid,
		totalRepairsPaid,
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
	rentAnchorMonthlyPayment?: number,
	initialRentOverride?: number,
	initialIncomeOverride?: number,
): ScenarioResult {
	// Resolve initial rent from override or % of mortgage (based on scenario mortgage)
	const monthlyPaymentForRent = calculateMonthlyMortgagePayment({
		housePrice,
		downpaymentPercent,
		mortgageRatePercent: mortgageRate,
		timeframeYears: timeframe,
	});

	const initialRent =
		initialRentOverride !== undefined
			? initialRentOverride
			: calculateInitialRent(
					rentAnchorMonthlyPayment ?? monthlyPaymentForRent,
					rentPercentOfMortgage,
				);

	// Calculate buy scenario (pass fixed initial rent derived above)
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
		initialIncomeMonthly: initialIncomeOverride,
		fixedInitialMonthlyRent: initialRent,
	});
	const downpayment = housePrice * (downpaymentPercent / 100);

	// Calculate rent scenario with downpayment + repairs as initial investment
	const rentResult = calculateRentScenario({
		initialRent,
		rentIncreaseRatePercent: rentIncreaseRate,
		sp500RatePercent: sp500Rate,
		monthlyInvestment,
		annualRepairs,
		timeframeYears: timeframe,
		// Initial investment is the down payment kept in the market when renting.
		// We intentionally do NOT add annual repairs upfront to avoid double-counting;
		// the renter gains repairs each year inside the loop, symmetric to owner paying them.
		initialInvestment: downpayment,
		initialIncomeMonthly: initialIncomeOverride,
		mortgageMonthlyPayment: buyResult.monthlyPayment,
	});

	// Merge data for charting
	const chartData: YearlySnapshot[] = buyResult.yearlySnapshots.map(
		(buySnapshot, idx) => {
			const rentSnapshot = rentResult.yearlySnapshots[idx];
			const currentRent = calculateRentAtYear(
				initialRent,
				rentIncreaseRate,
				buySnapshot.year,
			);
			return {
				year: buySnapshot.year,
				rentScenario: Math.round(rentSnapshot?.sp500Balance || 0),
				buyScenario: Math.round(
					(buySnapshot.houseEquity || 0) + (buySnapshot.investmentBalance || 0),
				),
				housePrice: Math.round(buySnapshot.housePrice || 0),
				monthlyRent: Math.round(currentRent),
			};
		},
	);

	const mortgageRentData = buyResult.yearlySnapshots.map((snapshot) => ({
		year: snapshot.year,
		monthlyPayment: Math.round(buyResult.monthlyPayment),
		monthlyRent: Math.round(
			calculateRentAtYear(initialRent, rentIncreaseRate, snapshot.year),
		),
	}));

	const finalMonthlyRent = calculateRentAtYear(
		initialRent,
		rentIncreaseRate,
		timeframe,
	);

	return {
		monthlyPayment: Math.round(buyResult.monthlyPayment),
		totalAssetsRent: Math.round(rentResult.finalBalance),
		totalAssetsBuy: Math.round(buyResult.finalBalance),
		chartData,
		mortgageRentData,
		buySummary: {
			startingWealth: downpayment,
			totalMortgagePaid: Math.round(buyResult.totalMortgagePaid),
			totalInterestPaid: Math.round(buyResult.totalInterestPaid),
			totalPrincipalPaid: Math.round(buyResult.totalPrincipalPaid),
			totalRepairsPaid: Math.round(buyResult.totalRepairsPaid),
			finalHouseValue: Math.round(
				buyResult.yearlySnapshots.at(-1)?.housePrice || 0,
			),
			finalMortgageBalance: Math.round(
				buyResult.yearlySnapshots.at(-1)?.mortgageBalance || 0,
			),
			finalEquity: Math.round(
				(buyResult.yearlySnapshots.at(-1)?.housePrice || 0) -
					(buyResult.yearlySnapshots.at(-1)?.mortgageBalance || 0),
			),
			finalInvestmentBalance: Math.round(
				buyResult.yearlySnapshots.at(-1)?.investmentBalance || 0,
			),
			monthlyMortgage: Math.round(buyResult.monthlyPayment),
		},
		rentSummary: {
			startingWealth: downpayment,
			totalRentPaid: Math.round(rentResult.totalRentPaid),
			totalRepairsAdded: Math.round(rentResult.totalRepairsAdded),
			finalInvestmentBalance: Math.round(rentResult.finalBalance),
			initialMonthlyRent: Math.round(initialRent),
			finalMonthlyRent: Math.round(finalMonthlyRent),
		},
	};
}
