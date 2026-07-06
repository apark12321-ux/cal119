import React, { useState } from 'react';

export default function SmartStoreMargin() {
  const [platform, setPlatform] = useState<'smartstore' | 'coupang'>('smartstore');
  const [salesPrice, setSalesPrice] = useState<number>(25000); // selling price
  const [purchaseCost, setPurchaseCost] = useState<number>(12000); // sourcing cost
  const [deliveryCharge, setDeliveryCharge] = useState<number>(3000); // delivery customer paid
  const [actualDeliveryCost, setActualDeliveryCost] = useState<number>(2800); // actual delivery cost paid to logco

  // Commission presets
  // SmartStore commissions by merchant sales capacity
  // (Standard: Standard 5.63% card/naverpay, Small: 2-3%, General: ~5.6%)
  const [customFeeRate, setCustomFeeRate] = useState<number>(5.63);

  const [result, setResult] = useState<{
    fees: number;
    settlement: number;
    netProfit: number;
    marginRate: number;
    roi: number;
  } | null>(null);

  const handleCalculate = () => {
    // Platform fee calculation
    // Naver Smartstore usually calculates fees on (Sales Price + Customer Paid Delivery Charge)
    // Coupang calculates commission on Sales Price or sometimes Shipping as well depending on contract.
    const feeBase = salesPrice + deliveryCharge;
    const rate = platform === 'smartstore' ? customFeeRate : 10.8; // Coupang median fee standard approx 10.8%
    const fees = Math.round(feeBase * (rate / 100));

    // Settlement Amount after commissions
    const settlement = feeBase - fees;

    // Net Profit = Settlement - Purchase Cost - Actual Sourcing Delivery Cost
    const netProfit = settlement - purchaseCost - actualDeliveryCost;

    // Margin Rate (%) = Net Profit / Sales Price * 100
    const marginRate = Math.round((netProfit / salesPrice) * 1000) / 10;

    // ROI (Return on Investment) = Net Profit / Purchase Cost * 100
    const roi = Math.round((netProfit / purchaseCost) * 1000) / 10;

    setResult({
      fees,
      settlement,
      netProfit,
      marginRate,
      roi,
    });
  };

  const setPlatformPreset = (plat: 'smartstore' | 'coupang') => {
    setPlatform(plat);
    if (plat === 'smartstore') {
      setCustomFeeRate(5.63);
    } else {
      setCustomFeeRate(10.8);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        🛒 스마트스토어 · 쿠팡 정산 마진 계산기
      </h3>

      {/* Platform Tabs */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        <button
          onClick={() => setPlatformPreset('smartstore')}
          className={`py-3 text-xs font-black rounded-xl border transition ${
            platform === 'smartstore'
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
              : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          네이버 스마트스토어
        </button>
        <button
          onClick={() => setPlatformPreset('coupang')}
          className={`py-3 text-xs font-black rounded-xl border transition ${
            platform === 'coupang'
              ? 'bg-orange-600 border-orange-600 text-white shadow-xs'
              : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          쿠팡 (Coupang Wings)
        </button>
      </div>

      <div className="space-y-4">
        {/* Sales Price */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            제품 소비자 판매 가격 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={salesPrice || ''}
              onChange={(e) => setSalesPrice(Number(e.target.value))}
              placeholder="예: 25000"
              className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
          </div>
        </div>

        {/* Purchase Sourcing Price */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            제품 공급 원천 사입가/도매가 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={purchaseCost || ''}
              onChange={(e) => setPurchaseCost(Number(e.target.value))}
              placeholder="예: 12000"
              className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
          </div>
        </div>

        {/* Delivery Charge from Client & shipping charge paid to logistic company */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              유료 부과 배송비 (소비자 부담액)
            </label>
            <div className="relative">
              <input
                type="number"
                value={deliveryCharge || ''}
                onChange={(e) => setDeliveryCharge(Number(e.target.value))}
                className="w-full text-sm font-mono p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3 text-zinc-400 text-xs font-semibold">원</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              실제 택배사 배송 발송비
            </label>
            <div className="relative">
              <input
                type="number"
                value={actualDeliveryCost || ''}
                onChange={(e) => setActualDeliveryCost(Number(e.target.value))}
                className="w-full text-sm font-mono p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3 text-zinc-400 text-xs font-semibold">원</span>
            </div>
          </div>
        </div>

        {/* Platform commission rate slider (Active only for smartstore or customized Coupang) */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-zinc-700">
              {platform === 'smartstore' ? '네이버 스마트스토어 연동 수수료' : '쿠팡 카테고리 수수료 및 부가비용'}
            </label>
            <span className="text-xs font-bold text-blue-600 font-mono">
              {platform === 'smartstore' ? `${customFeeRate}%` : '약 10.8% 고정 표준'}
            </span>
          </div>
          {platform === 'smartstore' ? (
            <input
              type="range"
              min="1.0"
              max="15.0"
              step="0.1"
              value={customFeeRate}
              onChange={(e) => setCustomFeeRate(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          ) : (
            <div className="text-[10px] text-zinc-400 font-medium leading-normal bg-zinc-50 p-2.5 rounded-lg border">
              * 쿠팡 윙 플랫폼은 정기 이용료 및 카테고리별 수수료(평균 10.5%~10.8% 내외)가 기본 과중되어 정산 적용됩니다.
            </div>
          )}
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 정산 마진 및 수익 분석 실행
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 마진 분석 리포트
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 space-y-2">
              <div className="flex justify-between text-xs text-zinc-500">
                <span>플랫폼 중개 수수료 공제:</span>
                <span className="font-mono text-zinc-850 font-semibold">-{result.fees.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500">
                <span>최종 정산 입금액:</span>
                <span className="font-mono text-zinc-850 font-bold">{(result.settlement).toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500 border-t pt-1.5 mt-1">
                <span>원가 및 실제 물류비합산:</span>
                <span className="font-mono text-zinc-700">{(purchaseCost + actualDeliveryCost).toLocaleString()}원</span>
              </div>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 flex flex-col justify-center space-y-1">
              <span className="text-xs text-zinc-400 font-semibold block">마진율 및 사입 투자수익률 (ROI)</span>
              <div>
                <span className="text-xl font-bold text-blue-600">{result.marginRate}%</span>
                <span className="text-xs text-zinc-400 font-semibold"> 마진</span>
              </div>
              <div>
                <span className="text-base font-bold text-emerald-600">+{result.roi}%</span>
                <span className="text-[10px] text-zinc-400 font-semibold ml-1"> ROI</span>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">순수 남는 마진액 (한 조각 판매 기준)</span>
            <span className="text-2xl font-black font-mono">
              {result.netProfit.toLocaleString()}
            </span>
            <span className="text-base font-semibold"> 원</span>
          </div>
        </div>
      )}
    </div>
  );
}
