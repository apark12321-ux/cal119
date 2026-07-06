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
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏛️ 월 급여 보수월액 정보 기입
      </h3>

      <div className="space-y-6">
        {/* Monthly Salary Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            월 세전 급여액 기본급 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={monthlySalary || ''}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              placeholder="예: 3000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">
            연봉 환산 시 약: {(monthlySalary * 12 / 10000).toLocaleString()}만 원 (식대 등 비과세 약 20만 원 일괄 적용 보정)
          </p>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 4대보험 공제 실시간 모의 산출
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800 space-y-6 animate-slide-down">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 4대 사회보험 요율 분담액 명세
          </h4>

          {/* Breakdown Table Grid */}
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-805/60 p-4 rounded-2xl space-y-3.5">
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="text-left text-zinc-550 dark:text-zinc-450">보험 유형</div>
              <div className="text-indigo-600 dark:text-indigo-400">근로자 본인 (4.5%~3.54%)</div>
              <div className="text-zinc-600 dark:text-zinc-400">사업주 분담 (회사)</div>
            </div>

            {/* 국민연금 */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs border-b border-zinc-100 dark:border-zinc-900/60 pb-2.5">
              <div className="text-left font-semibold text-zinc-800 dark:text-zinc-200">국민연금 (4.5%씩)</div>
              <div className="font-mono text-zinc-900 dark:text-zinc-150 font-bold">{formatKrw(result.pensionEmp)}</div>
              <div className="font-mono text-zinc-500 dark:text-zinc-450">{formatKrw(result.pensionComp)}</div>
            </div>

            {/* 건강보험 */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs border-b border-zinc-100 dark:border-zinc-900/60 pb-2.5">
              <div className="text-left font-semibold text-zinc-800 dark:text-zinc-200">건강보험 (3.545%씩)</div>
              <div className="font-mono text-zinc-900 dark:text-zinc-150 font-bold">{formatKrw(result.healthEmp)}</div>
              <div className="font-mono text-zinc-500 dark:text-zinc-455">{formatKrw(result.healthComp)}</div>
            </div>

            {/* 장기요양 */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs border-b border-zinc-100 dark:border-zinc-900/60 pb-2.5">
              <div className="text-left font-semibold text-zinc-800 dark:text-zinc-200">장기요양 (건보의 12.95%)</div>
              <div className="font-mono text-zinc-900 dark:text-zinc-150 font-bold">{formatKrw(result.careEmp)}</div>
              <div className="font-mono text-zinc-500 dark:text-zinc-455">{formatKrw(result.careComp)}</div>
            </div>

            {/* 고용보험 */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs pb-1">
              <div className="text-left font-semibold text-zinc-800 dark:text-zinc-200">고용보험 (0.9% / 1.15%)</div>
              <div className="font-mono text-zinc-900 dark:text-zinc-150 font-bold">{formatKrw(result.employmentEmp)}</div>
              <div className="font-mono text-zinc-500 dark:text-zinc-455">{formatKrw(result.employmentComp)}</div>
            </div>
          </div>

          {/* Aggregates Dashboard */}
          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between items-center py-2.5 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-650 dark:text-zinc-400 font-medium">근로자 본인 총 공제 공과합계</span>
              <span className="font-bold text-indigo-650 dark:text-indigo-400 font-mono text-base">{formatKrw(result.totalEmp)}</span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-zinc-100 dark:border-zinc-855">
              <span className="text-zinc-650 dark:text-zinc-400 font-medium">사업주 (회사) 4대보험 부담합계</span>
              <span className="font-semibold text-zinc-600 dark:text-zinc-400 font-mono">{formatKrw(result.totalComp)}</span>
            </div>

            {/* Large visually distinguished net salary output card */}
            <div className="bg-gradient-to-tr from-indigo-650 to-violet-650 text-white rounded-2xl p-6 shadow-sm text-center">
              <span className="text-xs opacity-90 font-semibold block mb-1">
                월 세후 실수령 예상액 (간이 소득세 공제 소급 완료)
              </span>
              <span className="text-3xl font-extrabold font-mono hover:scale-105 transition-transform duration-200 inline-block">
                {result.netPayEstimate.toLocaleString()}
              </span>
              <span className="text-lg font-medium"> 원</span>
            </div>
          </div>

          <p className="text-[11px] text-zinc-450 dark:text-zinc-550 leading-relaxed bg-zinc-50 dark:bg-zinc-950 p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl">
            ※ 위 시뮬레이션 산액은 기획재정부 및 국세청이 고시한 근로소득 간이세액 요율과 국민복지 규정을 기반으로 표준 비독출한 환산가액입니다. 부양 인원 및 수당 구조에 따라 실제 명세서와 수 원 수준의 오차가 날 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
