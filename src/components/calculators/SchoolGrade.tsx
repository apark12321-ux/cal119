import React, { useState } from 'react';

interface SubjectEntry {
  id: string;
  name: string;
  units: number; // 단위수
  grade: number; // 등급 (1 ~ 9)
}

export default function SchoolGrade() {
  const [subjects, setSubjects] = useState<SubjectEntry[]>([
    { id: '1', name: '국어', units: 4, grade: 1 },
    { id: '2', name: '수학', units: 4, grade: 2 },
    { id: '3', name: '영어', units: 4, grade: 1 },
    { id: '4', name: '과학', units: 3, grade: 3 },
  ]);

  const [newName, setNewName] = useState<string>('');
  const [newUnits, setNewUnits] = useState<number>(3);
  const [newGrade, setNewGrade] = useState<number>(1);

  const [result, setResult] = useState<{
    totalUnits: number;
    weightedGrade: number;
    gradeLevel: string;
  } | null>(null);

  const addSubject = () => {
    const name = newName.trim() || `과목${subjects.length + 1}`;
    const entry: SubjectEntry = {
      id: Date.now().toString(),
      name,
      units: newUnits,
      grade: newGrade,
    };
    setSubjects([...subjects, entry]);
    setNewName('');
    setNewUnits(3);
    setNewGrade(1);
    setResult(null);
  };

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id));
    setResult(null);
  };

  const handleCalculate = () => {
    if (subjects.length === 0) {
      alert('최소 한 개 이상의 과목을 추가하셔야 정산이 가능합니다.');
      return;
    }

    let totalUnits = 0;
    let sumWeightedGrades = 0;

    subjects.forEach((subj) => {
      totalUnits += subj.units;
      sumWeightedGrades += subj.grade * subj.units;
    });

    const weightedGrade = Math.round((sumWeightedGrades / totalUnits) * 100) / 100;

    let gradeLevel = '중위권 수위 수준입니다 (4등급 내외)';
    if (weightedGrade <= 1.5) {
      gradeLevel = '전국 최상위 극 초우수 (서울대, 의예과 수시 진출 한계)';
    } else if (weightedGrade <= 2.5) {
      gradeLevel = '상위권 학업 성취 우수 (인서울 주요 대학 교과 상위 통과)';
    } else if (weightedGrade <= 3.5) {
      gradeLevel = '중상위권 양호 (수도권 핵심 및 거점 국립대 지원권)';
    }

    setResult({
      totalUnits,
      weightedGrade,
      gradeLevel,
    });
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
        ✏️ 고등학교 내신 등급 계산기
      </h3>

      <div className="space-y-6">
        {/* Dynamic Entry Form */}
        <div className="p-4 bg-zinc-50 border rounded-xl space-y-4">
          <span className="text-[10px] bg-blue-600 text-white font-extrabold px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">
            과목 수동 수강 정보 추가
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">과목명</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="예: 사회/한국사"
                className="w-full text-xs p-2 bg-white border border-zinc-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">이수단위수</label>
              <select
                value={newUnits}
                onChange={(e) => setNewUnits(Number(e.target.value))}
                className="w-full text-xs p-2 bg-white border border-zinc-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900 font-mono"
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>{num} 단위</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">석차 등급</label>
              <select
                value={newGrade}
                onChange={(e) => setNewGrade(Number(e.target.value))}
                className="w-full text-xs p-2 bg-white border border-zinc-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900 font-mono"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((grade) => (
                  <option key={grade} value={grade}>{grade} 등급</option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={addSubject}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold p-2 text-xs rounded-xl transition"
          >
            ➕ 과목 등록 목록에 적재
          </button>
        </div>

        {/* Current list */}
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">
            입력된 모든 이수 과목 목록 ({subjects.length}개)
          </label>
          <div className="border border-zinc-200 rounded-xl overflow-hidden divide-y divide-zinc-100 max-h-48 overflow-y-auto no-scrollbar">
            {subjects.length === 0 ? (
              <p className="p-8 text-center text-xs text-zinc-400 font-semibold">동록된 이수 과목이 없습니다. 과목을 추가해주세요.</p>
            ) : (
              subjects.map((subj) => (
                <div key={subj.id} className="p-3 bg-white flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-zinc-800">{subj.name}</span>
                    <span className="px-2 py-0.5 bg-zinc-100 rounded text-[10px] text-zinc-500 font-mono">{subj.units}단위</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-blue-600 font-mono">{subj.grade} 등급</span>
                    <button
                      onClick={() => removeSubject(subj.id)}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-base shadow-sm active:scale-[0.98] transition"
        >
          🧮 단위수가중 평균내신 구하기
        </button>
      </div>

      {result && (
        <div className="mt-8 pt-8 border-t border-zinc-100 animate-fade-in">
          <h4 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
            🔍 과목 가중 가동 내역 결과
          </h4>

          {/* Diagnostic banner */}
          <div className="p-4 rounded-xl mb-6 text-xs flex items-start gap-2.5 bg-blue-50 text-blue-800 border border-blue-150">
            <span className="text-lg leading-none">🎖️</span>
            <p className="leading-relaxed font-semibold"><strong>입시 기회평:</strong> {result.gradeLevel}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
              <span className="text-xs text-zinc-400 font-semibold block mb-1">합산 총 이수 단위수</span>
              <span className="text-lg font-bold font-mono text-zinc-850">
                {result.totalUnits}
              </span>
              <span className="text-xs font-semibold text-zinc-400"> 단위</span>
            </div>

            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-xs text-center flex flex-col justify-center">
              <span className="text-xs opacity-90 font-semibold block">가중 가동 평균 내신등급</span>
              <div>
                <span className="text-3xl font-black font-mono">
                  {result.weightedGrade}
                </span>
                <span className="text-xs font-semibold"> 등급</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
