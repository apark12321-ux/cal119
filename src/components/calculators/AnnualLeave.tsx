import React, { useState } from 'react';

export default function AnnualLeave() {
  const [monthlySalary, setMonthlySalary] = useState<number>(3000000);
  const [unusedDays, setUnusedDays] = useState<number>(5);
  const [workYears, setWorkYears] = useState<number>(1);
  const [weeklyHours, setWeeklyHours] = useState<number>(40);
  const [result, setResult] = useState<{
    hourlyWage: number;
    dailyWage: number;
    allowance: number;
    entitledDays: number;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    // Standard Korean labor law (usually 209 hours per month for a 40-hour work week)
    // Formula for monthly standard hours: (40 hours + 8 hours holiday) * (365 / 7 / 12) = 208.57 ~ 209
    const hourlyStandard = Math.round((weeklyHours + 8) * (365 / 7 / 12) * 10) / 10 || 209;
    const hourlyWage = Math.round(monthlySalary / hourlyStandard);
    const dailyWage = Math.round(hourlyWage * 8);
    const allowance = unusedDays * dailyWage;

    // Calculate entitled leave days based on service years (근속연수)
    // Year 1: up to 11 days (1 day per month of attendance)
    // Year 2: 15 days
    // Every 2 additional years of service adds 1 day, up to a maximum of 25 days.
    let entitledDays = 15;
    if (workYears < 1) {
      entitledDays = 11;
    } else {
      const addedDays = Math.floor((workYears - 1) / 2);
      entitledDays = Math.min(25, 15 + addedDays);
    }

    setResult({
      hourlyWage,
      dailyWage,
      allowance,
      entitledDays,
      reason: `근속기간 ${workYears}년 기준 법정 발생 연차는 총 ${entitledDays}일이며, 미사용 연차 ${unusedDays}일에 대해 수령하셔야 하는 연차미사용수당은 세전 ${(allowance).toLocaleString()}원입니다.`,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        📅 연차수당 및 발생일수 계산
      </h3>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Monthly salary */}
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">
              기본 월세전급여 (원)
            </label>
            <div className="relative">
              <input
                type="number"
                value={monthlySalary || ''}
                onChange={(e) => setMonthlySalary(Number(e.target.value))}
                placeholder="예: 3000000"
                className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
            </div>
          </div>

          {/* Unused days */}
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">
              남은 미사용 연차일수 (일)
            </label>
            <div className="relative">
              <input
                type="number"
                value={unusedDays || ''}
                onChange={(e) => setUnusedDays(Number(e.target.value))}
                placeholder="예: 5"
                className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">일</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Consecutive service years */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-zinc-700">
                총 근속 기간 (연수)
              </label>
              <span className="text-sm font-bold text-blue-600 font-mono">
                {workYears < 1 ? '1년 미만 신입' : `${workYears}년 근무`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="25"
              step="1"
              value={workYears}
              onChange={(e) => setWorkYears(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
              <span>1년 미만</span>
              <span>1년차 (15일)</span>
              <span>10년차 (19일)</span>
              <span>25년차+ (25일 한도)</span>
            </div>
          </div>

          {/* Weekly working hours */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-zinc-700">
                주 소정 근로시간 (209 기준 보정)
              </label>
              <span className="text-sm font-bold text-blue-600 font-mono">
                주 {weeklyHours}시간
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="40"
              step="5"
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 연차수당 및 잔여액 즉시 정산
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 수당 산출 결과 보고서
          </h4>

          {/* Status banner */}
          <div className="p-4 rounded-xl mb-6 text-xs flex items-start gap-2.5 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg leading-none">📋</span>
            <p className="leading-relaxed font-semibold">{result.reason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-[11px] font-semibold text-zinc-400 block mb-1">통상 시급</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.hourlyWage.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 원</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-[11px] font-semibold text-zinc-400 block mb-1">1일 통상 임금 (8시간 기준)</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.dailyWage.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 원</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <span className="text-[11px] font-semibold text-zinc-400 block mb-1">법정 연차 발생 기본수</span>
              <span className="text-lg font-bold font-mono text-blue-600">
                {result.entitledDays}
              </span>
              <span className="text-xs font-semibold text-blue-500"> 일</span>
            </div>
          </div>

          <div className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">예상 연차수당 실수취 총액 (세전)</span>
            <span className="text-2xl font-black font-mono">
              {result.allowance.toLocaleString()}
            </span>
            <span className="text-base font-semibold"> 원</span>
          </div>
        </div>
      )}
    </div>
  );
}
