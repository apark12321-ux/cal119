import React, { useState, useEffect } from 'react';

export default function PyeongConverter() {
  const [convMode, setConvMode] = useState<'pyeongToSqm' | 'sqmToPyeong'>('sqmToPyeong');
  const [inputValue, setInputValue] = useState<string>('84');
  const [result, setResult] = useState<{
    original: number;
    converted: number;
    unitFrom: string;
    unitTo: string;
    apartmentTypeDesc?: string;
  } | null>(null);

  const calculate = (valStr: string, mode: 'pyeongToSqm' | 'sqmToPyeong') => {
    const num = parseFloat(valStr);
    if (isNaN(num) || num <= 0) {
      setResult(null);
      return;
    }

    let converted = 0;
    let unitFrom = '';
    let unitTo = '';
    let apartmentTypeDesc = '';

    if (mode === 'pyeongToSqm') {
      // 1 Pyeong = 3.305785 Square Meters
      converted = Math.round(num * 3.305785 * 100) / 100;
      unitFrom = '평 (坪)';
      unitTo = '제곱미터 (㎡)';

      // Set description for common pyeong counts
      const roundedPyeong = Math.round(num);
      if (roundedPyeong === 18 || roundedPyeong === 24) {
        apartmentTypeDesc = '일반적인 소형 아파트 전용면적 혹은 소형 평형대에 속합니다 (기본 방 3, 화장실 1~2 구조).';
      } else if (roundedPyeong === 25 || roundedPyeong === 34) {
        apartmentTypeDesc = '대한민국에서 가장 수요가 높고 거래가 활발한 국민평수(전용 84㎡ 권역)의 아파트 공급형입니다.';
      } else if (roundedPyeong === 43 || roundedPyeong === 45) {
        apartmentTypeDesc = '대형 대가족 평형 수에 해당하며 넓은 방 4개 이상의 공간을 소지한 매물 크기입니다.';
      }
    } else {
      // 1 Square meter = 0.3025 Pyeong
      converted = Math.round(num * 0.3025 * 100) / 100;
      unitFrom = '제곱미터 (㎡)';
      unitTo = '평 (坪)';

      // Set description for common sqm counts
      const roundedSqm = Math.round(num);
      if (roundedSqm === 59) {
        apartmentTypeDesc = '전형적인 59타입(전용 18평) 소형 아파트입니다. 공급 면적 기준으로는 보통 24평형으로 불립니다.';
      } else if (roundedSqm === 84) {
        apartmentTypeDesc = '국보급 국민 평형인 84타입(전용 25.4평) 평수입니다. 공급 면적 기준으로는 보통 32~34평형으로 통용됩니다.';
      } else if (roundedSqm === 114) {
        apartmentTypeDesc = '고품격 대형 매물인 114타입(전용 34.5평) 중대형 아파트입니다. 공급 기준 42~45평형 범주에 들어섭니다.';
      }
    }

    setResult({
      original: num,
      converted,
      unitFrom,
      unitTo,
      apartmentTypeDesc,
    });
  };

  useEffect(() => {
    calculate(inputValue, convMode);
  }, [inputValue, convMode]);

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        📏 면적 및 양방향 변환 조건 기입
      </h3>

      <div className="space-y-6">
        {/* Toggle Mode button group */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            변환 단위 모드 설정
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setConvMode('sqmToPyeong');
                setInputValue('84');
              }}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                convMode === 'sqmToPyeong'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              ㎡ ➔ 평수 변환
            </button>
            <button
              onClick={() => {
                setConvMode('pyeongToSqm');
                setInputValue('25');
              }}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                convMode === 'pyeongToSqm'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              평수 ➔ ㎡ 변환
            </button>
          </div>
        </div>

        {/* Dynamic input field */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            치수 피수치 값 입력
          </label>
          <div className="relative">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="값을 기입해 주세요"
              className="w-full text-xl font-mono p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-4 font-bold text-zinc-500">
              {convMode === 'sqmToPyeong' ? '㎡' : '평'}
            </span>
          </div>
        </div>

        {/* Recommended presets list */}
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            실주거 아파트 주요 표준 전용 면적 빠른 프리셋
          </label>
          <div className="flex flex-wrap gap-2">
            {convMode === 'sqmToPyeong' ? (
              <>
                {[33, 59, 84, 114, 135].map((val) => (
                  <button
                    key={val}
                    onClick={() => setInputValue(val.toString())}
                    className="text-xs font-mono px-3 py-2 bg-zinc-100 hover:bg-indigo-50 dark:bg-zinc-850 dark:hover:bg-indigo-950 text-zinc-700 dark:text-zinc-300 rounded-xl transition border border-transparent hover:border-indigo-300"
                  >
                    {val}㎡
                  </button>
                ))}
              </>
            ) : (
              <>
                {[10, 18, 25, 34, 45].map((val) => (
                  <button
                    key={val}
                    onClick={() => setInputValue(val.toString())}
                    className="text-xs font-mono px-3 py-2 bg-zinc-100 hover:bg-indigo-50 dark:bg-zinc-850 dark:hover:bg-indigo-950 text-zinc-700 dark:text-zinc-300 rounded-xl transition border border-transparent hover:border-indigo-300"
                  >
                    {val}평
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Results presentation panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 양방향 치수 연산 결과
          </h4>

          {/* Large total value display */}
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow-sm mb-4 text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">
              {result.original} {result.unitFrom} 은(는)
            </span>
            <span className="text-4xl font-extrabold font-mono block mb-1 tracking-tight">
              {result.converted}
            </span>
            <span className="text-xs opacity-90 font-semibold block">
              {result.unitTo} 에 해당합니다.
            </span>
          </div>

          {/* Preset Context Box */}
          {result.apartmentTypeDesc && (
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/15 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
              <strong>💡 주거용 부동산 가이드</strong> <span className="block mt-1">{result.apartmentTypeDesc}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
