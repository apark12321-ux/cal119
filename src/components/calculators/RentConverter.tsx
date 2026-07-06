import React, { useState } from 'react';

export default function RentConverter() {
  const [calcType, setCalcType] = useState<'jeonse-to-wolse' | 'wolse-to-jeonse'>('jeonse-to-wolse');
  const [conversionRate, setConversionRate] = useState<number>(5.5); // standard base rate + 2.0% approx 5.5%

  // Inputs for Jeonse -> Wolse
  const [originalJeonse, setOriginalJeonse] = useState<number>(200000000); // 200M default
  const [newDeposit, setNewDeposit] = useState<number>(50000000); // 50M post deposit

  // Inputs for Wolse -> Jeonse
  const [currentDeposit, setCurrentDeposit] = useState<number>(50000000);
  const [currentWolse, setCurrentWolse] = useState<number>(700000);

  const [result, setResult] = useState<{
    calculatedWolse?: number;
    calculatedJeonse?: number;
    reducedDeposit?: number;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    if (calcType === 'jeonse-to-wolse') {
      const reducedDeposit = Math.max(0, originalJeonse - newDeposit);
      // Monthly rent = (Reduced Deposit * conversionRate / 100) / 12
      const calculatedWolse = Math.round((reducedDeposit * (conversionRate / 100)) / 12);

      setResult({
        calculatedWolse,
        reducedDeposit,
        reason: `전세보증금을 ${originalJeonse.toLocaleString()}원에서 ${newDeposit.toLocaleString()}원으로 낮출 경우, 전환율 ${conversionRate}% 기준으로 적정 월세액은 매달 ${calculatedWolse.toLocaleString()}원입니다.`,
      });
    } else {
      // Wolse -> Jeonse conversion standard equivalents
      // Total Jeonse Value = Deposit + (Monthly rent * 12) / (Conversion Rate / 100)
      const calculatedJeonse = Math.round(currentDeposit + (currentWolse * 12) / (conversionRate / 100));

      setResult({
        calculatedJeonse,
        reason: `보증금 ${currentDeposit.toLocaleString()}원 / 월세 ${currentWolse.toLocaleString()}원 계약은 전환율 ${conversionRate}% 기준으로 전세보증금 ${calculatedJeonse.toLocaleString()}원 수준과 경제적 효율이 대등합니다.`,
      });
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        🏠 주택 전월세 전환 계산기
      </h3>

      {/* Tab select */}
      <div className="flex border-b border-zinc-250 mb-6">
        <button
          onClick={() => {
            setCalcType('jeonse-to-wolse');
            setResult(null);
          }}
          className={`flex-1 py-3 text-sm font-black text-center border-b-[3px] transition ${
            calcType === 'jeonse-to-wolse'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-zinc-450 hover:text-zinc-800'
          }`}
        >
          전세 ➔ 월세 전환
        </button>
        <button
          onClick={() => {
            setCalcType('wolse-to-jeonse');
            setResult(null);
          }}
          className={`flex-1 py-3 text-sm font-black text-center border-b-[3px] transition ${
            calcType === 'wolse-to-jeonse'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-zinc-450 hover:text-zinc-800'
          }`}
        >
          월세 ➔ 전세 환산
        </button>
      </div>

      <div className="space-y-6">
        {/* Conversion rate */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700">
              법정 전월세 전환율 설정 (%)
            </label>
            <span className="text-sm font-bold text-blue-600 font-mono">
              연 {conversionRate}%
            </span>
          </div>
          <input
            type="range"
            min="2.0"
            max="12.0"
            step="0.5"
            value={conversionRate}
            onChange={(e) => setConversionRate(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <p className="text-[10px] text-zinc-400 mt-1">
            * 주택임대차보호법 기준 한도: 한국은행 기준금리 + 대통령령 지정 요율(2.0%)
          </p>
        </div>

        {calcType === 'jeonse-to-wolse' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                기존 전세보증금액 (원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={originalJeonse || ''}
                  onChange={(e) => setOriginalJeonse(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
                />
                <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                변경할 월세 보증금액 (원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={newDeposit || ''}
                  onChange={(e) => setNewDeposit(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
                />
                <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                현재 월세 보증금액 (원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={currentDeposit || ''}
                  onChange={(e) => setCurrentDeposit(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
                />
                <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                현재 지불 소정 월세금 (원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={currentWolse || ''}
                  onChange={(e) => setCurrentWolse(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
                />
                <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 대동 요율 기준 정산하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 animate-fade-in">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 월세 / 전세 환산 분석표
          </h4>

          {/* Banner message */}
          <div className="p-4 rounded-xl mb-6 text-xs flex items-start gap-2.5 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg leading-none">🏢</span>
            <p className="leading-relaxed font-semibold">{result.reason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {calcType === 'jeonse-to-wolse' ? (
              <>
                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                  <span className="text-xs text-zinc-400 font-semibold block">감소하는 보증금 차액</span>
                  <span className="text-lg font-bold font-mono text-zinc-850">
                    {result.reducedDeposit?.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-zinc-400"> 원</span>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-xs text-center flex flex-col justify-center">
                  <span className="text-xs opacity-90 font-semibold block">지급 월적정 월세 한도</span>
                  <div>
                    <span className="text-2xl font-black font-mono">
                      {result.calculatedWolse?.toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold"> 원 / 월</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                  <span className="text-xs text-zinc-400 font-semibold block">현재 월세 환산 가치액</span>
                  <span className="text-base font-bold font-mono text-zinc-850">
                    {(currentWolse * 12).toLocaleString()} 원 / 연간 지불액
                  </span>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-xs text-center flex flex-col justify-center">
                  <span className="text-xs opacity-90 font-semibold block">100% 무월세 전세전환액 대동한계</span>
                  <div>
                    <span className="text-xl font-black font-mono">
                      {result.calculatedJeonse?.toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold"> 원</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
