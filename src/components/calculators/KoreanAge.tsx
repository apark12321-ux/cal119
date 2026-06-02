import React, { useState } from 'react';

export default function KoreanAge() {
  const [birthDate, setBirthDate] = useState<string>('1998-05-15');
  const [baseDate, setBaseDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [result, setResult] = useState<{
    manAge: number;
    yeonAge: number;
    koreanAge: number;
    isBirthdayPassed: boolean;
    daysToNextBirthday: number;
    zodiac: string;
    constellation: string;
  } | null>(null);

  // Zodiac list
  const zodiacChinese = ['자 (쥐)', '축 (소)', '인 (호랑이)', '묘 (토끼)', '진 (용)', '사 (뱀)', '오 (말)', '미 (양)', '신 (원숭이)', '유 (닭)', '술 (개)', '해 (돼지)'];
  const getZodiac = (year: number) => {
    // 1900 was Year of Rat (자)
    const offset = (year - 1900) % 12;
    return zodiacChinese[offset >= 0 ? offset : offset + 12];
  };

  const getConstellation = (month: number, day: number) => {
    const list = [
      { name: '염소자리', start: [12, 22], end: [1, 19] },
      { name: '물병자리', start: [1, 20], end: [2, 18] },
      { name: '물고기자리', start: [2, 19], end: [3, 20] },
      { name: '양자리', start: [3, 21], end: [4, 19] },
      { name: '황소자리', start: [4, 20], end: [5, 20] },
      { name: '쌍둥이자리', start: [5, 21], end: [6, 21] },
      { name: '게자리', start: [6, 22], end: [7, 22] },
      { name: '사자자리', start: [7, 23], end: [8, 22] },
      { name: '처녀자리', start: [8, 23], end: [9, 23] },
      { name: '천칭자리', start: [9, 24], end: [10, 22] },
      { name: '전갈자리', start: [10, 23], end: [11, 22] },
      { name: '사수자리', start: [11, 23], end: [12, 21] }
    ];

    for (const c of list) {
      const [sm, sd] = c.start;
      const [em, ed] = c.end;
      if (
        (month === sm && day >= sd) ||
        (month === em && day <= ed) ||
        (sm === 12 && em === 1 && ((month === 12 && day >= 22) || (month === 1 && day <= 19)))
      ) {
        return c.name;
      }
    }
    return '염소자리';
  };

  const handleCalculate = () => {
    if (!birthDate) return;

    const birth = new Date(birthDate);
    const base = new Date(baseDate);

    if (birth > base) {
      alert('생년월일이 기준일보다 미래 날짜일 수 없습니다.');
      return;
    }

    const birthYear = birth.getFullYear();
    const birthMonth = birth.getMonth();
    const birthDay = birth.getDate();

    const baseYear = base.getFullYear();
    const baseMonth = base.getMonth();
    const baseDay = base.getDate();

    // 1. Yeon Age (Year Age) = Current Year - Birth Year
    const yeonAge = baseYear - birthYear;

    // 2. Korean Traditional Age = Current Year - Birth Year + 1
    const koreanAge = yeonAge + 1;

    // 3. International Man Age
    let manAge = yeonAge;
    let isBirthdayPassed = false;

    if (baseMonth > birthMonth) {
      isBirthdayPassed = true;
    } else if (baseMonth === birthMonth && baseDay >= birthDay) {
      isBirthdayPassed = true;
    }

    if (!isBirthdayPassed) {
      manAge = yeonAge - 1;
    }

    // 4. Days countdown to next birthday
    const nextBday = new Date(baseYear, birthMonth, birthDay);
    if (nextBday < base) {
      nextBday.setFullYear(baseYear + 1);
    }
    const diffTime = nextBday.getTime() - base.getTime();
    const daysToNextBirthday = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    setResult({
      manAge: Math.max(0, manAge),
      yeonAge: Math.max(0, yeonAge),
      koreanAge,
      isBirthdayPassed,
      daysToNextBirthday: daysToNextBirthday === 365 || daysToNextBirthday === 366 ? 0 : daysToNextBirthday,
      zodiac: getZodiac(birthYear),
      constellation: getConstellation(birthMonth + 1, birthDay)
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 md:p-6 space-y-5">
      <div className="space-y-4">
        {/* Birth Date Input */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            태어난 생년월일
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full"
          />
        </div>

        {/* Base Date Input */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            판정 기준일 (기본값 오늘)
          </label>
          <input
            type="date"
            value={baseDate}
            onChange={(e) => setBaseDate(e.target.value)}
            className="w-full"
          />
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-2"
        >
          만 나이 / 연 나이 정밀 판독하기
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4 animate-slide-down">
          <h4 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-2">
            연령 체계 일망타진 판독표
          </h4>

          {/* Core Age Cards */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white p-2.5 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">국제 표준 만 나이</span>
              <span className="text-lg font-black block text-blue-600 mt-1">
                만 {result.manAge}세
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">병역/청소년 연 나이</span>
              <span className="text-lg font-black block text-slate-800 mt-1">
                {result.yeonAge}세
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">한국식 옛날 세는나이</span>
              <span className="text-lg font-black block text-slate-400 mt-1">
                {result.koreanAge}세
              </span>
            </div>
          </div>

          {/* Quick info block */}
          <div className="text-[10px] space-y-1.5 text-slate-600 border-t border-slate-150 pt-2.5">
            <div className="flex justify-between">
              <span>올해 생일 도과 여부:</span>
              <span className={`font-bold ${result.isBirthdayPassed ? 'text-emerald-600' : 'text-blue-500'}`}>
                {result.isBirthdayPassed ? '올해 생일 지남 (축하합니다!)' : '올해 생일 아직 안 지남'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>다음 생일까지 남은 디데이:</span>
              <span className="font-bold text-slate-800">
                {result.daysToNextBirthday === 0 ? '바로 오늘이 생일입니다! 🎉' : `D-${result.daysToNextBirthday} 일`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>띠 (태어난 해 육십갑자):</span>
              <span className="font-bold text-slate-800">{result.zodiac} 띠</span>
            </div>
            <div className="flex justify-between">
              <span>태어난 날짜 별자리:</span>
              <span className="font-bold text-slate-800">{result.constellation}</span>
            </div>
          </div>

          <p className="text-[9px] text-slate-400 bg-white p-2 rounded-lg border border-slate-100">
            * 2023년 6월 28일부로 대한민국 행정 및 사법 기본법상 연령 기준은 예외 없이 '만 나이'로 전면 통일되었습니다. 다만 병역법, 청소년보호법 등 일부 법률은 '연 나이'를 고수하므로 목적성에 유의하세요.
          </p>
        </div>
      )}
    </div>
  );
}
