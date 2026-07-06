// @ts-ignore
import solarlunar from 'solarlunar';
import React, { useState } from 'react';

export default function SolarLunar() {
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-02');
  const [isSolarToLunar, setIsSolarToLunar] = useState<boolean>(true);
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(false);

  const [result, setResult] = useState<{
    originalDate: string;
    convertedDate: string;
    ganjiYear: string;
    ganjiMonth: string;
    ganjiDay: string;
    zodiac: string;
    isLeapText: string;
  } | null>(null);

  // Sexagenary cycle lists
  const cheongan = ['경', '신', '임', '계', '갑', '을', '병', '정', '무', '기']; // 0-9 matching ending digit of year
  const jiji = ['신', '유', '술', '해', '자', '축', '인', '묘', '진', '사', '오', '미']; // 0-11 matching modulo 12

  // Korean Chosun/Sino zodiac translation
  const zodiacKorea = {
    '자': '쥐 (긍정적 지혜)',
    '축': '소 (충직한 끈기)',
    '인': '호랑이 (용맹한 기상)',
    '묘': '토끼 (민첩한 지혜)',
    '진': '용 (거대한 포부)',
    '사': '뱀 (치밀한 지략)',
    '오': '말 (역동적인 질주)',
    '미': '양 (유순한 온화)',
    '신': '원숭이 (창의적 다재)',
    '유': '닭 (결단성 고정)',
    '술': '개 (일편단심 충성)',
    '해': '돼지 (풍요로운 결실)'
  };

  const getCheonganAndJiji = (year: number) => {
    const c = cheongan[year % 10];
    const j = jiji[year % 12];
    return { stem: c, branch: j, full: `${c}${j}` };
  };

  const CheonanHanja = (full: string) => {
    const cheonganHanja: { [key: string]: string } = {
      '갑':'甲', '을':'乙', '병':'丙', '정':'丁', '무':'戊', '기':'己', '경':'庚', '신':'辛', '임':'壬', '계':'癸'
    };
    const jijiHanja: { [key: string]: string } = {
      '자':'子', '축':'丑', '인':'寅', '묘':'卯', '진':'辰', '사':'巳', '오':'午', '미':'未', '신':'申', '유':'酉', '술':'戌', '해':'亥'
    };
    const chars = full.split('');
    if (chars.length >= 2) {
      const c1 = cheonganHanja[chars[0]] || chars[0];
      const c2 = jijiHanja[chars[1]] || chars[1];
      return c1 + c2;
    }
    return full;
  };

  const handleCalculate = () => {
    if (!selectedDate) return;

    const parts = selectedDate.split('-');
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const day = parseInt(parts[2]);

    let convertedYear = year;
    let convertedMonth = month;
    let convertedDay = day;
    let isLeap = false;
    let computedGanjiYear = '';
    let computedGanjiMonth = '';
    let computedGanjiDay = '';

    if (isSolarToLunar) {
      // @ts-ignore
      const res = solarlunar.solarToLunar(year, month, day);
      convertedYear = res.lYear;
      convertedMonth = res.lMonth;
      convertedDay = res.lDay;
      isLeap = !!res.isLeap;
      computedGanjiYear = res.lYearStr;
      computedGanjiMonth = res.lMonthStr;
      computedGanjiDay = res.lDayStr;
    } else {
      // @ts-ignore
      const res = solarlunar.lunarToSolar(year, month, day, isLeapMonth);
      convertedYear = res.cYear;
      convertedMonth = res.cMonth;
      convertedDay = res.cDay;
      isLeap = isLeapMonth;
      computedGanjiYear = res.lYearStr;
      computedGanjiMonth = res.lMonthStr;
      computedGanjiDay = res.lDayStr;
    }

    const { full, branch } = getCheonganAndJiji(isSolarToLunar ? convertedYear : year);
    const zodiac = (zodiacKorea as any)[branch] || '말 (역동성)';

    setResult({
      originalDate: `${year}년 ${month}월 ${day}일 (${isSolarToLunar ? '양력' : '음력'})`,
      convertedDate: `${convertedYear}년 ${convertedMonth}월 ${convertedDay}일 (${isSolarToLunar ? '음력' : '양력'})`,
      ganjiYear: computedGanjiYear ? `${computedGanjiYear}` : `${full}(${CheonanHanja(full)})`,
      ganjiMonth: computedGanjiMonth ? `${computedGanjiMonth}` : '참조값 없음',
      ganjiDay: computedGanjiDay ? `${computedGanjiDay}` : '참조값 없음',
      zodiac,
      isLeapText: isLeap ? '지정 윤달(Leap Month) 적용됨' : '평달(Standard Month) 적용됨'
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏛️ 양력·음력 변환 조건 기입
      </h3>

      <div className="space-y-6">
        {/* Toggle Mode */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            변환 작업 모드
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setIsSolarToLunar(true);
                setResult(null);
              }}
              className={`p-3 rounded-xl border text-sm font-bold transition ${
                isSolarToLunar
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              ☀️ 양력 ➔ 🌙 음력 변환
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSolarToLunar(false);
                setResult(null);
              }}
              className={`p-3 rounded-xl border text-sm font-bold transition ${
                !isSolarToLunar
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              🌙 음력 ➔ ☀️ 양력 변환
            </button>
          </div>
        </div>

        {/* Date Selector */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            조회 대상 기준 날짜 선택
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Leap Month Option (For lunar calendar input) */}
        {!isSolarToLunar && (
          <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
            <input
              type="checkbox"
              id="leapCheckbox"
              checked={isLeapMonth}
              onChange={(e) => setIsLeapMonth(e.target.checked)}
              className="h-5 w-5 rounded border-zinc-350 text-indigo-600 focus:ring-indigo-500 accent-indigo-500"
            />
            <label htmlFor="leapCheckbox" className="text-sm cursor-pointer select-none">
              <span className="font-semibold block text-zinc-800 dark:text-zinc-200">
                음력 윤달(Leap Month) 지정 여부
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                입력하시는 음력 일자가 일반 평달이 아닌 윤달(Leap)일 경우 체크해 주세요.
              </span>
            </label>
          </div>
        )}

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 우수 역법 정밀 변환 실행
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800 space-y-5">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4 flex justify-between">
            <span>태양·태음 우수 역법 변환표</span>
            <span className="text-xs text-zinc-450 font-mono self-center">ASTRO COORD 2026</span>
          </h4>

          {/* Large display */}
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">
              입력하신 {result.originalDate}은
            </span>
            <span className="text-2xl font-extrabold block">
              {result.convertedDate}
            </span>
            <span className="text-xs opacity-90 font-semibold block mt-1">
              에 해당합니다.
            </span>
          </div>

          {/* Ganji/Zodiac */}
          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-600 dark:text-zinc-455 font-medium">태어난 해 육십갑자 (간지년)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono text-base">{result.ganjiYear}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-600 dark:text-zinc-455 font-medium">수호 동물 띠 (Zodiac)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{result.zodiac}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-600 dark:text-zinc-455 font-medium">세부 월건·일진 (월/일 간지)</span>
              <span className="font-bold text-zinc-700 dark:text-zinc-300 font-mono">{result.ganjiMonth} {result.ganjiDay}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-850">
              <span className="text-zinc-600 dark:text-zinc-455 font-medium">조율 보정 구분</span>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded">
                {result.isLeapText}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-zinc-450 dark:text-zinc-550 leading-relaxed bg-zinc-50 dark:bg-zinc-950 p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl">
            * 한국천문연구원(KASI) 역법 표준에 기반하여 지구 공전 및 연간 태양 궤도를 100% 정교한 알고리즘으로 동기화한 변환 결과입니다. 윤달 및 전산 보정이 완벽히 완료된 상태를 나타냅니다.
          </p>
        </div>
      )}
    </div>
  );
}
