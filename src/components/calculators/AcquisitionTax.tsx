import React, { useState } from 'react';

export default function AcquisitionTax() {
  const [housePrice, setHousePrice] = useState<number>(500000000); // 500 Million KRW default
  const [regionType, setRegionType] = useState<'normal' | 'adjusted'>('normal'); // 조정 vs 비조정
  const [houseCount, setHouseCount] = useState<number>(1); // 세대 보유 주택수
  const [isSmallSize, setIsSmallSize] = useState<boolean>(true); // 전용면적 85㎡ 이하 여부

  const [result, setResult] = useState<{
    taxRate: number;
    baseTax: number;
    educationTaxRate: number;
    educationTax: number;
    specialTaxRate: number;
    specialTax: number;
    totalTax: number;
    ratioText: string;
  } | null>(null);

  const handleCalculate = () => {
    let taxRate = 1;

    if (houseCount === 1) {
      // 1주택 - 가액 기준 단순 1~3%
      if (housePrice <= 600000000) {
        taxRate = 1;
      } else if (housePrice > 600000000 && housePrice <= 900500000) {
        // Slanted progression: (Purchase Price * (2 / 300 Million) - 3)
        const progression = (housePrice * (2 / 300000000) - 3);
        taxRate = Math.round(progression * 100) / 100;
      } else {
        taxRate = 3;
      }
    } else if (houseCount === 2) {
      // 2주택 - 조정대상지역 여부에 따라 차이
      if (regionType === 'adjusted') {
        taxRate = 8; // 중과세 조정 8%
      } else {
        // 일반 가액기준 1~3% 동일
        if (housePrice <= 600000000) {
          taxRate = 1;
        } else if (housePrice > 600000000 && housePrice <= 900500000) {
          const progression = (housePrice * (2 / 300000000) - 3);
          taxRate = Math.round(progression * 100) / 100;
        } else {
          taxRate = 3;
        }
      }
    } else if (houseCount === 3) {
      // 3주택 - 중과세
      if (regionType === 'adjusted') {
        taxRate = 12;
      } else {
        taxRate = 8;
      }
    } else {
      // 4주택 이상 - 무조정 조정 상관없이 일괄 12%
      taxRate = 12;
    }

    // 지방교육세율 계산
    // 1~3% 취득세의 경우 교육세율은 취득세율의 10%
    // 8% 취득세는 교육세율 0.4%, 12%는 0.4% 고정
    let educationTaxRate = 0.1;
    if (taxRate === 8) {
      educationTaxRate = 0.4;
    } else if (taxRate === 12) {
      educationTaxRate = 0.4;
    } else {
      educationTaxRate = Math.round((taxRate * 0.1) * 100) / 100;
    }

    // 농어촌특별세율
    // 국민합산 85㎡이하 일시 비과세 면제장치 작동
    let specialTaxRate = 0;
    if (!isSmallSize) {
      if (taxRate === 8) {
        specialTaxRate = 0.4;
      } else if (taxRate === 12) {
        specialTaxRate = 0.4;
      } else {
        specialTaxRate = 0.2;
      }
    }

    // 원천금 대비 실 세금 일괄 정산
    const baseTax = Math.floor(housePrice * (taxRate / 100));
    const educationTax = Math.floor(housePrice * (educationTaxRate / 100));
    const specialTax = Math.floor(housePrice * (specialTaxRate / 100));
    const totalTax = baseTax + educationTax + specialTax;

    const aggregateTotalRate = Math.round((taxRate + educationTaxRate + specialTaxRate) * 100) / 100;

    setResult({
      taxRate,
      baseTax,
      educationTaxRate,
      educationTax,
      specialTaxRate,
      specialTax,
      totalTax,
      ratioText: `총 합산 실효 취득세율: ${aggregateTotalRate}%`,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏛️ 소유 자산 과세기준 항목 설정
      </h3>

      <div className="space-y-6">
        {/* House Purchase Price input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            실거래 및 취득 금액 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={housePrice || ''}
              onChange={(e) => setHousePrice(Number(e.target.value))}
              placeholder="예: 500000000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          {/* Quick Price presets */}
          <div className="flex flex-wrap gap-2 mt-2">
            <button onClick={() => setHousePrice(200000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-650">2억</button>
            <button onClick={() => setHousePrice(500000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-650">5억</button>
            <button onClick={() => setHousePrice(800000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-650 font-bold">8억</button>
            <button onClick={() => setHousePrice(1200000000)} className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-650">12억</button>
          </div>
        </div>

        {/* Home Ownership Counts (Toggles) */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            세대 합계 총 주택 수 (본 취득 매입 주택 포함)
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((count) => (
              <button
                key={count}
                onClick={() => setHouseCount(count)}
                className={`p-3 rounded-xl border text-xs font-bold transition ${
                  houseCount === count
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
                }`}
              >
                {count === 4 ? '4주택+' : `${count}주택`}
              </button>
            ))}
          </div>
        </div>

        {/* Region & Area options */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              대상지 규제지역 구분
            </label>
            <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl gap-1">
              <button
                onClick={() => setRegionType('normal')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  regionType === 'normal'
                    ? 'bg-white dark:bg-zinc-800 text-indigo-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                비조정대상
              </button>
              <button
                onClick={() => setRegionType('adjusted')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  regionType === 'adjusted'
                    ? 'bg-white dark:bg-zinc-800 text-indigo-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                조정대상지역
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              국민주택 전용 85㎡ 이하
            </label>
            <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl gap-1">
              <button
                onClick={() => setIsSmallSize(true)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  isSmallSize
                    ? 'bg-white dark:bg-zinc-800 text-indigo-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                이하 (85㎡↓)
              </button>
              <button
                onClick={() => setIsSmallSize(false)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  !isSmallSize
                    ? 'bg-white dark:bg-zinc-800 text-indigo-700 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                초과 (85㎡↑)
              </button>
            </div>
          </div>
        </div>

        {/* Calculate button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition"
        >
          🧮 취득세 합산 자동 정산
        </button>
      </div>

      {/* Results presentation panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4 font-sans">
            📊 공무 고지 취득 세액 명세
          </h4>

          <div className="space-y-3.5 text-sm">
            {/* Base tax row */}
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-600 dark:text-zinc-400">
                기본 취득세 <span className="text-xs text-zinc-400">({result.taxRate}%)</span>
              </span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                {result.baseTax.toLocaleString()}원
              </span>
            </div>

            {/* Local Education portion */}
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-600 dark:text-zinc-400">
                지방교육세 <span className="text-xs text-zinc-400">({result.educationTaxRate}%)</span>
              </span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                {result.educationTax.toLocaleString()}원
              </span>
            </div>

            {/* Special regional rural development tax */}
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-600 dark:text-zinc-400">
                농어촌특별세 <span className="text-xs text-zinc-400">({result.specialTaxRate}%)</span>
              </span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                {result.specialTax > 0 ? `${result.specialTax.toLocaleString()}원` : '비과세 면제'}
              </span>
            </div>

            {/* Large aggregate visual total */}
            <div className="bg-gradient-to-tr from-indigo-650 to-violet-650 text-white rounded-2xl p-6 shadow-sm text-center mt-4">
              <span className="text-xs opacity-90 font-semibold block mb-1">
                {result.ratioText} 및 납세 총액
              </span>
              <span className="text-3xl font-extrabold font-mono">
                {result.totalTax.toLocaleString()}
              </span>
              <span className="text-lg font-medium"> 원</span>
              <p className="text-[10px] opacity-75 mt-1">
                * 실제 등기 시 채권 매입 및 인지세 수수료 부수 지출이 소폭 가산될 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
