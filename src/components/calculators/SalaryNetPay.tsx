import React, { useState } from 'react';

export default function SalaryNetPay() {
  const [payType, setPayType] = useState<'monthly' | 'annual'>('monthly');
  const [grossAmount, setGrossAmount] = useState<number>(3500000); // 3.5M Monthly default
  const [mealAllowance, setMealAllowance] = useState<number>(200000); // Max non-taxable meal limit in Korea
  const [dependents, setDependents] = useState<number>(1); // including current user
  const [children, setChildren] = useState<number>(0); // 20yo or younger children

  const [result, setResult] = useState<{
    salaryBeforeTax: number;
    taxableMonthly: number;
    nonTaxableMonthly: number;
    pension: number;
    health: number;
    care: number;
    employment: number;
    incomeTax: number;
    localTax: number;
    totalDeductions: number;
    netPay: number;
    netPayRatio: number;
  } | null>(null);

  const handleCalculate = () => {
    // 1. Convert to monthly values if annual
    const monthlyGross = payType === 'annual' ? Math.floor(grossAmount / 12) : grossAmount;

    // 2. Meal allowance is non-taxable (up to 200,000 KRW)
    const activeMealNonTax = Math.min(mealAllowance, 200000);
    const taxableMonthly = Math.max(0, monthlyGross - activeMealNonTax);
    const nonTaxableMonthly = activeMealNonTax + Math.max(0, mealAllowance - activeMealNonTax);

    // 3. Social Insurance Calculations (2025/2026 Korea standard rates)
    // National Pension: 4.5% of taxable income, Capped at standard upper limit
    // Max pension monthly income base is 6,170,000 KRW (Max premium: 277,650 KRW)
    // Min pension base is 390,000 KRW (Min premium: 17,550 KRW)
    let pension = 0;
    if (taxableMonthly > 0) {
      const pensionBase = Math.max(390000, Math.min(6170000, taxableMonthly));
      pension = Math.floor((pensionBase * 0.045) / 10) * 10;
    }

    // Health Insurance: 3.54% of taxable income
    const health = Math.floor((taxableMonthly * 0.0354) / 10) * 10;

    // Long Term Care: 12.95% of Health premium
    const care = Math.floor((health * 0.1295) / 10) * 10;

    // Employment Insurance: 0.9% of taxable income
    const employment = Math.floor((taxableMonthly * 0.009) / 10) * 10;

    // 4. Income Tax approximation based on National Tax simplified table
    // Base scale model
    let baseTax = 0;
    if (taxableMonthly < 1500000) {
      baseTax = 0;
    } else if (taxableMonthly < 2500000) {
      baseTax = (taxableMonthly - 1500000) * 0.03;
    } else if (taxableMonthly < 4000000) {
      baseTax = 30000 + (taxableMonthly - 2500000) * 0.12;
    } else if (taxableMonthly < 7000000) {
      baseTax = 210000 + (taxableMonthly - 4000000) * 0.18;
    } else if (taxableMonthly < 10000000) {
      baseTax = 750000 + (taxableMonthly - 7000000) * 0.28;
    } else {
      baseTax = 1590000 + (taxableMonthly - 10000000) * 0.38;
    }

    // Adjusting for dependents and children
    const familySize = dependents + children;
    const adjustFactor = Math.max(0.2, 1.0 - (familySize - 1) * 0.12 - children * 0.1);
    const incomeTax = Math.floor((baseTax * adjustFactor) / 10) * 10;

    // Local Income Tax: 10% of income tax
    const localTax = Math.floor((incomeTax * 0.1) / 10) * 10;

    // 5. Grand Totals
    const totalDeductions = pension + health + care + employment + incomeTax + localTax;
    const netPay = monthlyGross - totalDeductions;
    const netPayRatio = grossAmount > 0 ? Math.round((netPay / monthlyGross) * 1000) / 10 : 0;

    setResult({
      salaryBeforeTax: monthlyGross,
      taxableMonthly,
      nonTaxableMonthly,
      pension,
      health,
      care,
      employment,
      incomeTax,
      localTax,
      totalDeductions,
      netPay,
      netPayRatio,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        💵 급여 기준 소득조건 기입
      </h3>

      <div className="space-y-6">
        {/* Togglepay scale */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            지급 기간 단위
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setPayType('monthly');
                setGrossAmount(3500000);
              }}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                payType === 'monthly'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              🗓️ 월급 기준
            </button>
            <button
              onClick={() => {
                setPayType('annual');
                setGrossAmount(45000000);
              }}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                payType === 'annual'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              🎓 연봉 기준
            </button>
          </div>
        </div>

        {/* Base Gross Amount */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            {payType === 'monthly' ? '세전 기본 월급' : '세전 기본 연봉'} (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={grossAmount || ''}
              onChange={(e) => setGrossAmount(Number(e.target.value))}
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          {/* Quick presets */}
          <div className="flex flex-wrap gap-2 mt-2">
            {payType === 'monthly' ? (
              <>
                <button onClick={() => setGrossAmount(2500000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">250만</button>
                <button onClick={() => setGrossAmount(3500000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">350만</button>
                <button onClick={() => setGrossAmount(5000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono font-bold">500만</button>
                <button onClick={() => setGrossAmount(grossAmount + 500000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 text-zinc-500 rounded-lg font-mono">+50만</button>
              </>
            ) : (
              <>
                <button onClick={() => setGrossAmount(30000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">3천만</button>
                <button onClick={() => setGrossAmount(50000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">5천만</button>
                <button onClick={() => setGrossAmount(80000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-bold font-mono">8천만</button>
                <button onClick={() => setGrossAmount(grossAmount + 5000005)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 text-zinc-500 rounded-lg font-mono">+500만</button>
              </>
            )}
          </div>
        </div>

        {/* Meal allowance non taxable toggle/slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              월 비과세 식비 급여 부분
            </label>
            <span className="text-sm font-mono text-zinc-500 font-bold">
              {mealAllowance.toLocaleString()}원
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="300000"
            step="50000"
            value={mealAllowance}
            onChange={(e) => setMealAllowance(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-zinc-400 font-mono mt-1">
            <span>0%</span>
            <span>10만</span>
            <span>20만 (법정한도)</span>
            <span>30만</span>
          </div>
        </div>

        {/* Family and children counts */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              부양 가족 수 <span className="text-[10px] text-zinc-400">(본인포함)</span>
            </label>
            <div className="flex items-center bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setDependents(Math.max(1, dependents - 1))}
                className="px-4 py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold"
              >
                -
              </button>
              <span className="flex-1 text-center font-mono font-bold text-zinc-800 dark:text-zinc-200">
                {dependents}명
              </span>
              <button
                onClick={() => setDependents(Math.min(15, dependents + 1))}
                className="px-4 py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              20세이하 자녀 수
            </label>
            <div className="flex items-center bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setChildren(Math.max(0, children - 1))}
                className="px-4 py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold"
              >
                -
              </button>
              <span className="flex-1 text-center font-mono font-bold text-zinc-800 dark:text-zinc-200">
                {children}명
              </span>
              <button
                onClick={() => setChildren(Math.min(10, children + 1))}
                className="px-4 py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Calculate button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 실수령 비율 정밀 시뮬레이션
        </button>
      </div>

      {/* Result Dashboard */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 공제액 상세 부과표 및 실수령액
          </h4>

          {/* Large total net payout */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-6 shadow-sm mb-6 text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">
              월간 최종 실수령액 (세후 수령액)
            </span>
            <span className="text-[32px] font-extrabold font-mono tracking-tight leading-none block mb-1">
              {result.netPay.toLocaleString()}
            </span>
            <span className="text-xs opacity-75 font-semibold">
              원 (실지급 비율: 약 {result.netPayRatio}% 수준)
            </span>
          </div>

          <div className="space-y-3">
            {/* Table Header */}
            <div className="flex justify-between text-xs font-bold text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <span>기금 공제 세부 내역</span>
              <span>월별 공제 세금 (원)</span>
            </div>

            {/* National Pension */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">국민연금 (4.5%)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.pension.toLocaleString()}원
              </span>
            </div>

            {/* Health insurance */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">건강보험 (3.54%)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.health.toLocaleString()}원
              </span>
            </div>

            {/* Long-term care */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">장기요양보험 (건보의 12.95%)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.care.toLocaleString()}원
              </span>
            </div>

            {/* Employment insurance */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">고용보험 (0.9%)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.employment.toLocaleString()}원
              </span>
            </div>

            {/* Income tax */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">근로소득세 (간이세액 조견)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.incomeTax.toLocaleString()}원
              </span>
            </div>

            {/* Local income tax */}
            <div className="flex justify-between items-center text-sm py-1">
              <span className="text-zinc-600 dark:text-zinc-400">지방소득세 (소득세의 10%)</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.localTax.toLocaleString()}원
              </span>
            </div>

            <hr className="border-zinc-100 dark:border-zinc-800 my-2" />

            {/* Total deductions summary */}
            <div className="flex justify-between items-center text-sm font-bold text-rose-500 py-1">
              <span>총 공제 합산 세전금 합</span>
              <span className="font-mono">
                -{result.totalDeductions.toLocaleString()}원
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
