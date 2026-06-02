import React, { useState } from 'react';

export default function SeverancePay() {
  const [joinDate, setJoinDate] = useState<string>('2024-01-01');
  const [exitDate, setExitDate] = useState<string>('2025-06-30');
  const [monthlyBase, setMonthlyBase] = useState<number>(3000000); // 3M default
  const [monthlyAllowance, setMonthlyAllowance] = useState<number>(300000); // 300K default
  const [annualBonus, setAnnualBonus] = useState<number>(4000000); // 4M bonus standard
  const [annualLeavePay, setAnnualLeavePay] = useState<number>(500000); // 500K annual leave cash out

  const [result, setResult] = useState<{
    totalDays: number;
    last3MonthsDays: number;
    avgDailyWage: number;
    severanceAmount: number;
    isEligible: boolean;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    const start = new Date(joinDate);
    const end = new Date(exitDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      alert('올바른 입사일과 퇴사 지정 날짜를 기재해 주세요.');
      return;
    }

    if (end <= start) {
      alert('퇴사일은 입사일보다 더 미래의 날짜여야 합니다.');
      return;
    }

    // Total tenure calendar days
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Under 1 year check
    const isEligible = totalDays >= 365;
    let reason = '';
    if (!isEligible) {
      reason = `계속 소정근로일수 적립이 365일 미만(${totalDays}일)인 경우 법정 퇴직금 의무지급 대상에서 법령상 제외됩니다.`;
    } else {
      reason = `계속 근로기간 등 365일 기준을 상회(${totalDays}일 재직 완료)하여 안전하게 법정 퇴직금 지급 수령 대상에 해당됩니다.`;
    }

    // Calculate last 3 months days (approximately)
    // Finding exact last 3 months:
    // Subtracting 3 months from exitDate
    const last3MonthsStart = new Date(end);
    last3MonthsStart.setMonth(last3MonthsStart.getMonth() - 3);
    const last3MonthsDays = Math.ceil((end.getTime() - last3MonthsStart.getTime()) / (1000 * 60 * 60 * 24));

    // 3 months salary total base
    const monthlyTotal = monthlyBase + monthlyAllowance;
    const base3MonthsSalary = monthlyTotal * 3;

    // Proportional portions: 3/12 of bonus + 3/12 of annual leave cash out
    const bonusPortion = annualBonus * (3 / 12);
    const leavePortion = annualLeavePay * (3 / 12);

    // 1-day average wage
    const totalWageForAvg = base3MonthsSalary + bonusPortion + leavePortion;
    const avgDailyWage = Math.round((totalWageForAvg / last3MonthsDays) * 100) / 100;

    // Severance formula = Average Wage * 30 * (totalDays / 365)
    const severanceAmount = Math.round(avgDailyWage * 30 * (totalDays / 365));

    setResult({
      totalDays,
      last3MonthsDays,
      avgDailyWage,
      severanceAmount,
      isEligible,
      reason,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        💼 재직 이력 및 급여 수준 기입
      </h3>

      <div className="space-y-5">
        {/* Dates picker range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              입사일자 (근로 개시)
            </label>
            <input
              type="date"
              value={joinDate}
              onChange={(e) => setJoinDate(e.target.value)}
              className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              퇴사일자 (근로 만기)
            </label>
            <input
              type="date"
              value={exitDate}
              onChange={(e) => setExitDate(e.target.value)}
              className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200"
            />
          </div>
        </div>

        {/* Monthly Base Pay */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            기본 월급 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={monthlyBase || ''}
              onChange={(e) => setMonthlyBase(Number(e.target.value))}
              className="w-full text-base font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
        </div>

        {/* Regular Allowances */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            월별 정기 기타 수당 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={monthlyAllowance || ''}
              onChange={(e) => setMonthlyAllowance(Number(e.target.value))}
              className="w-full text-base font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
        </div>

        {/* Annual Bonuses and Leave Cashout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              최근 1년 상여금 총액 (원)
            </label>
            <div className="relative">
              <input
                type="number"
                value={annualBonus || ''}
                onChange={(e) => setAnnualBonus(Number(e.target.value))}
                className="w-full text-sm font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none text-zinc-900 dark:text-zinc-100"
              />
              <span className="absolute right-4 top-3 text-zinc-400">원</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              연차 미사용 정산수당 (원)
            </label>
            <div className="relative">
              <input
                type="number"
                value={annualLeavePay || ''}
                onChange={(e) => setAnnualLeavePay(Number(e.target.value))}
                className="w-full text-sm font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none text-zinc-900 dark:text-zinc-100"
              />
              <span className="absolute right-4 top-3 text-zinc-400">원</span>
            </div>
          </div>
        </div>

        {/* Calculate action */}
        <button
          onClick={handleCalculate}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 법정 퇴직금 정산 산출
        </button>
      </div>

      {/* Results details panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 퇴직 기금 분석 상세 결과
          </h4>

          {/* Status Alert Banner */}
          <div
            className={`p-4 rounded-xl mb-6 text-sm flex items-start gap-3 ${
              result.isEligible
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-150'
                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border border-rose-150'
            }`}
          >
            <span className="text-lg">{result.isEligible ? '🎉' : '⚠️'}</span>
            <p className="leading-relaxed">{result.reason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-sm">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">총 재직일수</span>
              <span className="text-lg font-extrabold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.totalDays}
              </span>
              <span className="text-zinc-400 font-medium"> 일</span>
              <p className="text-[11px] text-zinc-400/80 mt-1">
                ({joinDate} ~ {exitDate} 기준 정밀 계산)
              </p>
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">1일 평균임금</span>
              <span className="text-lg font-extrabold text-teal-600 dark:text-teal-400 font-mono">
                {result.avgDailyWage.toLocaleString()}
              </span>
              <span className="text-zinc-400 font-medium"> 원</span>
              <p className="text-[11px] text-zinc-400/80 mt-1">
                (직전 3개월 일수: {result.last3MonthsDays}일 기준 배정 수당 기여)
              </p>
            </div>
          </div>

          {/* Large total value display */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-6 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">수령 예상 법정 퇴직 기금액</span>
            <span className="text-3xl font-extrabold font-mono">
              {result.isEligible ? result.severanceAmount.toLocaleString() : '0'}
            </span>
            <span className="text-lg font-medium"> 원</span>
            {!result.isEligible && (
              <p className="text-[11px] opacity-75 mt-1 font-semibold">
                * 365일에 부합하지 않아 지급액이 산수 유찰됩니다.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
