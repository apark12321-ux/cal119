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
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        📅 생년월일 및 연령 판정일 기입
      </h3>

      <div className="space-y-6">
        {/* Birth Date Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            태어난 생년월일
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Base Date Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            판정 기준일 (기본값 오늘)
          </label>
          <input
            type="date"
            value={baseDate}
            onChange={(e) => setBaseDate(e.target.value)}
            className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 나이 및 출생 정보 정밀 분석
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800 space-y-5 animate-slide-down">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 연령 체계 종합 판독표
          </h4>

          {/* Core Age Cards */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block">만 나이 (법정)</span>
              <span className="text-xl font-extrabold block text-indigo-600 dark:text-indigo-400 mt-2">
                만 {result.manAge}세
              </span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block">연 나이 (병역/보호)</span>
              <span className="text-xl font-extrabold block text-zinc-800 dark:text-zinc-200 mt-2">
                {result.yeonAge}세
              </span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block">세는 나이 (전통)</span>
              <span className="text-xl font-extrabold block text-zinc-400 mt-2">
                {result.koreanAge}세
              </span>
            </div>
          </div>

          {/* Quick info block */}
          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-650 dark:text-zinc-400">올해 생일 지남 여부</span>
              <span className={`font-bold ${result.isBirthdayPassed ? 'text-emerald-600' : 'text-indigo-650'}`}>
                {result.isBirthdayPassed ? '이미 지났음 🎉' : '아직 도래 전 ⏳'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-855">
              <span className="text-zinc-650 dark:text-zinc-400">다음 생일까지 남은 디데이</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                {result.daysToNextBirthday === 0 ? '바로 오늘이 생일입니다! 🥳' : `D-${result.daysToNextBirthday}일`}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-855">
              <span className="text-zinc-650 dark:text-zinc-400">태어난 해 육십갑자 띠 (Zodiac)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{result.zodiac} 띠</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-855">
              <span className="text-zinc-650 dark:text-zinc-400">출생일 별자리 (Constellation)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{result.constellation}</span>
            </div>
          </div>

          <p className="text-[11px] text-zinc-450 dark:text-zinc-500 leading-relaxed bg-zinc-50 dark:bg-zinc-950 p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl">
            * 2023년 6월 28일부로 대한민국 민법 및 행정 기본법령상 연령 표시는 원칙적으로 '만 나이'로 완전히 일원화되었습니다. 다만 소방/보안/병역의무/청소년규제 등 연도 관리 법령은 편의상 '연 나이'를 예외 적용하고 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
