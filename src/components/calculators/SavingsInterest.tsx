import React, { useState } from 'react';

export default function SavingsInterest() {
  const [productType, setProductType] = useState<'deposit' | 'savings'>('deposit'); // deposit = 예금, savings = 적금
  const [amount, setAmount] = useState<number>(10000000); // 10 million KRW default
  const [months, setMonths] = useState<number>(12);
  const [interestRate, setInterestRate] = useState<number>(3.5);
  const [calcType, setCalcType] = useState<'simple' | 'compound'>('simple'); // simple = 단리, compound = 복리
  const [taxType, setTaxType] = useState<'normal' | 'preferential' | 'free'>('normal'); // normal = 15.4%, preferential = 1.4%, free = 0%

  const [result, setResult] = useState<{
    principal: number;
    interestBeforeTax: number;
    taxAmount: number;
    netInterest: number;
    totalAmount: number;
    taxRateText: string;
  } | null>(null);

  const handleCalculate = () => {
    let interestBeforeTax = 0;
    let principal = 0;

    if (productType === 'deposit') {
      // 정기 예금 - Deposit (One-time lump sum)
      principal = amount;
      const years = months / 12;
      if (calcType === 'simple') {
        interestBeforeTax = principal * (interestRate / 100) * years;
      } else {
        // Compound interest (monthly compound generally, but 연복리 compound annually is standard)
        interestBeforeTax = principal * (Math.pow(1 + (interestRate / 100), years)) - principal;
      }
    } else {
      // 정기 적금 - Savings (Monthly installment)
      principal = amount * months;
      if (calcType === 'simple') {
        // Simple monthly savings interest
        // Formula: monthly_payout * sum of (1 to months * rate / 12)
        // Which translates to: monthly_payout * rate/12/100 * [months * (months + 1) / 2]
        interestBeforeTax = amount * (interestRate / 100 / 12) * (months * (months + 1) / 2);
      } else {
        // Daily/month cumulative compound savings calculator
        // S = P * (1 + r)^n / r * (1+r) - P ... but commonly:
        // Monthly compound interest formula for savings:
        let total = 0;
        const monthlyRate = interestRate / 100 / 12;
        for (let i = 1; i <= months; i++) {
          total = (total + amount) * (1 + monthlyRate);
        }
        interestBeforeTax = total - principal;
      }
    }

    // Tax calculation
    let taxRate = 0.154; // default normal
    let taxRateText = '일반과세 (15.4%)';
    if (taxType === 'preferential') {
      taxRate = 0.014;
      taxRateText = '세금우대 (1.4% 조합원 등)';
    } else if (taxType === 'free') {
      taxRate = 0;
      taxRateText = '비과세 (0% 만 65세 이상 등)';
    }

    const taxAmount = interestBeforeTax * taxRate;
    const netInterest = interestBeforeTax - taxAmount;
    const totalAmount = principal + netInterest;

    setResult({
      principal,
      interestBeforeTax: Math.round(interestBeforeTax),
      taxAmount: Math.round(taxAmount),
      netInterest: Math.round(netInterest),
      totalAmount: Math.round(totalAmount),
      taxRateText,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        💰 예/적금 상품 조건 기입
      </h3>

      <div className="space-y-6">
        {/* Product Type (Deposit vs. Savings) */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            상품 구분
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setProductType('deposit')}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                productType === 'deposit'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              💵 정기 예금 (목돈 굴리기)
            </button>
            <button
              onClick={() => setProductType('savings')}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                productType === 'savings'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              🐷 정기 적금 (목돈 만들기)
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 font-sans">
            {productType === 'deposit' ? '예치 원금 총액' : '매월 적립액'} (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          {/* Presets */}
          <div className="flex flex-wrap gap-2 mt-2">
            {productType === 'deposit' ? (
              <>
                <button onClick={() => setAmount(1000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400">1백만원</button>
                <button onClick={() => setAmount(10000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400">1천만원</button>
                <button onClick={() => setAmount(50000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400">5천만원</button>
                <button onClick={() => setAmount(amount + 5000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-500 font-mono">+500만</button>
              </>
            ) : (
              <>
                <button onClick={() => setAmount(100000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">10만</button>
                <button onClick={() => setAmount(500000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">50만</button>
                <button onClick={() => setAmount(1000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 font-mono">100만</button>
                <button onClick={() => setAmount(amount + 10000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-500 font-mono">+1만</button>
              </>
            )}
          </div>
        </div>

        {/* Period (Months) Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              저축 기간 (만기 개월 수)
            </label>
            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400 font-mono">
              {months}개월 {months >= 12 && `(${Math.floor(months / 12)}년)`}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="120"
            step="1"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-zinc-400 mt-1 font-mono">
            <span>1개월</span>
            <span>1년(12)</span>
            <span>3년(36)</span>
            <span>5년(60)</span>
            <span>10년(120)</span>
          </div>
        </div>

        {/* Interest Rate */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            연 이자율 (%)
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              value={interestRate || ''}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              placeholder="예: 3.5"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-zinc-900 dark:text-zinc-100 animate-none"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-bold font-mono">%</span>
          </div>
        </div>

        {/* Math Calculation Method & Tax Rate Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              이자 단복리 종류
            </label>
            <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl gap-1">
              <button
                onClick={() => setCalcType('simple')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  calcType === 'simple'
                    ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700'
                }`}
              >
                단리
              </button>
              <button
                onClick={() => setCalcType('compound')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  calcType === 'compound'
                    ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700'
                }`}
              >
                연복리
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              이자소득세 감면 구분
            </label>
            <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl gap-1">
              <button
                onClick={() => setTaxType('normal')}
                className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition ${
                  taxType === 'normal'
                    ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700'
                }`}
              >
                일반(15.4%)
              </button>
              <button
                onClick={() => setTaxType('preferential')}
                className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition ${
                  taxType === 'preferential'
                    ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700'
                }`}
              >
                우대(1.4%)
              </button>
              <button
                onClick={() => setTaxType('free')}
                className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition ${
                  taxType === 'free'
                    ? 'bg-white dark:bg-zinc-800 text-amber-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700'
                }`}
              >
                비과세(0%)
              </button>
            </div>
          </div>
        </div>

        {/* Calculation Trigger */}
        <button
          onClick={handleCalculate}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 세후 이자 만기환급 계산
        </button>
      </div>

      {/* Result presentation dashboard */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 이자 수익률 종합 고지
          </h4>

          <div className="space-y-4">
            {/* Total Principal block */}
            <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 text-sm">
              <span className="font-semibold text-zinc-500">총 저축 납입금액</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono text-base">
                {result.principal.toLocaleString()}원
              </span>
            </div>

            {/* Interest Before Tax block */}
            <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 text-sm">
              <span className="font-semibold text-zinc-500">지급 이자 (세전)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono text-base">
                {result.interestBeforeTax.toLocaleString()}원
              </span>
            </div>

            {/* Income Tax block */}
            <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 text-sm">
              <span className="font-semibold text-zinc-400">
                이자소득세 공제 <span className="text-[11px] text-zinc-400">({result.taxRateText})</span>
              </span>
              <span className="font-bold text-rose-500 dark:text-rose-400 font-mono text-base">
                -{result.taxAmount.toLocaleString()}원
              </span>
            </div>

            {/* Net interest after tax */}
            <div className="flex justify-between items-center p-4 bg-amber-50/50 dark:bg-amber-950/10 rounded-xl border border-amber-100/50 text-sm">
              <span className="font-bold text-amber-700 dark:text-amber-400">순수 입금 세후 이자</span>
              <span className="font-extrabold text-amber-600 dark:text-amber-300 font-mono text-lg">
                {result.netInterest.toLocaleString()}원
              </span>
            </div>

            {/* Final aggregate visual total */}
            <div className="bg-gradient-to-r from-amber-600 to-yellow-600 text-white rounded-xl p-5 shadow-sm text-center">
              <span className="text-xs opacity-90 font-semibold block mb-1">
                만기 수령 원리금 (원금 + 세후이자)
              </span>
              <span className="text-3xl font-extrabold font-mono">
                {result.totalAmount.toLocaleString()}
              </span>
              <span className="text-lg font-medium"> 원</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
