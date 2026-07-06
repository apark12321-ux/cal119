import React, { useState } from 'react';

export default function DutchPay() {
  const [totalAmount, setTotalAmount] = useState<number>(128000);
  const [peopleCount, setPeopleCount] = useState<number>(4);
  const [roundUnit, setRoundUnit] = useState<number>(100); // rounds to 100 won
  const [memo, setMemo] = useState<string>('강남역 조개구이 모임');
  const [copied, setCopied] = useState<boolean>(false);

  const [result, setResult] = useState<{
    exactPerPerson: number;
    roundedPerPerson: number;
    leaderDifference: number;
    shareText: string;
  } | null>(null);

  const handleCalculate = () => {
    if (!totalAmount || totalAmount <= 0) return;
    if (!peopleCount || peopleCount <= 0) return;

    const exact = totalAmount / peopleCount;
    let rounded = exact;

    if (roundUnit === 1) {
      rounded = Math.round(exact);
    } else {
      // Round down or round standard to unit
      rounded = Math.floor(exact / roundUnit) * roundUnit;
    }

    const totalCollected = rounded * peopleCount;
    const leaderDifference = totalAmount - totalCollected; // Leader pays the difference

    // Generate Share text
    const shareText = `💸 [N빵 정산 요정] 💸\n------------------------\n📌 모임명: ${memo || '오늘의 맛집 모임'}\n💰 총 정산금액: ${totalAmount.toLocaleString()}원\n👥 정산 인원: ${peopleCount}명\n\n👉 1인당 보낼 금액: ${rounded.toLocaleString()}원\n* 총무 계좌번호로 신속한 입금 부탁드립니다!\n------------------------\n${
      leaderDifference > 0
        ? `💡 자투리 차액 (${leaderDifference.toLocaleString()}원)은 정산 총무가 쿨하게 부담합니다!`
        : leaderDifference < 0
        ? `💡 소소한 이득 (${Math.abs(leaderDifference).toLocaleString()}원)은 총무 커피값으로 기여됩니다!`
        : '✨ 정확히 딱 떨어지는 완벽한 정산 완료!'
    }`;

    setResult({
      exactPerPerson: Number(exact.toFixed(2)),
      roundedPerPerson: rounded,
      leaderDifference,
      shareText
    });
    setCopied(false);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
        💸 더치페이 모임 정보 기입
      </h3>

      <div className="space-y-6">
        {/* Memo / Context */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            모임 내용 / 정산 메모 (선택)
          </label>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="예: 1차 곱창 골목 모임"
            className="w-full text-lg p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Total Cost Input */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            결제 총합 금액 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={totalAmount || ''}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              placeholder="예: 128000"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium font-mono">원</span>
          </div>
        </div>

        {/* People Count */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            정산에 참여할 총 인원수 (명)
          </label>
          <div className="relative">
            <input
              type="number"
              value={peopleCount || ''}
              onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value)))}
              placeholder="예: 4"
              className="w-full text-lg font-mono p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100"
            />
            <span className="absolute right-4 top-3 text-zinc-500 font-medium font-mono">명</span>
          </div>
        </div>

        {/* Rounding unit */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            동전 정산 절사 단위
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: '1원 단위', val: 1 },
              { label: '10원 절사', val: 10 },
              { label: '100원 절사', val: 100 },
              { label: '1000원 절사', val: 1000 }
            ].map((unit) => (
              <button
                key={unit.val}
                type="button"
                onClick={() => setRoundUnit(unit.val)}
                className={`py-3 text-xs font-bold rounded-xl border transition ${
                  roundUnit === unit.val
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-indigo-650 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-sm active:scale-[0.98] transition animate-none"
        >
          🧮 정산 요정 계산 수행
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 dark:border-zinc-800 space-y-6 animate-slide-down">
          <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            📊 정산 분석 결과표
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
              <span className="text-[11px] text-zinc-400 font-bold block">1인당 소수점 단위액</span>
              <span className="text-base font-bold block text-zinc-500 dark:text-zinc-400 mt-2">
                {result.exactPerPerson.toLocaleString()} 원
              </span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-105 dark:border-zinc-800 relative overflow-hidden">
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold block">1인당 송금 대하액</span>
              <span className="text-xl font-extrabold block text-indigo-600 dark:text-indigo-400 mt-2">
                {result.roundedPerPerson.toLocaleString()} 원
              </span>
            </div>
          </div>

          <div className="p-4 bg-amber-50/40 dark:bg-amber-950/10 border border-amber-150 dark:border-amber-900/30 rounded-xl text-xs leading-relaxed text-amber-900 dark:text-amber-400">
            📌 <strong>총무 정산 차액 가산 가이드:</strong><br />
            {result.leaderDifference > 0 ? (
              <span>각 정원 절사로 발생하는 미입금 누수분 <strong className="text-red-500 font-bold">{result.leaderDifference.toLocaleString()}원</strong>은 정산 총무가 최종 지불합니다.</span>
            ) : result.leaderDifference < 0 ? (
              <span>각 정원 올림으로 총무가 추가 회수하는 잉여분 <strong className="text-emerald-500 font-bold">{Math.abs(result.leaderDifference).toLocaleString()}원</strong> 만큼은 총무의 공수로 환원됩니다!</span>
            ) : (
              <span>완벽하게 딱 맞닿아 양측 손실 없이 완벽히 끝마쳤습니다!</span>
            )}
          </div>

          {/* Kakao share text block */}
          <div className="space-y-3">
            <span className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              카카오톡 전송 / 공유 전용 정산 요약본
            </span>
            <textarea
              readOnly
              value={result.shareText}
              className="w-full h-40 p-4 bg-zinc-950 text-zinc-200 rounded-xl border border-zinc-805 text-sm font-mono select-all focus:outline-none focus:ring-0 leading-relaxed"
            />
            <button
              onClick={handleCopy}
              className={`w-full py-4 rounded-xl text-md font-bold transition flex items-center justify-center gap-2 focus:outline-none ${
                copied
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-zinc-900 hover:bg-zinc-850 text-white dark:bg-zinc-800 dark:hover:bg-zinc-750'
              }`}
            >
              <span>{copied ? '✓ 클립보드 복사 완료!' : '👥 카톡 정산문구 복사하기'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
