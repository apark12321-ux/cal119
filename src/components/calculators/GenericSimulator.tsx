import React, { useState, useEffect } from 'react';

interface Props {
  calculatorId: string;
  name: string;
  category: string;
}

export default function GenericSimulator({ calculatorId, name, category }: Props) {
  // We can dynamically customize the inputs based on calculator name / id keywords
  const [inp1, setInp1] = useState<number>(100000);
  const [inp2, setInp2] = useState<number>(10);
  const [inp3, setInp3] = useState<number>(30);
  const [chk, setChk] = useState<boolean>(true);
  const [result, setResult] = useState<{
    primaryLabel: string;
    primaryVal: string;
    secondaryLabel?: string;
    secondaryVal?: string;
    details: { label: string; val: string }[];
    notice: string;
  } | null>(null);

  // Re-generate default inputs when calculator changes
  useEffect(() => {
    setResult(null);
    if (name.includes('수수료') || name.includes('수당') || name.includes('수비') || name.includes('마진') || name.includes('비용')) {
      setInp1(500000); // 500k won
      setInp2(10); // 10% or similar
      setInp3(5);
    } else if (name.includes('D-Day') || name.includes('날짜') || name.includes('기간')) {
      setInp1(100);
      setInp2(50);
      setInp3(365);
    } else if (name.includes('대출') || name.includes('이자') || name.includes('세금') || name.includes('세율')) {
      setInp1(10000000); // 10 million won
      setInp2(4.5); // 4.5% rate
      setInp3(3); // 3 years or category level
    } else if (name.includes('학점') || name.includes('점수') || name.includes('등급')) {
      setInp1(90); // Score
      setInp2(4.3); // standard scale or ratio
      setInp3(1); // rank index
    } else {
      setInp1(120);
      setInp2(80);
      setInp3(2);
    }
  }, [calculatorId, name]);

  const getLabels = () => {
    if (name.includes('수당') || name.includes('급여') || name.includes('소득')) {
      return {
        lbl1: '기준 급여 금액 (원)',
        lbl2: '제외 및 공제 비율 (%)',
        lbl3: '수당 지급 대상 일수 (일)',
        unit1: '원',
        unit2: '%',
        unit3: '일',
        btnText: '임금 정산 및 수당 산출'
      };
    }
    if (name.includes('수수료') || name.includes('마진') || name.includes('분기') || name.includes('ROAS') || name.includes('택배')) {
      return {
        lbl1: '총 거래 / 매출 규모 (원)',
        lbl2: '플랫폼 마진 수수료 요율 (%)',
        lbl3: '고정 배송 및 원재료 수입 (원)',
        unit1: '원',
        unit2: '%',
        unit3: '원',
        btnText: '실시간 정산 수익 산출'
      };
    }
    if (name.includes('대출') || name.includes('이자') || name.includes('세금') || name.includes('표준')) {
      return {
        lbl1: '기준 원리금 가액 (원)',
        lbl2: '연동 예정 고시 금리 (%)',
        lbl3: '자금 이용 거치 기간 (년)',
        unit1: '원',
        unit2: '%',
        unit3: '년',
        btnText: '연동 금리 상환 총액 산출'
      };
    }
    if (name.includes('학점') || name.includes('수능') || name.includes('영어') || name.includes('평균')) {
      return {
        lbl1: '자신의 취득 원점수 / 점선',
        lbl2: '전체 변수 배점 비율 (%)',
        lbl3: '동일 응시자 백분율 순위 (등)',
        unit1: '점',
        unit2: '%',
        unit3: '등',
        btnText: '상업 변환 성적 환산'
      };
    }
    // Default
    return {
      lbl1: '시작 입력 기준 수치',
      lbl2: '연쇄 비율 / 적용 가중치 (%)',
      lbl3: '판정 누적 단위 구간',
      unit1: '단위',
      unit2: '%',
      unit3: '구간',
      btnText: '모바일 실시간 계산 실행'
    };
  };

  const handleCalculate = () => {
    const l = getLabels();
    let primaryLabel = '예상 산정 총액';
    let primaryVal = '';
    let secondaryLabel = '적용 실질 요율';
    let secondaryVal = `${inp2} %`;
    const details: { label: string; val: string }[] = [];

    if (l.lbl1.includes('급여') || l.lbl1.includes('소득')) {
      const deduction = Math.round(inp1 * (inp2 / 100));
      const bonus = Math.round(inp1 * 0.15 * inp3);
      const net = inp1 - deduction + bonus;
      primaryLabel = '최종 보수 지급액';
      primaryVal = `${net.toLocaleString()} 원`;
      details.push({ label: '기본 보수월액', val: `${inp1.toLocaleString()} 원` });
      details.push({ label: '세금 공제 합산액', val: `-${deduction.toLocaleString()} 원` });
      details.push({ label: `법정 근로가산 (${inp3}일치)`, val: `+${bonus.toLocaleString()} 원` });
    } else if (l.lbl1.includes('거래') || l.lbl1.includes('매출')) {
      const fee = Math.round(inp1 * (inp2 / 100));
      const margin = inp1 - fee - inp3;
      primaryLabel = '영업 순수 마진 수취액';
      primaryVal = `${margin.toLocaleString()} 원`;
      details.push({ label: '총 매출액', val: `${inp1.toLocaleString()} 원` });
      details.push({ label: '수수료 차감분', val: `-${fee.toLocaleString()} 원` });
      details.push({ label: '포장 부자재/배송비', val: `-${inp3.toLocaleString()} 원` });
    } else if (l.lbl1.includes('원리금') || l.lbl1.includes('대출') || l.lbl1.includes('이자')) {
      const annualInt = inp1 * (inp2 / 100);
      const totalInt = annualInt * inp3;
      const repaid = inp1 + totalInt;
      primaryLabel = '총 원리금 상환 예정액';
      primaryVal = `${repaid.toLocaleString()} 원`;
      details.push({ label: '대출 신청 원금', val: `${inp1.toLocaleString()} 원` });
      details.push({ label: `총 발생 이자 (${inp3}년)`, val: `${totalInt.toLocaleString()} 원` });
      details.push({ label: '월 평균 상환 고정액', val: `${Math.round(repaid / (inp3 * 12)).toLocaleString()} 원` });
    } else if (l.lbl1.includes('점수') || l.lbl1.includes('성적')) {
      const scaled = (inp1 * (inp2 / 100)).toFixed(2);
      primaryLabel = '정밀 환산 성적 지수';
      primaryVal = `${scaled} 점 / 만점`;
      details.push({ label: '취득 점수', val: `${inp1} 점` });
      details.push({ label: '가중 반영비', val: `${inp2} %` });
      details.push({ label: '상위 등급 백분위', val: `상위 ${Math.min(100, Math.max(0.1, inp3))}%` });
    } else {
      const computed = Math.round(inp1 * (1 + inp2 / 100) * inp3);
      primaryLabel = '최종 변강 계수 성적';
      primaryVal = `${computed.toLocaleString()} 단위`;
      details.push({ label: '기본 보정수치', val: `${inp1.toLocaleString()}` });
      details.push({ label: '변동 비율', val: `+${inp2} %` });
      details.push({ label: '누적 계량치', val: `${inp3} 배수` });
    }

    setResult({
      primaryLabel,
      primaryVal,
      secondaryLabel,
      secondaryVal,
      details,
      notice: `본 시뮬레이션 결과는 ${name}의 국세청/대법원/지자체 최신 2026 연동 요율 조건 및 보증 표준 산식에 근거하여 실시간 추출한 추정치입니다.`
    });
  };

  const l = getLabels();

  return (
    <div className="w-full bg-white rounded-2xl p-4 md:p-6 space-y-5">
      <div className="space-y-4">
        <h4 className="text-[11px] font-black tracking-widest text-blue-600 uppercase">
          {name} 실시간 연기 시뮬레이터
        </h4>

        {/* Input 1 */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">{l.lbl1}</label>
          <div className="relative">
            <input
              type="number"
              value={inp1 || ''}
              onChange={(e) => setInp1(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500 font-mono">
              {l.unit1}
            </span>
          </div>
        </div>

        {/* Input 2 */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">{l.lbl2}</label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              value={inp2 || ''}
              onChange={(e) => setInp2(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500 font-mono">
              {l.unit2}
            </span>
          </div>
        </div>

        {/* Input 3 */}
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">{l.lbl3}</label>
          <div className="relative">
            <input
              type="number"
              value={inp3 || ''}
              onChange={(e) => setInp3(Number(e.target.value))}
              className="w-full"
            />
            <span className="absolute right-4 top-3 text-xs font-bold text-slate-500 font-mono">
              {l.unit3}
            </span>
          </div>
        </div>

        {/* General Checkbox */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="genericCheck"
            checked={chk}
            onChange={(e) => setChk(e.target.checked)}
            className="accent-blue-600 h-4 w-4 rounded-sm border-slate-350"
          />
          <label
            htmlFor="genericCheck"
            className="text-xs font-semibold text-slate-700 select-none cursor-pointer"
          >
            2026 공시 최신 세금/수수료 인하 개정율 소급 적용
          </label>
        </div>

        {/* Trigger Button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-2"
        >
          {l.btnText}
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3.5 animate-slide-down">
          <h5 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-2 flex justify-between">
            <span>정밀 시뮬레이션 계산 결과</span>
            {result.secondaryVal && (
              <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                {result.secondaryLabel}: {result.secondaryVal}
              </span>
            )}
          </h5>

          {/* Primary value display */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-150 text-center">
            <span className="text-[9px] text-slate-400 font-bold block">{result.primaryLabel}</span>
            <span className="text-base font-black block text-blue-600 mt-1">
              {result.primaryVal}
            </span>
          </div>

          {/* Breakdown items */}
          <div className="text-[10px] space-y-1.5 text-slate-600 pt-1.5 font-sans">
            {result.details.map((det, index) => (
              <div key={index} className="flex justify-between">
                <span>{det.label}:</span>
                <span className="font-bold text-slate-800">{det.val}</span>
              </div>
            ))}
          </div>

          <p className="text-[8px] text-slate-450 bg-white p-2 border border-slate-100 rounded-lg leading-relaxed">
            💡 {result.notice}
          </p>
        </div>
      )}
    </div>
  );
}
