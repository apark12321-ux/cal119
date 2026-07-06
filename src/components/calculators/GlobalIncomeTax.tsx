import React, { useState } from 'react';

export default function GlobalIncomeTax() {
  const [grossIncome, setGrossIncome] = useState<number>(45000000); // 45M default
  const [expensePercent, setExpensePercent] = useState<number>(20); // standard expense ratio
  const [deductions, setDeductions] = useState<number>(3000000); // basic personal deduction standard
  const [result, setResult] = useState<{
    taxStandard: number;
    baseTax: number;
    bracketRate: number;
    progressiveDeduction: number;
    localTax: number;
    totalTax: number;
    netIncome: number;
  } | null>(null);

  const handleCalculate = () => {
    // 1. Calculate expense
    const calculatedExpense = grossIncome * (expensePercent / 100);
    // 2. Income Amount = Gross Income - Expenses
    const incomeAmount = grossIncome - calculatedExpense;
    // 3. Tax Standard (과세표준) = Income Amount - Deductions (cannot be less than 0)
    const taxStandard = Math.max(0, incomeAmount - deductions);

    // 4. Korean Tax Bracket calculation (2025/2026 Standard)
    let rate = 6;
    let progressiveDeduction = 0;

    if (taxStandard <= 14000000) {
      rate = 6;
      progressiveDeduction = 0;
    } else if (taxStandard <= 50000000) {
      rate = 15;
      progressiveDeduction = 1260000;
    } else if (taxStandard <= 88000000) {
      rate = 24;
      progressiveDeduction = 5760000;
    } else if (taxStandard <= 150000000) {
      rate = 35;
      progressiveDeduction = 15440000;
    } else if (taxStandard <= 300000000) {
      rate = 38;
      progressiveDeduction = 19940000;
    } else if (taxStandard <= 500000000) {
      rate = 40;
      progressiveDeduction = 25940000;
    } else if (taxStandard <= 1000000000) {
      rate = 42;
      progressiveDeduction = 35940000;
    } else {
      rate = 45;
      progressiveDeduction = 65940000;
    }

    // Calculated National Income Tax = Tax Standard * (rate/100) - progressiveDeduction
    const baseTax = Math.max(0, Math.round(taxStandard * (rate / 100) - progressiveDeduction));
    // Local tax is exactly 10% of national income tax
    const localTax = Math.round(baseTax * 0.1);
    const totalTax = baseTax + localTax;
    const netIncome = grossIncome - totalTax;

    setResult({
      taxStandard,
      baseTax,
      bracketRate: rate,
      progressiveDeduction,
      localTax,
      totalTax,
      netIncome,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        📊 종합소득세 정량 시뮬레이터
      </h3>

      <div className="space-y-6">
        {/* Gross annual income */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            연간 종합소득 총 매출액 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={grossIncome || ''}
              onChange={(e) => setGrossIncome(Number(e.target.value))}
              placeholder="예: 45000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[24000000, 36000000, 50000000, 80000000, 120000000].map((val) => (
              <button
                key={val}
                onClick={() => setGrossIncome(val)}
                className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg transition font-semibold"
              >
                {(val / 10000).toLocaleString()}만원
              </button>
            ))}
          </div>
        </div>

        {/* Expenses Ratio or percent and personal deduction */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-semibold text-zinc-700">
                필요 경비 / 소득공제율 (%)
              </label>
              <span className="text-xs font-bold text-blue-600 font-mono">
                {expensePercent}% ({ (grossIncome * expensePercent / 100).toLocaleString() }원 인정)
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={expensePercent}
              onChange={(e) => setExpensePercent(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-1">
              인적 및 기타 기본 소득공제액 (원)
            </label>
            <div className="relative">
              <input
                type="number"
                value={deductions || ''}
                onChange={(e) => setDeductions(Number(e.target.value))}
                placeholder="예: 1500000"
                className="w-full text-sm font-mono p-2 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-2.5 text-zinc-400 text-xs font-semibold">원</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">본인 기본공제 150만 원 + 부양가족 추가 공제 등</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 종합소득세 세액 산출하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 세율구간 및 납부세액 통계
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
              <span className="text-xs text-zinc-400 font-semibold block">과세 표준 금액 (소득 - 공제)</span>
              <span className="text-xl font-bold font-mono text-zinc-850">
                {result.taxStandard.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 원</span>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
              <span className="text-xs text-zinc-400 font-semibold block">적용 최고 세율 및 누진 공제</span>
              <span className="text-xl font-bold text-blue-600">
                {result.bracketRate}%
              </span>
              <span className="text-xs text-zinc-400 font-semibold ml-2">
                (누진 공제: {result.progressiveDeduction.toLocaleString()}원)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">국세 (종합소득세)</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.baseTax.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 원</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">지방세 (종합소득세의 10%)</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.localTax.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 원</span>
            </div>
          </div>

          {/* Summation banner */}
          <div className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">합산 최종 예상 세금총액</span>
            <span className="text-2xl font-black font-mono">
              {result.totalTax.toLocaleString()}
            </span>
            <span className="text-base font-semibold"> 원</span>
            <p className="text-[10px] opacity-80 mt-1">
              (세후 예상 순수 실금액: {result.netIncome.toLocaleString()}원)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
