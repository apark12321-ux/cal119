import React from 'react';
import WeeklyHoliday from './calculators/WeeklyHoliday';
import BMICalculator from './calculators/BMICalculator';
import SavingsInterest from './calculators/SavingsInterest';
import SalaryNetPay from './calculators/SalaryNetPay';
import SeverancePay from './calculators/SeverancePay';
import PyeongConverter from './calculators/PyeongConverter';
import BrokerageFee from './calculators/BrokerageFee';
import AcquisitionTax from './calculators/AcquisitionTax';
import DiscountRate from './calculators/DiscountRate';
import DDayMilitary from './calculators/DDayMilitary';
import StressDSR from './calculators/StressDSR';
import KoreanAge from './calculators/KoreanAge';
import FourInsurances from './calculators/FourInsurances';
import DutchPay from './calculators/DutchPay';
import SolarLunar from './calculators/SolarLunar';
import GenericSimulator from './calculators/GenericSimulator';
import { calculatorsList } from '../data/seoContent';

interface Props {
  calculatorId: string;
}

export default function CalculatorDispatcher({ calculatorId }: Props) {
  // Find name and category from calculatorsList for fallback GenericSimulator
  const calcDef = calculatorsList.find((c) => c.id === calculatorId);
  const name = calcDef ? calcDef.name : '모바일 정교한 연산기';
  const category = calcDef ? calcDef.category : 'everyday-date';

  switch (calculatorId) {
    case 'weekly-holiday':
      return <WeeklyHoliday />;
    case 'bmi':
      return <BMICalculator />;
    case 'savings-interest':
      return <SavingsInterest />;
    case 'salary-net':
      return <SalaryNetPay />;
    case 'severance':
      return <SeverancePay />;
    case 'pyeong':
      return <PyeongConverter />;
    case 'brokerage-fee':
      return <BrokerageFee />;
    case 'acquisition-tax':
      return <AcquisitionTax />;
    case 'discount':
      return <DiscountRate />;
    case 'military-dday':
      return <DDayMilitary />;
    case 'stress-dsr':
      return <StressDSR />;
    case 'man-age':
      return <KoreanAge />;
    case 'four-insurances':
      return <FourInsurances />;
    case 'dutch-pay':
      return <DutchPay />;
    case 'solar-lunar-converter':
      return <SolarLunar />;
    default:
      return (
        <GenericSimulator
          calculatorId={calculatorId}
          name={name}
          category={category}
        />
      );
  }
}

