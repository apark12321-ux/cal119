import React, { useState } from 'react';

export default function StressDSR() {
  const [annualIncome, setAnnualIncome] = useState<number>(50000000); // 50 million KRW
  const [existingAnnualDebt, setExistingAnnualDebt] = useState<number>(10000000); // 10 million KRW
  const [newLoanAmount, setNewLoanAmount] = useState<number>(300000000); // 300 million KRW
  const [baseRate, setBaseRate] = useState<number>(4.2); // 4.2%
  const [periodYears, setPeriodYears] = useState<number>(30); // 30 years
  const [stressStage, setStressStage] = useState<number>(2); // Stage 2 (+0.75%) by default in 2026

  const [result, setResult] = useState<{
    standardRate: number;
    stressedRate: number;
    standardNewAnnual: number;
    stressedNewAnnual: number;
    standardDsr: number;
    stressedDsr: number;
    isPassStandard: boolean;
    isPassStressed: boolean;
    stressAddon: number;
  } | null>(null);

  const calculateDSR = () => {
    // Determine stress rate add-on based on stages
    let stressAddon = 0.75;
    if (stressStage === 1) stressAddon = 0.35;
    if (stressStage === 2) stressAddon = 0.75;
    if (stressStage === 3) stressAddon = 1.20;

    const stdRate = baseRate / 100;
    const strRate = (baseRate + stressAddon) / 100;

    // Monthly interest rates
    const stdMonthlyFilter = stdRate / 12;
    const strMonthlyFilter = strRate / 12;
    const totalMonths = periodYears * 12;

    // Monthly payment formula
    let standardMonthlyPayment = 0;
    let stressedMonthlyPayment = 0;

    if (stdMonthlyFilter > 0) {
      standardMonthlyPayment =
        (newLoanAmount * stdMonthlyFilter * Math.pow(1 + stdMonthlyFilter, totalMonths)) /
        (Math.pow(1 + stdMonthlyFilter, totalMonths) - 1);
    } else {
      standardMonthlyPayment = newLoanAmount / totalMonths;
    }

    if (strMonthlyFilter > 0) {
      stressedMonthlyPayment =
        (newLoanAmount * strMonthlyFilter * Math.pow(1 + strMonthlyFilter, totalMonths)) /
        (Math.pow(1 + strMonthlyFilter, totalMonths) - 1);
    } else {
      stressedMonthlyPayment = newLoanAmount / totalMonths;
    }

    const standardNewAnnual = Math.round(standardMonthlyPayment * 12);
    const stressedNewAnnual = Math.round(stressedMonthlyPayment * 12);

    const standardTotalAnnualRepayment = existingAnnualDebt + standardNewAnnual;
    const stressedTotalAnnualRepayment = existingAnnualDebt + stressedNewAnnual;

    const standardDsr = incomePercentage(standardTotalAnnualRepayment, annualIncome);
    const stressedDsr = incomePercentage(stressedTotalAnnualRepayment, annualIncome);

    setResult({
      standardRate: baseRate,
      stressedRate: Number((baseRate + stressAddon).toFixed(2)),
      standardNewAnnual,
      stressedNewAnnual,
      standardDsr,
      stressedDsr,
      isPassStandard: standardDsr <= 40,
      isPassStressed: stressedDsr <= 40,
      stressAddon
    });
  };

  const incomePercentage = (val: number, income: number) => {
    if (income <= 0) return 0;
    return Number(((val / income) * 100).toFixed(2));
  };

  const formatKrw = (val: number) => {
    if (val >= 100000000) {
      const eok = Math.floor(val / 100000000);
      const man = Math.round((val % 100000000) / 10000);
      return `${eok}억 ${man > 0 ? man + '만' : ''} 원`;
    }
    return `${Math.round(val / 10000).toLocaleString()}만 원`;
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏦 금융권 스트레스 DSR 진단 기입
      </h3>

      <div className="space-y-6">
        {/* Annual Income */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            본인 연소득 (세전 연간 총 소득금액)
          </label>
          <div className="relative">
            <input
              type="number"
              value={annualIncome || ''}
              onChange={(e) => setAnnualIncome(Number(e.target.value))}
              placeholder="예: 50000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">환산 단위: {formatKrw(annualIncome)}</p>
        </div>

        {/* Existing Annual Debt */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            타 대출 연간 보유 부채 원리금 상환액
          </label>
          <div className="relative">
            <input
              type="number"
              value={existingAnnualDebt || ''}
              onChange={(e) => setExistingAnnualDebt(Number(e.target.value))}
              placeholder="예: 10000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">환산 단위: {formatKrw(existingAnnualDebt)}</p>
        </div>

        {/* New Loan Amount */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            신규 신청 예정 주택담보대출 금액
          </label>
          <div className="relative">
            <input
              type="number"
              value={newLoanAmount || ''}
              onChange={(e) => setNewLoanAmount(Number(e.target.value))}
              placeholder="예: 300000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium font-mono">원</span>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">환산 단위: {formatKrw(newLoanAmount)}</p>
        </div>

        {/* Grid for Rate & Period */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              주담대 기본 금리 (%)
            </label>
            <input
              type="number"
              step="0.01"
              value={baseRate || ''}
              onChange={(e) => setBaseRate(Number(e.target.value))}
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              상환 약정 만기 (년)
            </label>
            <input
              type="number"
              value={periodYears || ''}
              onChange={(e) => setPeriodYears(Number(e.target.value))}
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Stress DSR Stage Selection */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            스트레스 DSR 규제 적용 단계
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '1단계 (+0.35%)', num: 1 },
              { label: '2단계 (+0.75%)', num: 2 },
              { label: '3단계 (+1.20%)', num: 3 }
            ].map((stg) => (
              <button
                key={stg.num}
                type="button"
                onClick={() => setStressStage(stg.num)}
                className={`py-3 text-xs font-bold rounded-xl border transition ${
                  stressStage === stg.num
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                {stg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form action */}
        <button
          type="button"
          onClick={calculateDSR}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 스트레스 DSR 종합 진단 산출
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800 space-y-6 animate-slide-down">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center justify-between">
            <span>DSR 시뮬레이션 진단 결과</span>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded-lg">
              규제 가산 금리: +{result.stressAddon}%
            </span>
          </h4>

          {/* Side by side cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
            <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block mb-2">기본 DSR (가산 미적용)</span>
              <span className={`text-2xl font-extrabold block ${result.standardDsr > 40 ? 'text-red-500' : 'text-zinc-850 dark:text-zinc-100'}`}>
                {result.standardDsr} %
              </span>
              <span className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full mt-3 ${
                result.isPassStandard ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-red-50 dark:bg-red-950/20 text-red-600'
              }`}>
                {result.isPassStandard ? '규제 만족 (40% 이하)' : '한도 초과 (40% 초과근)'}
              </span>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block mb-2 font-black">스트레스 DSR (조정 한도)</span>
              <span className={`text-2xl font-extrabold block ${result.stressedDsr > 40 ? 'text-red-600 font-black' : 'text-indigo-600 dark:text-indigo-400'}`}>
                {result.stressedDsr} %
              </span>
              <span className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full mt-3 ${
                result.isPassStressed ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-red-50 dark:bg-red-950/20 text-red-600'
              }`}>
                {result.isPassStressed ? '규제 만족 (40% 이하)' : '한도 초과 (우려 상태)'}
              </span>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between items-center py-2.5 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-650 dark:text-zinc-400">연소득 대비 타 부채 상환금의 비율</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">
                {incomePercentage(existingAnnualDebt, annualIncome)} %
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-650 dark:text-zinc-400">신규 주담대 예상 원리금 (가산 전)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">{formatKrw(result.standardNewAnnual)}</span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-zinc-100 dark:border-zinc-855 text-indigo-600 dark:text-indigo-400">
              <span className="font-semibold">신규 주담대 예상 원리금 (스트레스 가산 적용)</span>
              <span className="font-bold font-mono">{formatKrw(result.stressedNewAnnual)}</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl text-xs leading-relaxed font-bold ${
            result.isPassStressed
              ? 'bg-emerald-50 dark:bg-emerald-950/10 text-emerald-800 dark:text-emerald-350 border border-emerald-150 dark:border-emerald-900/30'
              : 'bg-red-50 dark:bg-red-950/10 text-red-800 dark:text-red-350 border border-red-150 dark:border-red-900/30'
          }`}>
            👉 {result.isPassStressed
              ? '가상 가산 금리를 적용하더라도 DSR 상한선인 40% 규제 한도 내에 안착하므로 주택 대출 심사에 무난히 가결될 가능성이 높습니다.'
              : '스트레스 가산 시 40% 한도 초과 상태이므로 대출 승인이 거절되거나 감액 조치될 확률이 매우 높습니다. 대출 신청액 자체를 낮추거나 약정 기간을 늘려 월 부담을 감쇄시키십시오.'}
          </div>
        </div>
      )}
    </div>
  );
}
