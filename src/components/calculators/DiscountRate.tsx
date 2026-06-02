import React, { useState } from 'react';

export default function DiscountRate() {
  const [originalPrice, setOriginalPrice] = useState<number>(50000); // 50,050 default
  const [discountPercent, setDiscountPercent] = useState<number>(20);
  const [extraDiscount, setExtraDiscount] = useState<number>(0);
  const [taxSplit, setTaxSplit] = useState<boolean>(true); // show VAT details

  const [result, setResult] = useState<{
    discountedPrice: number;
    savedAmount: number;
    supplyPrice: number;
    vatAmount: number;
  } | null>(null);

  const handleCalculate = () => {
    if (originalPrice <= 0) {
      alert('정가를 올바르게 올리되 0보다 커야 합니다.');
      return;
    }

    // Calculative logic
    let discountedPrice = originalPrice * (1 - discountPercent / 100);
    discountedPrice = Math.max(0, discountedPrice - extraDiscount);

    const savedAmount = originalPrice - discountedPrice;

    // VAT split: 10% VAT contained inside final retail price
    const supplyPrice = Math.round(discountedPrice / 1.1);
    const vatAmount = Math.round(discountedPrice - supplyPrice);

    setResult({
      discountedPrice: Math.round(discountedPrice),
      savedAmount: Math.round(savedAmount),
      supplyPrice,
      vatAmount,
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        🏷️ 상품 가격 및 세일 정보 기입
      </h3>

      <div className="space-y-6">
        {/* Original Price */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            할인 전 원가(정가) 입력 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={originalPrice || ''}
              onChange={(e) => setOriginalPrice(Number(e.target.value))}
              placeholder="예: 50000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
          {/* Presets */}
          <div className="flex flex-wrap gap-2 mt-2">
            {[10000, 30000, 50000, 100000].map((p) => (
              <button
                key={p}
                onClick={() => setOriginalPrice(p)}
                className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg"
              >
                {p.toLocaleString()}원
              </button>
            ))}
          </div>
        </div>

        {/* Discount Rate slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              세일 할인율 (%)
            </label>
            <span className="text-sm font-extrabold text-rose-500 dark:text-rose-400 font-mono">
              {discountPercent}% OFF
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="95"
            step="1"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-zinc-400 mt-1 font-mono">
            <span>5%</span>
            <span>20%</span>
            <span>50%</span>
            <span>70%</span>
            <span>90%</span>
          </div>
          {/* Quick Percentages buttons */}
          <div className="flex flex-wrap gap-2 mt-2">
            {[10, 20, 30, 50, 70].map((pct) => (
              <button
                key={pct}
                onClick={() => setDiscountPercent(pct)}
                className={`text-xs px-3 py-1.5 rounded-lg transition ${
                  discountPercent === pct
                    ? 'bg-rose-500 text-white font-bold'
                    : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Extra Fixed Coupon discount */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            추가 정액 할인 쿠폰 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={extraDiscount || ''}
              onChange={(e) => setExtraDiscount(Number(e.target.value))}
              placeholder="없음"
              className="w-full p-3 font-mono bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium">원</span>
          </div>
        </div>

        {/* VAT detail toggle */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <label htmlFor="vat-split" className="text-sm cursor-pointer select-none">
            <span className="font-semibold block text-zinc-800 dark:text-zinc-200">
              부가세 10% 전산가액 상세분산 정보 표출
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              최종 할인가에서 매장 공급액과 VAT 십분치 세액을 별도로 분할 표시합니다.
            </span>
          </label>
          <input
            type="checkbox"
            id="vat-split"
            checked={taxSplit}
            onChange={(e) => setTaxSplit(e.target.checked)}
            className="h-5 w-5 rounded border-zinc-350 text-rose-600 focus:ring-rose-500 accent-rose-500"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleCalculate}
          className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 세일 실구매 단가 연산
        </button>
      </div>

      {/* Results presentation panel */}
      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 세일 할인 분석 종합 결과
          </h4>

          <div className="space-y-4">
            {/* Total Original Price */}
            <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 text-sm">
              <span className="font-semibold text-zinc-500">기존 정상 원가</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono text-base">
                {originalPrice.toLocaleString()}원
              </span>
            </div>

            {/* Saved total premium */}
            <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 text-sm">
              <span className="font-semibold text-emerald-500">할인으로 세이브한 절약액</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-base">
                +{result.savedAmount.toLocaleString()}원
              </span>
            </div>

            {/* VAT Splits if toggled active */}
            {taxSplit && (
              <div className="grid grid-cols-2 gap-3 text-xs p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800">
                <div>
                  <span className="text-zinc-400 block mb-0.5">매장 공급가액 부분</span>
                  <span className="font-bold font-mono text-zinc-700 dark:text-zinc-300">
                    {result.supplyPrice.toLocaleString()}원
                  </span>
                </div>
                <div>
                  <span className="text-zinc-400 block mb-0.5">납세 부가가치세 (VAT 10%)</span>
                  <span className="font-bold font-mono text-zinc-700 dark:text-zinc-300">
                    {result.vatAmount.toLocaleString()}원
                  </span>
                </div>
              </div>
            )}

            {/* final total aggregate badge Display */}
            <div className="bg-gradient-to-r from-rose-650 to-pink-650 text-white rounded-2xl p-6 shadow-sm text-center">
              <span className="text-xs opacity-90 font-semibold block mb-1">
                최종 세일 결제 필요가 상한액
              </span>
              <span className="text-[32px] font-extrabold font-mono tracking-tight leading-none">
                {result.discountedPrice.toLocaleString()}
              </span>
              <span className="text-base font-medium"> 원</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
