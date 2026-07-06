import React, { useState } from 'react';

export default function BrokerageFee() {
  const [propertyType, setPropertyType] = useState<'house' | 'officetel' | 'other'>('house');
  const [dealType, setDealType] = useState<'sale' | 'rent'>('sale');
  const [salePrice, setSalePrice] = useState<number>(300000000); // 300 Million KRW default for sale
  const [deposit, setDeposit] = useState<number>(50000000); // 50 Million KRW default for rent deposit
  const [monthlyRent, setMonthlyRent] = useState<number>(500000); // 500k KRW default monthly rent

  const [result, setResult] = useState<{
    calcPrice: number;
    feeRate: number;
    limitAmount: number;
    calculatedFee: number;
    finalFeeLimit: number;
    formattedPriceText: string;
    isVatIncluded: string;
  } | null>(null);

  const handleCalculate = () => {
    let calcPrice = 0;
    let formattedPriceText = '';

    if (dealType === 'sale') {
      calcPrice = salePrice;
      formattedPriceText = `매매거래가액 ${salePrice.toLocaleString()}원`;
    } else {
      // Lease / Rent transaction volume evaluation
      // Rule: Deposit + (MonthlyRent * 100)
      const baseRentEval = deposit + (monthlyRent * 100);
      if (baseRentEval < 50000000) {
        // Recalculation rule: Deposit + (MonthlyRent * 70)
        calcPrice = deposit + (monthlyRent * 70);
        formattedPriceText = `임대차 거래가 가산액 5천만 원 미만 해당 소액보정법 적용: 환산가액 ${calcPrice.toLocaleString()}원`;
      } else {
        calcPrice = baseRentEval;
        formattedPriceText = `임대차 총 산정 환산보증가액 ${calcPrice.toLocaleString()}원`;
      }
    }

    let feeRate = 0;
    let limitAmount = Infinity; // Infinite default (no limit)

    if (propertyType === 'officetel') {
      // 주거용 오피스텔 요율 (전용 85㎡ 이하 기준 조례 전국 공인)
      if (dealType === 'sale') {
        feeRate = 0.5;
      } else {
        feeRate = 0.4;
      }
    } else if (propertyType === 'other') {
      // 일반 상가, 토지 등은 일괄 최고 요율 상한 0.9% 범위 내 협의
      feeRate = 0.9;
    } else {
      // 일반 주택 (아파트 포함) - 대한민국 국토부 최신 요율표 기준
      if (dealType === 'sale') {
        if (calcPrice < 50000000) {
          feeRate = 0.6;
          limitAmount = 250000;
        } else if (calcPrice >= 50000000 && calcPrice < 200000000) {
          feeRate = 0.5;
          limitAmount = 800000;
        } else if (calcPrice >= 200000000 && calcPrice < 900000000) {
          feeRate = 0.4;
        } else if (calcPrice >= 900000000 && calcPrice < 1200000000) {
          feeRate = 0.5;
        } else if (calcPrice >= 1200000000 && calcPrice < 1500000000) {
          feeRate = 0.6;
        } else {
          feeRate = 0.7;
        }
      } else {
        // Rent / Lease
        if (calcPrice < 50000000) {
          feeRate = 0.5;
          limitAmount = 200000;
        } else if (calcPrice >= 50000000 && calcPrice < 100000000) {
          feeRate = 0.4;
          limitAmount = 300000;
        } else if (calcPrice >= 100000000 && calcPrice < 600000000) {
          feeRate = 0.3;
        } else if (calcPrice >= 600000000 && calcPrice < 1200000000) {
          feeRate = 0.4;
        } else if (calcPrice >= 1200000000 && calcPrice < 1500000000) {
          feeRate = 0.5;
        } else {
          feeRate = 0.6;
        }
      }
    }

    const calculatedFee = Math.floor(calcPrice * (feeRate / 100));
    const finalFeeLimit = Math.min(calculatedFee, limitAmount);

    setResult({
      calcPrice,
      feeRate,
      limitAmount: limitAmount === Infinity ? 0 : limitAmount,
      calculatedFee,
      finalFeeLimit,
      formattedPriceText,
      isVatIncluded: '본 수수료 상한 요액은 최고 한도이며, 부가가치세(일반과세업자 10%, 간이업자 3%)는 별도 청구 대상입니다.',
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏠 매물 구분 및 거래 형태
      </h3>

      <div className="space-y-6">
        {/* Step 1: Property Type */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            1단계: 부동산 종류 선택
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'house', label: '주택 (아파트/빌라)' },
              { id: 'officetel', label: '주거 오피스텔' },
              { id: 'other', label: '상가 / 토지 등' },
            ].map((pt) => (
              <button
                key={pt.id}
                onClick={() => setPropertyType(pt.id as any)}
                className={`p-2.5 rounded-xl border text-xs font-semibold transition text-center ${
                  propertyType === pt.id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Deal Type */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            2단계: 거래 구분 선택
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDealType('sale')}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                dealType === 'sale'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              🔄 매매 / 교환
            </button>
            <button
              onClick={() => setDealType('rent')}
              className={`p-3 rounded-xl border font-bold text-sm transition ${
                dealType === 'rent'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-600'
              }`}
            >
              🤝 전세 / 월세 임대차
            </button>
          </div>
        </div>

        {/* Dynamic transaction value inputs */}
        {dealType === 'sale' ? (
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              최종 합의 매매가액 (원)
            </label>
            <div className="relative">
              <input
                type="number"
                value={salePrice || ''}
                onChange={(e) => setSalePrice(Number(e.target.value))}
                className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
              />
              <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
            </div>
            {/* Sale presets */}
            <div className="flex flex-wrap gap-2 mt-2">
              <button onClick={() => setSalePrice(100000000)} className="text-xs px-2 py-1 bg-zinc-100 rounded text-zinc-600">1억</button>
              <button onClick={() => setSalePrice(300000000)} className="text-xs px-2 py-1 bg-zinc-100 rounded text-zinc-600">3억</button>
              <button onClick={() => setSalePrice(500000000)} className="text-xs px-2 py-1 bg-zinc-100 rounded text-zinc-600">5억</button>
              <button onClick={() => setSalePrice(900000000)} className="text-xs px-2 py-1 bg-zinc-100 rounded text-zinc-600">9억</button>
              <button onClick={() => setSalePrice(salePrice + 50000000)} className="text-xs px-2 py-1 bg-zinc-100 border rounded text-zinc-600 font-mono">+5천만</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                보증금 (원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={deposit || ''}
                  onChange={(e) => setDeposit(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
                />
                <span className="absolute right-3 top-3 text-zinc-400">원</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                월차임 (월세 - 원)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={monthlyRent || ''}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full text-base font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
                />
                <span className="absolute right-3 top-3 text-zinc-400">원</span>
              </div>
            </div>
          </div>
        )}

        {/* Calculation trigger */}
        <button
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 중개수수료 상한율 산출
        </button>
      </div>

      {/* Results presentation panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 복비 중개 수수료 세법 산안
          </h4>

          <div className="space-y-4">
            <p className="text-xs text-zinc-400/90 leading-tight">
              * {result.formattedPriceText}
            </p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl">
                <span className="text-xs text-zinc-400 block mb-1">법정 한도 요율 적용</span>
                <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  {result.feeRate}%
                </span>
                <span className="text-zinc-400 text-xs"> 상한선</span>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-xl">
                <span className="text-xs text-zinc-400 block mb-1">법정 고정 한도액</span>
                <span className="text-xl font-extrabold text-zinc-800 dark:text-zinc-200 font-mono">
                  {result.limitAmount > 0 ? `${result.limitAmount.toLocaleString()}원` : '없음'}
                </span>
              </div>
            </div>

            {/* Summation Total display */}
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow-sm text-center">
              <span className="text-xs opacity-90 font-semibold block mb-1">법정 최대 수수료 상한액 (세전)</span>
              <span className="text-3xl font-extrabold font-monoblock tracking-tight">
                {result.finalFeeLimit.toLocaleString()}
              </span>
              <span className="text-lg font-medium"> 원</span>
              <p className="text-[10px] opacity-80 mt-1 leading-normal">
                {result.isVatIncluded}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
