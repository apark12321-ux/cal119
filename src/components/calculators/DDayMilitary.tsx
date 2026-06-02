import React, { useState } from 'react';

export default function DDayMilitary() {
  const [branch, setBranch] = useState<'army' | 'navy' | 'airforce' | 'public'>('army');
  const [enlistDateStr, setEnlistDateStr] = useState<string>('2025-05-15');

  const [result, setResult] = useState<{
    dischargeDateStr: string;
    totalDays: number;
    servedDays: number;
    leftDays: number;
    percent: number;
    statusText: string;
  } | null>(null);

  const handleCalculate = () => {
    const enlist = new Date(enlistDateStr);
    if (isNaN(enlist.getTime())) {
      alert('올바른 입대 예정 일자를 기입해 주세요.');
      return;
    }

    // Set service duration (months) standard to South Korea current military statutes
    let serviceMonths = 18;
    let branchLabel = '육군';

    if (branch === 'navy') {
      serviceMonths = 20;
      branchLabel = '해군';
    } else if (branch === 'airforce') {
      serviceMonths = 21;
      branchLabel = '공군';
    } else if (branch === 'public') {
      serviceMonths = 21;
      branchLabel = '사회복무요원';
    }

    // Exact discharge date calculator: enlist_date + serviceMonths (months) - 1 (day)
    const discharge = new Date(enlist);
    discharge.setMonth(discharge.getMonth() + serviceMonths);
    discharge.setDate(discharge.getDate() - 1);

    const dischargeDateStr = `${discharge.getFullYear()}년 ${discharge.getMonth() + 1}월 ${discharge.getDate()}일`;

    // Time calculations
    const today = new Date();
    // Clear time hours to precise calendar days
    today.setHours(0, 0, 0, 0);
    enlist.setHours(0, 0, 0, 0);
    discharge.setHours(0, 0, 0, 0);

    const totalDaysTime = discharge.getTime() - enlist.getTime();
    const totalDays = Math.ceil(totalDaysTime / (1000 * 60 * 60 * 24)) + 1; // inclusive enlist day

    let servedDaysTime = today.getTime() - enlist.getTime();
    let servedDays = Math.ceil(servedDaysTime / (1000 * 60 * 60 * 24)) + 1;

    let leftDaysTime = discharge.getTime() - today.getTime();
    let leftDays = Math.ceil(leftDaysTime / (1000 * 60 * 60 * 24));

    let percent = 0;
    let statusText = '';

    if (today < enlist) {
      // Future enlist case
      servedDays = 0;
      leftDays = totalDays;
      percent = 0;
      const ddayEnlist = Math.ceil((enlist.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      statusText = `입대 준비 상태입니다 (입대일까지 D-${ddayEnlist}일 잔여).`;
    } else if (today >= discharge) {
      // Already discharged case
      servedDays = totalDays;
      leftDays = 0;
      percent = 100;
      statusText = `축하합니다! 병역 의무를 무사히 수행하고 영예의 만기 전역(전역일 완료)을 이룩하셨습니다!`;
    } else {
      // Serving case
      percent = (servedDays / totalDays) * 100;
      percent = Math.round(percent * 10000) / 10000; // 4 decimal places for precision
      statusText = `대한민국의 든든한 등불로서 현재 열심히 성실히 국방을 복무 중이십니다! (남은 복무: D-${leftDays}일)`;
    }

    setResult({
      dischargeDateStr,
      totalDays,
      servedDays,
      leftDays,
      percent,
      statusText,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🪖 군 복무 종류 및 입영 조건 기입
      </h3>

      <div className="space-y-6">
        {/* Branch Selection */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            복무군 / 형태 종류 선택
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { id: 'army', label: '🚀 육군/해병' },
              { id: 'navy', label: '🛶 해군' },
              { id: 'airforce', label: '🛩️ 공군' },
              { id: 'public', label: '🏢 사회복무' },
            ].map((br) => (
              <button
                key={br.id}
                onClick={() => setBranch(br.id as any)}
                className={`p-3 rounded-xl border font-bold text-xs transition ${
                  branch === br.id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
                }`}
              >
                {br.label}
              </button>
            ))}
          </div>
        </div>

        {/* Enlistment Date Picker */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            호국 입대 일자 (훈련소 입소)
          </label>
          <input
            type="date"
            value={enlistDateStr}
            onChange={(e) => setEnlistDateStr(e.target.value)}
            className="w-full p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 전역예정일 및 복무 디데이 산출
        </button>
      </div>

      {/* Results Dashboard */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 복무 성취성 디데이 현황판
          </h4>

          {/* Service percentage details bar */}
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 p-6 rounded-2xl mb-6 text-center">
            <span className="text-xs text-zinc-400 block mb-1">복무 이행 완료율</span>
            <span className="text-4xl font-extrabold text-indigo-650 dark:text-indigo-400 font-mono tracking-tight leading-none block mb-3">
              {result.percent}%
            </span>

            {/* Visual Progress Bar */}
            <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mb-1 shadow-inner relative">
              <div
                style={{ width: `${result.percent}%` }}
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
              />
            </div>
            <p className="text-[11px] text-zinc-400 mt-1 font-mono">
              총 복무 기간: {result.totalDays}일 중 {result.servedDays}일 수행 완료
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">예상 영광의 전역 예정일</span>
              <span className="text-base font-extrabold text-zinc-800 dark:text-zinc-200 block">
                🏁 {result.dischargeDateStr}
              </span>
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center">
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                📢 {result.statusText}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
