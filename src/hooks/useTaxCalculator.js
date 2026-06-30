import { useMemo } from "react";

const PERSONAL_ALLOWANCE = 12570;

export const useTaxCalculator = (userIncome) => {

    // Basic Rate: £12,571 to £50,270	20%
    // Higher Rate: £50,271 to £125,140	40%
    // Additional Rate: over £125,140	45%
    // You do not get a Personal Allowance on taxable income over £125,140
    
  const results = useMemo(() => {
    let usersTaxableIncome = 0;
    let nationalInsurancePayments = 0;
    let taxPaid = 0;

    // Calculate Taxable Income
    if (userIncome < PERSONAL_ALLOWANCE) {
      usersTaxableIncome = 0;
    } else if (userIncome > 12571 && userIncome < 125140) {
      usersTaxableIncome = userIncome - PERSONAL_ALLOWANCE;
    } else if (userIncome > 125140) {
      // No Personal Allowance on taxable income over £125,140
      usersTaxableIncome = userIncome;
    }

    // Calculate National Insurance (NI)
    if (userIncome >= 12570 && userIncome < 50271) {
      nationalInsurancePayments = usersTaxableIncome * 0.08;
    } else if (userIncome >= 50271) {
      const higherRate = userIncome - 50270;
      const basicRate = userIncome - higherRate - PERSONAL_ALLOWANCE;
      
      const higherRateNI = higherRate * 0.02;
      const basicRateNI = basicRate * 0.08;
      nationalInsurancePayments = basicRateNI + higherRateNI;
    }

    // Calculate Income Tax
    if (userIncome > 12571 && userIncome < 50271) {
      taxPaid = usersTaxableIncome * 0.2;
    } else if (userIncome > 50270 && userIncome < 125141) {
      const higherRate = userIncome - 50270;
      const basicRate = userIncome - higherRate - PERSONAL_ALLOWANCE;
      
      const higherRateTaxed = higherRate * 0.4;
      const basicRateTaxed = basicRate * 0.2;
      taxPaid = basicRateTaxed + higherRateTaxed;
    } else if (userIncome > 125140) {
      const additionalRate = userIncome - 125140;
      const additionalRateTaxed = additionalRate * 0.45;
      const higherRateTaxed = 87439 * 0.4;
      const basicRateTaxed = 37700 * 0.2;
      taxPaid = additionalRateTaxed + higherRateTaxed + basicRateTaxed;
    }

    // Calculate Take Home
    let annualTakeHome = 0;
    if (usersTaxableIncome === 0) {
      annualTakeHome = Math.round(userIncome * 100) / 100;
    } else {
      annualTakeHome = Math.round((userIncome - nationalInsurancePayments - taxPaid) * 100) / 100;
    }

    const monthlyTakeHome = annualTakeHome / 12;

    return {
      usersTaxableIncome,
      nationalInsurancePayments,
      taxPaid,
      annualTakeHome,
      monthlyTakeHome,
    };
  }, [userIncome]);

  return results;
};
