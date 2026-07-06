import React, { useState } from 'react';

export default function TdeeCalculator() {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState<number>(28);
  const [height, setHeight] = useState<number>(175);
  const [weight, setWeight] = useState<number>(72);
  const [activity, setActivity] = useState<number>(1.375); // 1.2: Sedentary, 1.375: Light, 1.55: Moderate, 1.725: Heavy, 1.9: Extreme

  const [result, setResult] = useState<{
    bmr: number;
    tdee: number;
    cutKcal: number;
    bulkKcal: number;
    reason: string;
  } | null>(null);

  const handleCalculate = () => {
    // Mifflin-St Jeor BMR formula
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (gender === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    bmr = Math.round(bmr);
    const tdee = Math.round(bmr * activity);

    // Fat Loss: TDEE - 500 kcal standard deficit
    const cutKcal = Math.round(tdee - 500);

    // Muscle Gain: TDEE + 300 kcal standard surplus
    const bulkKcal = Math.round(tdee + 300);

    const activityLabel =
      activity === 1.2 ? '사무직 좌식 생활' :
      activity === 1.375 ? '주 1~3회 가벼운 레저' :
      activity === 1.55 ? '주 3~5회 활발한 트레이닝' : '주 6~7회 엘리트 강동 전사';

    setResult({
      bmr,
      tdee,
      cutKcal,
      bulkKcal,
      reason: `회원님의 조건(${gender === 'male' ? '남성' : '여성'}, 만 ${age}세, ${activityLabel}) 하에서 산출된 하루 기초 소모 칼로리는 BMR ${bmr} kcal 이며, 총 활동 에너지 소비량 TDEE는 ${tdee} kcal 입니다.`,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        🏋️ 일일 대사 소비량 TDEE 계산기
      </h3>

      <div className="space-y-6">
        {/* Gender Selection */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setGender('male')}
            className={`py-2.5 px-4 rounded-xl border text-xs font-black transition ${
              gender === 'male'
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            남 성 (Male)
          </button>
          <button
            onClick={() => setGender('female')}
            className={`py-2.5 px-4 rounded-xl border text-xs font-black transition ${
              gender === 'female'
                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            여 성 (Female)
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">나이 (만 연령)</label>
            <div className="relative">
              <input
                type="number"
                value={age || ''}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3.5 text-zinc-400 text-xs font-semibold">세</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">신 장 (cm)</label>
            <div className="relative">
              <input
                type="number"
                value={height || ''}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3.5 text-zinc-400 text-xs font-semibold">cm</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">체 중 (kg)</label>
            <div className="relative">
              <input
                type="number"
                value={weight || ''}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3.5 text-zinc-400 text-xs font-semibold">kg</span>
            </div>
          </div>
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">당신의 활동 등급 범위</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { val: 1.2, label: '비활동적 (운동 없음, 거의 좌식 업무)' },
              { val: 1.375, label: '가벼운 운동 (주 1~3회 저강도 러닝/요가)' },
              { val: 1.55, label: '보통의 운동 (주 3~5회 활발한 보디웨이트)' },
              { val: 1.725, label: '강한 운동 (주 6~7회 장시간 고강도 하드)' },
            ].map((level) => (
              <button
                key={level.val}
                onClick={() => setActivity(level.val)}
                className={`text-xs p-3 rounded-xl border text-left font-bold transition flex items-center justify-between ${
                  activity === level.val
                    ? 'bg-blue-50 border-blue-650 text-blue-800 ring-2 ring-blue-500/10'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <span>{level.label}</span>
                <span className="font-mono text-[10px] text-blue-600 bg-blue-100/50 px-1.5 py-0.5 rounded ml-2">x{level.val}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 총 대사 소비량 정밀 진단
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 animate-fade-in">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 에너지 및 피트니스 가이드라인
          </h4>

          {/* Banner message */}
          <div className="p-4 rounded-xl mb-6 text-xs flex items-start gap-2.5 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg leading-none">💪</span>
            <p className="leading-relaxed font-semibold">{result.reason}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 text-center space-y-1">
              <span className="text-[11px] font-semibold text-zinc-400 block">지방 감량 목표 칼로리 (Cutting)</span>
              <span className="text-xl font-bold font-mono text-emerald-600">
                {result.cutKcal.toLocaleString()}
              </span>
              <span className="text-xs text-zinc-400 block font-medium">kcal (하루 섭취 제한)</span>
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-150 text-center space-y-1">
              <span className="text-[11px] font-black text-blue-800 block">체중 유지 목표 칼로리 (Maintenance)</span>
              <span className="text-2xl font-black font-mono text-blue-600">
                {result.tdee.toLocaleString()}
              </span>
              <span className="text-xs text-blue-400 block font-bold">kcal (표준 중량 유지)</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 text-center space-y-1">
              <span className="text-[11px] font-semibold text-zinc-400 block">근육 증량 목표 칼로리 (Bulking)</span>
              <span className="text-xl font-bold font-mono text-orange-600">
                {result.bulkKcal.toLocaleString()}
              </span>
              <span className="text-xs text-zinc-400 block font-medium">kcal (벌크업 벌크업)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
