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

    // Generate KakaoTalk share text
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
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 md:p-6 space-y-5">
      <div className="space-y-4">
        {/* Memo / Context */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            모임 내용 / 정산 메모 (선택)
          </label>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="예: 1차 곱창 골목 모임"
            className="w-full"
          />
        </div>

        {/* Total Cost Input */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            결제 총합 금액 (원)
          </label>
          <div className="relative">
            <input
              type="number"
              value={totalAmount || ''}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500 font-mono">원</span>
          </div>
        </div>

        {/* People Count */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">
            정산에 참여할 총 인원수 (명)
          </label>
          <div className="relative">
            <input
              type="number"
              value={peopleCount || ''}
              onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value)))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500 font-mono">명</span>
          </div>
        </div>

        {/* Rounding unit */}
        <div>
          <label className="block text-xs font-black text-slate-705 mb-2">
            동전 정산 절사 단위
          </label>
          <div className="grid grid-cols-4 gap-1.5">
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
                className={`py-2 text-[10px] font-bold rounded-lg border transition ${
                  roundUnit === unit.val
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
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
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-2"
        >
          N빵 정산 시작하기
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4 animate-slide-down">
          <h4 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-2">
            깔끔한 정산 요약표
          </h4>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-white p-3 rounded-lg border border-slate-150">
              <span className="text-[9px] text-slate-400 font-bold block">1인당 실제 금액</span>
              <span className="text-sm font-bold block text-slate-500 mt-1">
                {result.exactPerPerson.toLocaleString()} 원
              </span>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-150 relative overflow-hidden">
              <div className="absolute right-0 top-0 bg-blue-600 text-white text-[7px] font-black tracking-widest px-1.5 py-0.5 rounded-bl">
                절정완료
              </div>
              <span className="text-[9px] text-slate-400 font-bold block">1인당 송금 요청액</span>
              <span className="text-md font-black block text-blue-600 mt-1">
                {result.roundedPerPerson.toLocaleString()} 원
              </span>
            </div>
          </div>

          <div className="p-3 bg-amber-50/40 border border-amber-150 rounded-lg text-[10px] leading-relaxed text-amber-900">
            📌 <strong>총무 정산 차액 가산 가이드:</strong><br />
            {result.leaderDifference > 0 ? (
              <span>각 정원 절사로 발생하는 미입금 누수분 <strong className="text-red-500 font-bold">{result.leaderDifference.toLocaleString()}원</strong>은 정산 총무가 최종 지불합니다.</span>
            ) : result.leaderDifference < 0 ? (
              <span>각 정원 올림으로 총무가 추가 회수하는 잉여분 <strong className="text-emerald-500 font-bold">{Math.abs(result.leaderDifference).toLocaleString()}원</strong> 만큼은 총무의 공수로 환원됩니다!</span>
            ) : (
              <span>한 푼도 조율할 오차 없이 완벽하게 단 한푼까지 정리가 딱 마지노선에 도달하였습니다.</span>
            )}
          </div>

          {/* Kakao share text block */}
          <div className="space-y-1.5">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              카카오톡 전송 / 공유용 텍스트
            </span>
            <textarea
              readOnly
              value={result.shareText}
              className="w-full h-36 p-3 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 text-xs font-mono select-all focus:outline-none focus:ring-0 leading-relaxed"
            />
            <button
              onClick={handleCopy}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 focus:outline-none ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <span>{copied ? '✓ 정산 복사 완료!' : '👥 카톡 정산문구 복사하기'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
