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
import UnemploymentPay from './calculators/UnemploymentPay';
import AnnualLeave from './calculators/AnnualLeave';
import GlobalIncomeTax from './calculators/GlobalIncomeTax';
import RentConverter from './calculators/RentConverter';
import SmartStoreMargin from './calculators/SmartStoreMargin';
import RoasCalculator from './calculators/RoasCalculator';
import GpaConverter from './calculators/GpaConverter';
import SchoolGrade from './calculators/SchoolGrade';
import TdeeCalculator from './calculators/TdeeCalculator';

interface Props {
  calculatorId: string;
}

export default function CalculatorDispatcher({ calculatorId }: Props) {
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
    case 'unemployment-pay':
      return <UnemploymentPay />;
    case 'annual-leave':
      return <AnnualLeave />;
    case 'global-income-tax':
      return <GlobalIncomeTax />;
    case 'rent-converter':
      return <RentConverter />;
    case 'smartstore-margin':
      return <SmartStoreMargin />;
    case 'roas':
      return <RoasCalculator />;
    case 'gpa-converter':
      return <GpaConverter />;
    case 'school-grade':
      return <SchoolGrade />;
    case 'tdee':
      return <TdeeCalculator />;
    default:
      return (
        <div className="p-8 text-center text-slate-500 font-bold">
          선택한 계산기를 찾을 수 없거나 올바르지 않은 접근입니다.
        </div>
      );
  }
}
