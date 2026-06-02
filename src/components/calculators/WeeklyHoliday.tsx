import React, { useState } from 'react';

export default function WeeklyHoliday() {
  const [hourlyWage, setHourlyWage] = useState<number>(10030); // 2025/2026 min wage standard
  const [weeklyHours, setWeeklyHours] = useState<number>(40);
  const [isAttendAll, setIsAttendAll] = useState<boolean>(true);
  const [result, setResult] = useState<{
    holidayHours: number;
    allowance: number;
    weeklyBasePay: number;
    totalWeeklyPay: number;
    isEligible: boolean;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    // If working hours are less than 15, no weekly holiday allowance
    if (weeklyHours < 15) {
      const basePay = weeklyHours * hourlyWage;
      setResult({
        holidayHours: 0,
        allowance: 0,
        weeklyBasePay: basePay,
        totalWeeklyPay: basePay,
        isEligible: false,
        reason: '주 소정 근로시간이 15시간 미만인 경우 주휴수당 지급 대상에서 제외됩니다 (초단시간 근로자).',
      });
      return;
    }

    if (!isAttendAll) {
      const basePay = weeklyHours * hourlyWage;
      setResult({
        holidayHours: 0,
        allowance: 0,
        weeklyBasePay: basePay,
        totalWeeklyPay: basePay,
        isEligible: false,
        reason: '이번 주 약속한 소정 근로일에 정상 출근(개근)하지 않았으므로 주휴수당이 발생하지 않습니다.',
      });
      return;
    }

    // Standard weekly holiday allowance calculation
    // Max weekly hours for holiday allowance ratio standard is 40 hours.
    const cappedHours = Math.min(weeklyHours, 40);
    const holidayHours = (cappedHours / 40) * 8;
    const allowance = Math.round(holidayHours * hourlyWage);
    const weeklyBasePay = weeklyHours * hourlyWage;
    const totalWeeklyPay = weeklyBasePay + allowance;

    setResult({
      holidayHours: Math.round(holidayHours * 100) / 100,
      allowance,
      weeklyBasePay,
      totalWeeklyPay,
      isEligible: true,
      reason: '축하합니다! 주 15시간 이상 개근 조건을 만족하여 유급 주휴일 수당이 발생합니다.',
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        💼 임금 입력을 시작하세요
      </h3>

      <div className="space-y-6">
        {/* Hourly Wage Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            시급 입력 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={hourlyWage || ''}
              onChange={(e) => setHourlyWage(Number(e.target.value))}
              placeholder="예: 10030"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap gap-2 mt-2">
            <button
              onClick={() => setHourlyWage(10030)}
              className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition"
            >
              2025/2026 최저임금 (10,030원)
            </button>
            <button
              onClick={() => setHourlyWage(hourlyWage + 1000)}
              className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition"
            >
              +1,000원
            </button>
            <button
              onClick={() => setHourlyWage(hourlyWage + 5000)}
              className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition"
            >
              +5,000원
            </button>
          </div>
        </div>

        {/* Weekly Working Hours */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              일주일 총 근로시간
            </label>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              주 {weeklyHours}시간
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="52"
            step="1"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-zinc-400 mt-1 font-mono">
            <span>1시간</span>
            <span>15시간 (하한선)</span>
            <span>40시간 (주휴한도)</span>
            <span>52시간</span>
          </div>
          {/* Quick Hour Buttons */}
          <div className="flex flex-wrap gap-2 mt-2">
            {[14, 15, 20, 30, 40].map((h) => (
              <button
                key={h}
                onClick={() => setWeeklyHours(h)}
                className={`text-xs px-3 py-1.5 rounded-lg transition ${
                  weeklyHours === h
                    ? 'bg-emerald-500 text-white'
                    : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                주 {h}시간
              </button>
            ))}
          </div>
        </div>

        {/* Attendance Checkbox */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-start gap-3">
          <input
            type="checkbox"
            id="attend-check"
            checked={isAttendAll}
            onChange={(e) => setIsAttendAll(e.target.checked)}
            className="mt-1 h-5 w-5 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-500"
          />
          <label htmlFor="attend-check" className="text-sm cursor-pointer select-none">
            <span className="font-semibold block text-zinc-800 dark:text-zinc-200">
              소정근로일 개근 여부
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              계약된 모든 근무일에 결근 없이 정상 출근했다면 체크해 주세요 (지각/조퇴 포함).
            </span>
          </label>
        </div>

        {/* Calculate Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 주휴수당 즉시 산출하기
        </button>
      </div>

      {/* Results View */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            🔍 수당 산출 결과 분석
          </h4>

          {/* Alert Status Banner */}
          <div
            className={`p-4 rounded-xl mb-6 text-sm flex items-start gap-3 ${
              result.isEligible
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-150 dark:border-emerald-900/50'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-150 dark:border-amber-900/50'
            }`}
          >
            <span className="text-lg">{result.isEligible ? '🎉' : '⚠️'}</span>
            <p className="leading-relaxed">{result.reason}</p>
          </div>

          {/* Numeric breakdown dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-semibold text-zinc-400 block mb-1">기본 근로 주급</span>
              <span className="text-2xl font-bold font-mono text-zinc-800 dark:text-zinc-200">
                {result.weeklyBasePay.toLocaleString()}
              </span>
              <span className="text-sm font-medium text-zinc-400"> 원</span>
              <p className="text-xs text-zinc-400/80 mt-1">
                (시급 {hourlyWage.toLocaleString()}원 × {weeklyHours}시간)
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-semibold text-emerald-500 block mb-1">예상 주휴수당</span>
              <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {result.allowance.toLocaleString()}
              </span>
              <span className="text-sm font-medium text-emerald-500"> 원</span>
              <p className="text-xs text-zinc-400/80 mt-1">
                (유급 주휴 시간: {result.holidayHours}시간 인정됨)
              </p>
            </div>
          </div>

          {/* Final summation banner */}
          <div className="mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">주휴수당 포함 1주 예상 총급여</span>
            <span className="text-3xl font-extrabold font-mono">
              {result.totalWeeklyPay.toLocaleString()}
            </span>
            <span className="text-lg font-medium"> 원</span>
          </div>
        </div>
      )}
    </div>
  );
}
