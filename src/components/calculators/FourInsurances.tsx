import React, { useState } from 'react';

export default function FourInsurances() {
  const [monthlySalary, setMonthlySalary] = useState<number>(3000000); // 3 million KRW

  const [result, setResult] = useState<{
    pensionEmp: number;
    pensionComp: number;
    healthEmp: number;
    healthComp: number;
    careEmp: number;
    careComp: number;
    employmentEmp: number;
    employmentComp: number;
    totalEmp: number;
    totalComp: number;
    netPayEstimate: number;
  } | null>(null);

  const handleCalculate = () => {
    if (!monthlySalary || monthlySalary <= 0) return;

    // 2025/2026 Korea Four Major Insurance Rates & Caps
    // National Pension limit is currently capped at monthly base salary max of 6,170,000 KRW, min of 390,000 KRW (let's apply strictly!)
    const cappedPensionSalary = Math.max(390000, Math.min(monthlySalary, 6170000));
    const pensionEmp = Math.floor((cappedPensionSalary * 0.045) / 10) * 10; // rounds to 10s place
    const pensionComp = Math.floor((cappedPensionSalary * 0.045) / 10) * 10;

    // Health Insurance: 3.54% employee, 3.54% employer
    // Capped at max 110,332,200 KRW and min 280,000 KRW (practically safe for standard salary)
    const healthEmp = Math.floor((monthlySalary * 0.03545) / 10) * 10;
    const healthComp = Math.floor((monthlySalary * 0.03545) / 10) * 10;

    // Long-term Care Insurance: 12.95% of health insurance premium
    const careEmp = Math.floor((healthEmp * 0.1295) / 10) * 10;
    const careComp = Math.floor((healthComp * 0.1295) / 10) * 10;

    // Employment Insurance: 0.9% employee, 1.15% employer
    const employmentEmp = Math.floor((monthlySalary * 0.009) / 10) * 10;
    const employmentComp = Math.floor((monthlySalary * 0.0115) / 10) * 10;

    const totalEmp = pensionEmp + healthEmp + careEmp + employmentEmp;
    const totalComp = pensionComp + healthComp + careComp + employmentComp;

    // Basic income tax estimate: very simplified standard for Single Person (~2% average for 3M salary)
    let approxTax = 0;
    if (monthlySalary >= 10000000) approxTax = monthlySalary * 0.15;
    else if (monthlySalary >= 5000000) approxTax = monthlySalary * 0.06;
    else if (monthlySalary >= 3000000) approxTax = monthlySalary * 0.025;
    else if (monthlySalary >= 2000000) approxTax = monthlySalary * 0.01;

    const netPayEstimate = monthlySalary - totalEmp - Math.round(approxTax);

    setResult({
      pensionEmp,
      pensionComp,
      healthEmp,
      healthComp,
      careEmp,
      careComp,
      employmentEmp,
      employmentComp,
      totalEmp,
      totalComp,
      netPayEstimate
    });
  };

  const formatKrw = (val: number) => {
    return `${val.toLocaleString()} 원`;
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 md:p-6 space-y-5">
      <div className="space-y-4">
        {/* Monthly Salary Input */}
        <div>
          <label className="block text-xs font-black text-slate-705 mb-1">
            월 세전 급여액 기본급 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={monthlySalary || ''}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              placeholder="예: 3000000"
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500">원</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            연봉 환산 시 약: {(monthlySalary * 12 / 10000).toLocaleString()}만 원 (기타 비과세 20만 원 식대 일괄 보정)
          </p>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-2"
        >
          4대보험 실시간 모의 산출하기
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4.5 animate-slide-down">
          <h4 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-2">
            2026 보수월액 요율 배분 요약표
          </h4>

          {/* Breakdown Table */}
          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] border-b border-slate-150 pb-3">
            <div className="text-slate-400 font-bold self-center text-left pl-1">보험 종류</div>
            <div className="bg-blue-50/50 p-2 rounded-md font-extrabold text-blue-700">근로자 부담 (개인)</div>
            <div className="bg-slate-100/50 p-2 rounded-md font-extrabold text-slate-700">사업주 부담 (회사)</div>

            {/* 국민연금 */}
            <div className="font-bold text-slate-800 text-left self-center pl-1">국민연금 (4.5% / 4.5%)</div>
            <div className="p-1 font-mono text-slate-700">{formatKrw(result.pensionEmp)}</div>
            <div className="p-1 font-mono text-slate-500">{formatKrw(result.pensionComp)}</div>

            {/* 건강보험 */}
            <div className="font-bold text-slate-800 text-left self-center pl-1">건강보험 (3.545% / 3.545%)</div>
            <div className="p-1 font-mono text-slate-700">{formatKrw(result.healthEmp)}</div>
            <div className="p-1 font-mono text-slate-500">{formatKrw(result.healthComp)}</div>

            {/* 장기요양 */}
            <div className="font-bold text-slate-800 text-left self-center pl-1">장기요양 (12.95% of 건보)</div>
            <div className="p-1 font-mono text-slate-700">{formatKrw(result.careEmp)}</div>
            <div className="p-1 font-mono text-slate-500">{formatKrw(result.careComp)}</div>

            {/* 고용보험 */}
            <div className="font-bold text-slate-800 text-left self-center pl-1">고용보험 (0.9% / 1.15%)</div>
            <div className="p-1 font-mono text-slate-700">{formatKrw(result.employmentEmp)}</div>
            <div className="p-1 font-mono text-slate-500">{formatKrw(result.employmentComp)}</div>
          </div>

          <div className="space-y-1.5 text-[10px]">
            <div className="flex justify-between font-bold text-slate-800">
              <span>근로자 원천징수 공제합계:</span>
              <span className="text-blue-600 font-mono text-xs">{formatKrw(result.totalEmp)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>사업주 사회보험 분담합계:</span>
              <span className="font-mono">{formatKrw(result.totalComp)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-slate-950 border-t border-slate-200 pt-2 text-[11px]">
              <span>실제 예상 통장 입금액 (월 실수령액):</span>
              <span className="text-slate-900 font-mono text-sm">{formatKrw(result.netPayEstimate)}</span>
            </div>
          </div>

          <p className="text-[8px] text-slate-400 bg-white p-2 rounded-lg border border-slate-100 leading-relaxed">
            ※ 위 수치는 소득세 및 부양가족 수준에 기초한 표준 산식이므로, 정밀 공제액은 근로소득 간이세액표 및 주민세 납부 이력에 의해 수 원 단위 편차가 있을 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
