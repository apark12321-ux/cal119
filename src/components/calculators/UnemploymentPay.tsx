import React, { useState } from 'react';

export default function UnemploymentPay() {
  const [avgSalary, setAvgSalary] = useState<number>(3000000); // Monthly average세전
  const [joinPeriod, setJoinPeriod] = useState<number>(3); // 1: <1yr, 3: 1-3yrs, 5: 3-5yrs, 10: 5-10yrs, 11: 10yrs+
  const [isOlderThan50, setIsOlderThan50] = useState<boolean>(false);
  const [weeklyHours, setWeeklyHours] = useState<number>(40);
  const [result, setResult] = useState<{
    dailyAvgWage: number;
    dailyBenefit: number;
    benefitDays: number;
    totalAmount: number;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    // 1. Calculate daily average wage: Monthly salary divided by 30
    const dailyAvgWage = avgSalary / 30;

    // 2. Base Benefit is 60% of daily average wage
    let dailyBenefitBase = dailyAvgWage * 0.6;

    // 3. Apply min/max caps based on 2026/2025 standard
    const maxLimit = 66000; // Upper limit
    // Lower limit: 80% of minimum wage * daily working hours (default 8 hours)
    const minWage2026 = 10030;
    const workHoursPerDay = Math.min(Math.round((weeklyHours / 40) * 8), 8);
    const minLimit = minWage2026 * 0.8 * workHoursPerDay;

    let finalDailyBenefit = Math.max(minLimit, Math.min(maxLimit, dailyBenefitBase));
    finalDailyBenefit = Math.round(finalDailyBenefit);

    // 4. Determine benefit payment days (소정급여일수)
    // joinPeriod keys: 0 (<1yr), 1 (1-3yrs), 2 (3-5yrs), 3 (5-10yrs), 4 (10yrs+)
    let days = 120;
    if (isOlderThan50) {
      if (joinPeriod === 0) days = 120;
      else if (joinPeriod === 1) days = 180;
      else if (joinPeriod === 2) days = 210;
      else if (joinPeriod === 3) days = 240;
      else days = 270;
    } else {
      if (joinPeriod === 0) days = 120;
      else if (joinPeriod === 1) days = 150;
      else if (joinPeriod === 2) days = 180;
      else if (joinPeriod === 3) days = 210;
      else days = 240;
    }

    const totalAmount = finalDailyBenefit * days;

    setResult({
      dailyAvgWage: Math.round(dailyAvgWage),
      dailyBenefit: finalDailyBenefit,
      benefitDays: days,
      totalAmount,
      reason: `회원님의 조건(고용보험 가입기간 및 연령) 기준으로 총 ${days}일 동안 하루 ${finalDailyBenefit.toLocaleString()}원씩 실업급여 수급을 받으실 수 있습니다.`,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        💸 실업급여 모의 계산
      </h3>

      <div className="space-y-6">
        {/* Salary Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            퇴사 직전 3개월 세전 평균 월급 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={avgSalary || ''}
              onChange={(e) => setAvgSalary(Number(e.target.value))}
              placeholder="예: 3000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[2000000, 3000000, 4000000, 5000000].map((val) => (
              <button
                key={val}
                onClick={() => setAvgSalary(val)}
                className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg transition font-semibold"
              >
                {(val / 10000).toLocaleString()}만원
              </button>
            ))}
          </div>
        </div>

        {/* Insurance period */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            고용보험 총 가입 기간 (피보험기간)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {[
              { id: 0, label: '1년 미만' },
              { id: 1, label: '1년 ~ 3년 미만' },
              { id: 2, label: '3년 ~ 5년 미만' },
              { id: 3, label: '5년 ~ 10년 미만' },
              { id: 4, label: '10년 이상' },
            ].map((period) => (
              <button
                key={period.id}
                onClick={() => setJoinPeriod(period.id)}
                className={`text-xs py-2.5 px-2 rounded-xl border font-bold transition ${
                  joinPeriod === period.id
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        {/* Age Constraint */}
        <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 flex items-start gap-3">
          <input
            type="checkbox"
            id="age-check"
            checked={isOlderThan50}
            onChange={(e) => setIsOlderThan50(e.target.checked)}
            className="mt-1 h-5 w-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
          />
          <label htmlFor="age-check" className="text-sm cursor-pointer select-none">
            <span className="font-semibold block text-zinc-800">
              퇴사일 기준 연령 만 50세 이상 혹은 장애인 여부
            </span>
            <span className="text-xs text-zinc-500">
              만 50세 이상이거나 고용보험 고시상 등록 장애인은 급여수급기간(시일)에 우대 가중이 부여됩니다.
            </span>
          </label>
        </div>

        {/* Daily working hours */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700">
              소정 1주 근로시간 (하한 한도 계산용)
            </label>
            <span className="text-sm font-bold text-blue-600 font-mono">
              주 {weeklyHours}시간 (하루 평균 {Math.min(Math.round((weeklyHours / 40) * 8), 8)}시간 기준)
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="40"
            step="5"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>

        {/* Calculate Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 실업급여 즉시 정산하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 예상 혜택 요약 분석
          </h4>

          {/* Status banner */}
          <div className="p-4 rounded-xl mb-6 text-sm flex items-start gap-3 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg">🎉</span>
            <p className="leading-relaxed font-semibold">{result.reason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">1일 평균 임금</span>
              <span className="text-xl font-bold font-mono text-zinc-850">
                {result.dailyAvgWage.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-zinc-400"> 원</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">1일 구직급여 수급액</span>
              <span className="text-xl font-bold font-mono text-blue-600">
                {result.dailyBenefit.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-blue-500"> 원 / 일</span>
              <p className="text-[10px] text-zinc-400 mt-1">
                (상한 66,000원 / 하한 {Math.round(10030 * 0.8 * Math.min(Math.round((weeklyHours / 40) * 8), 8)).toLocaleString()}원 적용)
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">최대 지급 인정 기한</span>
              <span className="text-xl font-bold font-mono text-zinc-850">
                {result.benefitDays}
              </span>
              <span className="text-xs font-medium text-zinc-400"> 일간</span>
            </div>
          </div>

          <div className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">총 예상 수급액 누계</span>
            <span className="text-3xl font-extrabold font-mono">
              {result.totalAmount.toLocaleString()}
            </span>
            <span className="text-lg font-medium"> 원</span>
          </div>
        </div>
      )}
    </div>
  );
}
