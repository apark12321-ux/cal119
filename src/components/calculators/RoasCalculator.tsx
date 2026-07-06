import React, { useState } from 'react';

export default function RoasCalculator() {
  const [adSpend, setAdSpend] = useState<number>(3000000); // Ad Cost
  const [revenue, setRevenue] = useState<number>(12000000); // Total Revenue
  const [clicks, setClicks] = useState<number>(10000); // Ad clicks
  const [conversions, setConversions] = useState<number>(300); // Conversions

  const [result, setResult] = useState<{
    roas: number;
    cpc: number;
    cvr: number;
    cpa: number;
    avgOrderValue: number;
    efficiencyRating: string;
    efficiencyColor: string;
  } | null>(null);

  const handleCalculate = () => {
    // 1. ROAS Calculation (%) = Generated Revenue / Ad Spend * 100
    const roas = adSpend > 0 ? (revenue / adSpend) * 100 : 0;

    // 2. CPC (Cost per Click) = Ad Spend / Clicks
    const cpc = clicks > 0 ? Math.round(adSpend / clicks) : 0;

    // 3. CVR (Conversion Rate) (%) = Conversions / Clicks * 100
    const cvr = clicks > 0 ? Math.round((conversions / clicks) * 10000) / 100 : 0;

    // 4. CPA (Cost per Acquisition) = Ad Spend / Conversions
    const cpa = conversions > 0 ? Math.round(adSpend / conversions) : 0;

    // 5. Average Order Value (AOV) = Revenue / Conversions
    const avgOrderValue = conversions > 0 ? Math.round(revenue / conversions) : 0;

    // Determine efficiency rating
    let efficiencyRating = '매우 심각 (적자 국면)';
    let efficiencyColor = 'bg-red-50 text-red-800 border-red-150';
    if (roas >= 400) {
      efficiencyRating = 'S급 최고 효율 (수익성 극대화 최적화 단계)';
      efficiencyColor = 'bg-emerald-50 text-emerald-800 border-emerald-150';
    } else if (roas >= 250) {
      efficiencyRating = '우수한 광고 수익율 (지속 성장 및 유지 권장)';
      efficiencyColor = 'bg-blue-50 text-blue-800 border-blue-150';
    } else if (roas >= 150) {
      efficiencyRating = '보통 수준 (배송비/사입 원가 구도에 따른 보정 검토 필요)';
      efficiencyColor = 'bg-amber-50 text-amber-800 border-amber-150';
    }

    setResult({
      roas: Math.round(roas),
      cpc,
      cvr,
      cpa,
      avgOrderValue,
      efficiencyRating,
      efficiencyColor,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        📈 ROAS 및 광고 효율 분석기
      </h3>

      <div className="space-y-4">
        {/* Ad spending */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            집행 광고비 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={adSpend || ''}
              onChange={(e) => setAdSpend(Number(e.target.value))}
              placeholder="예: 3000000"
              className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
          </div>
        </div>

        {/* Revenue */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            광고 연동 발생 총 판매 액수 (매출액)
          </label>
          <div className="relative">
            <input
              type="number"
              value={revenue || ''}
              onChange={(e) => setRevenue(Number(e.target.value))}
              placeholder="예: 12000000"
              className="w-full text-base font-mono p-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
            />
            <span className="absolute right-4 top-3.5 text-zinc-500 text-xs font-semibold">원</span>
          </div>
        </div>

        {/* Metric indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              유인 클릭수 (Clicks)
            </label>
            <div className="relative">
              <input
                type="number"
                value={clicks || ''}
                onChange={(e) => setClicks(Number(e.target.value))}
                className="w-full text-sm font-mono p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3 text-zinc-400 text-xs font-semibold">클릭</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              최종 구매 건수 (Conversions)
            </label>
            <div className="relative">
              <input
                type="number"
                value={conversions || ''}
                onChange={(e) => setConversions(Number(e.target.value))}
                className="w-full text-sm font-mono p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900"
              />
              <span className="absolute right-3 top-3 text-zinc-400 text-xs font-semibold">회 건</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 광고 성과 종합 진단하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 animate-fade-in">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 마케팅 효율 진단 등표
          </h4>

          {/* Efficiency Banner */}
          <div className={`p-4 rounded-xl mb-6 text-xs border flex items-center gap-2.5 font-semibold ${result.efficiencyColor}`}>
            <span className="text-lg">📢</span>
            <p><strong>진단 등단:</strong> {result.efficiencyRating}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-semibold block mb-0.5">평균 클릭 원가(CPC)</span>
              <span className="text-sm font-bold font-mono text-zinc-850">{result.cpc.toLocaleString()}원</span>
            </div>

            <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-semibold block mb-0.5">고객 구매전환율(CVR)</span>
              <span className="text-sm font-bold font-mono text-zinc-850">{result.cvr}%</span>
            </div>

            <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-semibold block mb-0.5">고객획득비용(CPA)</span>
              <span className="text-sm font-bold font-mono text-zinc-850">{result.cpa.toLocaleString()}원</span>
            </div>

            <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-semibold block mb-0.5">객단가 (Avg Order)</span>
              <span className="text-sm font-bold font-mono text-zinc-850">{result.avgOrderValue.toLocaleString()}원</span>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-5 shadow-sm text-center">
            <span className="text-xs opacity-90 font-semibold block mb-1">계산된 광고 수익률 (ROAS)</span>
            <span className="text-3xl font-black font-mono">
              {result.roas}%
            </span>
            <p className="text-[10px] opacity-80 mt-1">
              (광고비 투자 기준 약 { (revenue/adSpend).toFixed(1) }배의 매출액을 확보하였습니다)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
