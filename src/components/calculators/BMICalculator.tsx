import React, { useState } from 'react';

export default function BMICalculator() {
  const [height, setHeight] = useState<number>(170);
  const [weight, setWeight] = useState<number>(65);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [result, setResult] = useState<{
    bmi: number;
    grade: string;
    gradeKey: 'under' | 'normal' | 'over' | 'obese1' | 'obese2' | 'obese3';
    idealWeight: number;
    diffIdeal: number;
    color: string;
  } | null>(null);

  const handleCalculate = () => {
    const heightInMeters = height / 100;
    const bmiVal = weight / (heightInMeters * heightInMeters);
    const bmi = Math.round(bmiVal * 10) / 10;

    // Korean standards (Daehan Obesity Association)
    let grade = '정상';
    let gradeKey: 'under' | 'normal' | 'over' | 'obese1' | 'obese2' | 'obese3' = 'normal';
    let color = 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20';

    if (bmi < 18.5) {
      grade = '저체중';
      gradeKey = 'under';
      color = 'text-sky-500 bg-sky-50 dark:bg-sky-950/20';
    } else if (bmi >= 18.5 && bmi < 23.0) {
      grade = '정상';
      gradeKey = 'normal';
      color = 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20';
    } else if (bmi >= 23.0 && bmi < 25.0) {
      grade = '과체중 (비만 전단계)';
      gradeKey = 'over';
      color = 'text-amber-500 bg-amber-50 dark:bg-amber-950/20';
    } else if (bmi >= 25.0 && bmi < 30.0) {
      grade = '1단계 비만 (경도비만)';
      gradeKey = 'obese1';
      color = 'text-orange-500 bg-orange-50 dark:bg-orange-950/20';
    } else if (bmi >= 30.0 && bmi < 35.0) {
      grade = '2단계 비만 (고도비만)';
      gradeKey = 'obese2';
      color = 'text-red-500 bg-red-50 dark:bg-red-950/20';
    } else {
      grade = '3단계 비만 (초고도비만)';
      gradeKey = 'obese3';
      color = 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200';
    }

    // Ideal weight helper (standard BMI of 22 is generally used for ideal physical health)
    const idealWeight = Math.round((heightInMeters * heightInMeters * 22) * 10) / 10;
    const diffIdeal = Math.round((weight - idealWeight) * 10) / 10;

    setResult({
      bmi,
      grade,
      gradeKey,
      idealWeight,
      diffIdeal,
      color,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        ⚖️ 신체 정보 입력
      </h3>

      <div className="space-y-6">
        {/* Gender Choice */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            성별 선택
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setGender('male')}
              className={`p-3 rounded-xl border font-semibold text-sm transition ${
                gender === 'male'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              🙋‍♂️ 남성
            </button>
            <button
              onClick={() => setGender('female')}
              className={`p-3 rounded-xl border font-semibold text-sm transition ${
                gender === 'female'
                  ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/30 text-pink-600 dark:text-pink-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              🙋‍♀️ 여성
            </button>
          </div>
        </div>

        {/* Height Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              신장 (키)
            </label>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Math.max(1, Math.min(250, Number(e.target.value))))}
                className="w-16 text-right font-bold text-lg font-mono text-indigo-600 bg-transparent border-b border-indigo-200 focus:outline-none"
              />
              <span className="text-sm font-semibold text-zinc-500">cm</span>
            </div>
          </div>
          <input
            type="range"
            min="100"
            max="220"
            step="1"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Weight Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              체중 (몸무게)
            </label>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Math.max(1, Math.min(300, Number(e.target.value))))}
                className="w-16 text-right font-bold text-lg font-mono text-indigo-600 bg-transparent border-b border-indigo-200 focus:outline-none"
              />
              <span className="text-sm font-semibold text-zinc-500">kg</span>
            </div>
          </div>
          <input
            type="range"
            min="30"
            max="150"
            step="1"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Calculate button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 BMI 체질량 분석하기
        </button>
      </div>

      {/* Results panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 BMI 지수 분석 결과
          </h4>

          {/* Large BMI Gauge Display */}
          <div className="flex flex-col items-center justify-center p-6 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800 mb-6 text-center">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1">
              체질량지수 (BMI)
            </span>
            <span className="text-5xl font-extrabold text-zinc-900 dark:text-zinc-50 font-mono tracking-tight mb-2">
              {result.bmi}
            </span>
            <span className={`text-base font-bold py-1 px-4 rounded-full ${result.color}`}>
              {result.grade}
            </span>
          </div>

          {/* Visual Spectrum Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-[10px] text-zinc-400 font-semibold mb-1">
              <span>저체중</span>
              <span>정상</span>
              <span>과체중</span>
              <span>비만</span>
              <span>고도</span>
            </div>
            <div className="h-3 w-full rounded-full bg-zinc-100 dark:bg-zinc-850 flex overflow-hidden relative">
              <div className="h-full w-[25%] bg-sky-400/80" />
              <div className="h-full w-[20%] bg-emerald-450/85" />
              <div className="h-full w-[10%] bg-amber-400/80" />
              <div className="h-full w-[25%] bg-orange-400/80" />
              <div className="h-full w-[20%] bg-red-400/80" />

              {/* Marker representing the user's BMI position */}
              {/* Scale: 15 to 35 covers the 0% to 100% path */}
              {(() => {
                const percentage = Math.max(0, Math.min(100, ((result.bmi - 14) / (36 - 14)) * 100));
                return (
                  <div
                    style={{ left: `${percentage}%` }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-2 bg-zinc-950 dark:bg-white rounded shadow-md border border-white dark:border-zinc-950 focus:outline-none transition-all duration-500"
                  />
                );
              })()}
            </div>
            <div className="flex justify-between text-[9px] text-zinc-400 font-mono mt-1 px-1">
              <span>15</span>
              <span>18.5</span>
              <span>23.0</span>
              <span>25.0</span>
              <span>30.0</span>
              <span>35+</span>
            </div>
          </div>

          {/* Standards details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">나의 신장에 비례한 이상적 표준체중</span>
              <span className="text-xl font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.idealWeight}
              </span>
              <span className="text-xs text-zinc-500"> kg</span>
              <p className="text-[11px] text-zinc-400/80 mt-1 leading-relaxed">
                가장 질병 발생 위험도가 낮은 지수 수치(BMI 22)를 바탕으로 구정된 과학적 체중입니다.
              </p>
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 flex flex-col justify-between">
              <div>
                <span className="text-xs text-zinc-400 block mb-1">건강 조언</span>
                <p className="text-zinc-700 dark:text-zinc-300 leading-tight">
                  {result.diffIdeal > 0 ? (
                    <span>
                      정상 표준과의 비교 시 약{' '}
                      <strong className="text-amber-600 dark:text-amber-400 font-mono text-base">
                        +{result.diffIdeal}kg
                      </strong>{' '}
                      초과 상태입니다. 꾸준한 감량이 신진대사에 보탬이 됩니다.
                    </span>
                  ) : result.diffIdeal < 0 ? (
                    <span>
                      정상 표준과의 비교 시 약{' '}
                      <strong className="text-sky-600 dark:text-sky-400 font-mono text-base">
                        {result.diffIdeal}kg
                      </strong>{' '}
                      부족 상태입니다. 보양 및 전신 영양 단백질 수취가 권장됩니다.
                    </span>
                  ) : (
                    <span className="text-emerald-600 font-bold">
                      🏆 오 정말 경이롭습니다! 완벽해 가까운 최상의 신체 밸런스를 성립 중이십니다.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
