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

    // Monthlypayment = P * r * (1+r)^n / ((1+r)^n - 1)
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
    <div className="w-full bg-white rounded-2xl p-4 md:p-6 space-y-5">
      <div className="space-y-4">
        {/* Annual Income */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            본인 연소득 (세전 연간 소득)
          </label>
          <div className="relative">
            <input
              type="number"
              value={annualIncome || ''}
              onChange={(e) => setAnnualIncome(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500">원</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">입력값: {formatKrw(annualIncome)}</p>
        </div>

        {/* Existing Annual Debt */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            기존 보유 대출의 연간 원리금 상환액
          </label>
          <div className="relative">
            <input
              type="number"
              value={existingAnnualDebt || ''}
              onChange={(e) => setExistingAnnualDebt(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500">원</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">타 대출 원리금 상출합계: {formatKrw(existingAnnualDebt)}</p>
        </div>

        {/* New Loan Amount */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            신규 신청 예정 주택담보대출 금액
          </label>
          <div className="relative">
            <input
              type="number"
              value={newLoanAmount || ''}
              onChange={(e) => setNewLoanAmount(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500">원</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">주담대 신청금액: {formatKrw(newLoanAmount)}</p>
        </div>

        {/* Grid for Rate & Period */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              신규 대출 기본금리 (%)
            </label>
            <input
              type="number"
              step="0.01"
              value={baseRate || ''}
              onChange={(e) => setBaseRate(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              대출 상환 만기 (년)
            </label>
            <input
              type="number"
              value={periodYears || ''}
              onChange={(e) => setPeriodYears(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        {/* Stress DSR Stage Selection */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-2">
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
                className={`py-2 text-[10px] font-bold rounded-lg border transition ${
                  stressStage === stg.num
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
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
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-2"
        >
          스트레스 DSR 정밀 모의 산출하기
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3.5 animate-slide-down">
          <h4 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-2 flex items-center justify-between">
            <span>DSR 시뮬레이션 진단 결과</span>
            <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
              적용 가산: +{result.stressAddon}%
            </span>
          </h4>

          {/* Side by side cards */}
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-white p-3 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">기본 DSR (가산 미적용)</span>
              <span className={`text-md font-black block mt-1 ${result.standardDsr > 40 ? 'text-red-500' : 'text-slate-800'}`}>
                {result.standardDsr} %
              </span>
              <span className={`inline-block text-[8px] font-extrabold px-1.5 py-0.5 rounded mt-1.5 ${
                result.isPassStandard ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
                {result.isPassStandard ? '규제 만족' : '한도 초과'}
              </span>
            </div>

            <div className="bg-white p-3 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">스트레스 DSR (규제선)</span>
              <span className={`text-md font-black block mt-1 ${result.stressedDsr > 40 ? 'text-red-600' : 'text-blue-600'}`}>
                {result.stressedDsr} %
              </span>
              <span className={`inline-block text-[8px] font-extrabold px-1.5 py-0.5 rounded mt-1.5 ${
                result.isPassStressed ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
                {result.isPassStressed ? '규제 만족' : '한도 초과'}
              </span>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="text-[10px] space-y-1.5 text-slate-600 border-t border-slate-150 pt-2.5 font-sans">
            <div className="flex justify-between">
              <span>연소득 대비 기존 대출 원리금 비율:</span>
              <span className="font-bold text-slate-850">
                {incomePercentage(existingAnnualDebt, annualIncome)} %
              </span>
            </div>
            <div className="flex justify-between">
              <span>신규 주담대 예상 연간 원리금 (기본):</span>
              <span className="font-bold text-slate-850">{formatKrw(result.standardNewAnnual)}</span>
            </div>
            <div className="flex justify-between text-blue-600">
              <span>신규 주담대 예상 연간 원리금 (스트레스):</span>
              <span className="font-bold">{formatKrw(result.stressedNewAnnual)}</span>
            </div>
          </div>

          <div className={`p-2.5 rounded-lg text-[10px] leading-relaxed font-bold ${
            result.isPassStressed
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-150'
              : 'bg-red-50 text-red-800 border border-red-150'
          }`}>
            👉 {result.isPassStressed
              ? '조정대상 기준인 DSR 40% 한도 규정을 무난히 관통합니다. 자금 마련이 순조롭습니다!'
              : '스트레스 DSR이 40%를 초과하여 은행 가이드라인 한도를 초과할 확률이 매우 높습니다. 신규 대출 신청 금액을 소폭 축조 혹은 세기 조정하십시오.'}
          </div>
        </div>
      )}
    </div>
  );
}
