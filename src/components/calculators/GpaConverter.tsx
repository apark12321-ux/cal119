import React, { useState } from 'react';

export default function GpaConverter() {
  const [inputScale, setInputScale] = useState<'4.5' | '4.3' | '4.0'>('4.5');
  const [gpa, setGpa] = useState<number>(3.7);

  const [result, setResult] = useState<{
    gpa45: number;
    gpa43: number;
    gpa40: number;
    percentile: number;
    gradeText: string;
  } | null>(null);

  const handleCalculate = () => {
    // Standardize GPA to a ratio [0.0 - 1.0]
    let ratio = 0;
    const currentGpa = Math.max(0, gpa);

    if (inputScale === '4.5') {
      const capped = Math.min(4.5, currentGpa);
      ratio = capped / 4.5;
    } else if (inputScale === '4.3') {
      const capped = Math.min(4.3, currentGpa);
      ratio = capped / 4.3;
    } else {
      const capped = Math.min(4.0, currentGpa);
      ratio = capped / 4.0;
    }

    // Convert to target scales
    const gpa45 = Math.round(ratio * 4.5 * 100) / 100;
    const gpa43 = Math.round(ratio * 4.3 * 100) / 100;
    const gpa40 = Math.round(ratio * 4.0 * 100) / 100;

    // Percentile: GPA / Max GPA * 100 has some standard offsets (in Korea, usually 3.0/4.5 is roughly 80 pt, 4.0/4.5 is roughly 90 pt)
    // Formula standard: Percentile = (GPA / Max GPA) * 40 + 60 (for values above standard passing ratio) or linear.
    // Let's use standard university linear/log grade mapping
    const rawPercentile = 60 + ratio * 40;
    const percentile = Math.round(Math.min(100, Math.max(60, rawPercentile)) * 10) / 10;

    let gradeText = '전체 평균 학점 평가는 B급 보통입니다.';
    if (ratio >= 0.9) {
      gradeText = '최우수 평점 (A+ 등급 최상위 학업 우수 등급)';
    } else if (ratio >= 0.8) {
      gradeText = '우수 평점 (A 등급 대기업/대학원 추천 한도 충족)';
    } else if (ratio >= 0.7) {
      gradeText = '양호 평점 (B+ 등급 표준 이수 궤도 진입)';
    }

    setResult({
      gpa45,
      gpa43,
      gpa40,
      percentile,
      gradeText,
    });
  };

  const handleScaleChange = (scale: '4.5' | '4.3' | '4.0') => {
    setInputScale(scale);
    if (scale === '4.5') setGpa(3.7);
    else if (scale === '4.3') setGpa(3.5);
    else setGpa(3.3);
    setResult(null);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        🎓 대학 전공 학점 평점 변환기
      </h3>

      {/* Input Scale choice */}
      <div className="flex border-b border-zinc-250 mb-6">
        {(['4.5', '4.3', '4.0'] as const).map((scale) => (
          <button
            key={scale}
            onClick={() => handleScaleChange(scale)}
            className={`flex-1 py-3 text-sm font-black text-center border-b-[3px] transition ${
              inputScale === scale
                ? 'border-blue-600 text-blue-600 font-extrabold'
                : 'border-transparent text-zinc-450 hover:text-zinc-800'
            }`}
          >
            {scale} 만점 기준
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {/* GPA input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            본인의 평점(GPA)을 입력하세요
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              value={gpa || ''}
              onChange={(e) => setGpa(Number(e.target.value))}
              placeholder={`예: 3.5 (만점: ${inputScale})`}
              className="w-full text-lg font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">/ {inputScale}</span>
          </div>
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 모든 평점 스케일로 환산하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 animate-fade-in">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 평점 교차 변환표 및 백분율
          </h4>

          {/* Diagnostic banner */}
          <div className="p-4 rounded-xl mb-6 text-xs flex items-start gap-2.5 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg leading-none">🎖️</span>
            <p className="leading-relaxed font-semibold"><strong>학업 진단:</strong> {result.gradeText}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
              <span className="text-xs text-zinc-400 font-semibold block mb-1">4.5 만점</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.gpa45}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> / 4.5</span>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
              <span className="text-xs text-zinc-400 font-semibold block mb-1">4.3 만점</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.gpa43}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> / 4.3</span>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
              <span className="text-xs text-zinc-400 font-semibold block mb-1">4.0 만점</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.gpa40}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> / 4.0</span>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
              <span className="text-xs text-zinc-400 font-semibold block mb-1">백분율 점수</span>
              <span className="text-lg font-bold font-mono text-blue-600">
                {result.percentile}
              </span>
              <span className="text-xs font-semibold text-blue-500"> / 100점</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
