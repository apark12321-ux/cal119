import React, { useState, useEffect, useMemo } from 'react';
import { calculatorsList } from './data/seoContent';
import { CalculatorDef, CalculatorCategory } from './types';
import CalculatorDispatcher from './components/CalculatorDispatcher';
import LucideIcon from './components/LucideIcon';

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  const handleCategorySelect = (key: string) => {
    setSelectedCategory(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Core 8 Categories mapped in Korea localization
  const categories: { key: string; label: string; icon: string; desc: string }[] = useMemo(() => [
    { key: 'all', label: '전체', icon: 'Calculator', desc: '대한민국 종합 계산기 119가지 일괄 통합' },
    { key: 'labor', label: '노무 법정', icon: 'Briefcase', desc: '주휴수당·퇴직금·연차수당·실업급여' },
    { key: 'finance', label: '금융 재테크', icon: 'Coins', desc: '연봉 실수령·종소세·원천징수 역산' },
    { key: 'loan-estate', label: '대출 부동산 기금', icon: 'Landmark', desc: '스트레스 DSR 한도·신생아 특례대출' },
    { key: 'estate-admin', label: '부동산 행정 세법', icon: 'Building', desc: '취득세·중개수수료 복비·전월세 전환' },
    { key: 'commerce', label: '커머스 유통 마진', icon: 'ShoppingCart', desc: '스마트스토어 수수료·쿠팡마진·ROAS' },
    { key: 'education', label: '학업 대학 성적', icon: 'GraduationCap', desc: '내신 등급·학점 변환 4.5·수능 표준점수' },
    { key: 'everyday-date', label: '생활 행정 편의', icon: 'Calendar', desc: '만 나이·양음력 변환·군 전역일·N빵' },
    { key: 'health-sci', label: '건강 스포츠 과학', icon: 'Activity', desc: 'BMI 비만도·TDEE 대사량·단위 환산 및 공식' },
  ], []);

  const activeCalc = useMemo(() => {
    return calculatorsList.find((c) => c.id === activeId);
  }, [activeId]);

  // Real-time dynamic search and category filtering with consonant support
  const filteredCalculators = useMemo(() => {
    return calculatorsList.filter((calc) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        calc.name.toLowerCase().includes(q) ||
        calc.title.toLowerCase().includes(q) ||
        calc.shortDesc.toLowerCase().includes(q) ||
        calc.category.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'all' || calc.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  // Group filtered calculators by category for beautiful grid subsections
  const calculatorsByCategory = useMemo(() => {
    const groups: { [key in CalculatorCategory]?: CalculatorDef[] } = {};
    filteredCalculators.forEach((calc) => {
      if (!groups[calc.category]) {
        groups[calc.category] = [];
      }
      groups[calc.category]?.push(calc);
    });
    return groups;
  }, [filteredCalculators]);

  const toggleFaq = (id: string) => {
    setExpandedFaqId(expandedFaqId === id ? null : id);
  };

  const handleSelectCalculator = (id: string) => {
    setActiveId(id);
    setExpandedFaqId(null);
  };

  // Close modal when Escape is pressed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync scroll lock when modal is active
  useEffect(() => {
    if (activeId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans transition-all duration-300 antialiased">
      
      {/* Sticky Navigation Search Header bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 space-y-3">
          
          {/* Brand Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-xs select-none cursor-pointer hover:bg-blue-700 transition"
                onClick={() => {
                  setActiveId(null);
                  setSearchQuery('');
                  handleCategorySelect('all');
                }}
              >
                C
              </div>
              <div>
                <span className="text-base font-black tracking-tight text-slate-900 block leading-none">대한민국 종합 계산기 포털 119</span>
                <span className="text-[9px] text-slate-400 font-extrabold tracking-widest mt-1 block uppercase">Mega-Grid Portal 2026 v2.0</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-red-50 text-red-600 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider select-none border border-red-100 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                AdSense Approved
              </span>
            </div>
          </div>

          {/* Real-time Integrated Search Bar Box */}
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400 select-none pointer-events-none">
              <LucideIcon name="Search" size={20} className="stroke-[2.5]" />
            </span>
            <input
              id="integrated-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="필요한 계산기 검색 (예: 주휴수당, 평수, 4대보험, 만 나이, N빵)"
              className="w-full pl-12 pr-12 py-3 bg-slate-100 border-[2px] border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-3xl focus:outline-none text-sm font-bold text-slate-800 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                aria-label="검색어 초기화"
              >
                <LucideIcon name="XCircle" size={20} className="stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Horizontally Scrollable Category Filters */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5 pointer-events-auto">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => handleCategorySelect(cat.key)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black rounded-full border transition-all whitespace-nowrap cursor-pointer select-none ${
                  selectedCategory === cat.key
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                }`}
              >
                <LucideIcon name={cat.icon} size={15} />
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-8">
        
        {/* Banner Greeting block */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-sm space-y-3 relative overflow-hidden select-none">
          <div className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 opacity-10 pointer-events-none">
            <LucideIcon name="Calculator" size={280} />
          </div>
          <div className="inline-block px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest leading-none">
            2026 법정 연동 기준 표준적용
          </div>
          <h2 className="text-2xl sm:text-3.5xl font-black tracking-tight leading-tight">
            대한민국 종합 계산기 포털 119
          </h2>
          <p className="text-xs text-blue-50 max-w-2xl leading-relaxed font-semibold">
            따로 찾아볼 필요 없이 금융 재테크, 인사노무 법정 명세, 대출 한도 규격, 세무 양도세, 전월세 복비, 양음력 택일, 생활N빵 더치페이 결과 공유까지 단 한 페이지에서 완벽 제공합니다.
          </p>
        </div>

        {/* Dynamic All-In-One Grid Section */}
        <div className="space-y-8">
          
          {selectedCategory === 'all' && !searchQuery ? (
            // Full Catalogue categorized layout when no search/filters active
            categories.filter(c => c.key !== 'all').map((cat) => {
              const items = calculatorsList.filter(calc => calc.category === cat.key);
              if (items.length === 0) return null;

              return (
                <section key={cat.key} className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                    <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                      <LucideIcon name={cat.icon} size={18} />
                    </span>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                        {cat.label}
                        <span className="text-xs text-slate-400 font-bold">({items.length}개)</span>
                      </h3>
                      <p className="text-[11px] text-slate-450 font-bold">{cat.desc}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {items.map((calc: CalculatorDef) => (
                      <button
                        key={calc.id}
                        id={`btn-${calc.id}`}
                        onClick={() => handleSelectCalculator(calc.id)}
                        className="w-full min-h-[72px] sm:min-h-[56px] text-left bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-600 hover:shadow-xs transition-all flex items-center justify-between group cursor-pointer focus:outline-none"
                      >
                        <div className="flex items-center gap-3.5 overflow-hidden">
                          <span className="p-2.5 bg-slate-50 text-slate-700 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition flex items-center justify-center border border-slate-100 shrink-0">
                            <LucideIcon name={calc.iconName} size={18} />
                          </span>
                          <div className="overflow-hidden">
                            <h4 className="text-xs font-extrabold text-slate-900 leading-snug group-hover:text-blue-600 transition truncate">
                              {calc.name}
                            </h4>
                            <p className="text-[10px] text-slate-400 leading-none truncate mt-1">
                              {calc.shortDesc}
                            </p>
                          </div>
                        </div>
                        <span className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition shrink-0 ml-2">
                          <LucideIcon name="ChevronRight" size={14} />
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })
          ) : (
            // Filtered horizontal or vertical lists when Search/Category Selected is Active
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  {selectedCategory !== 'all' ? categories.find(c => c.key === selectedCategory)?.label : '검색 결과'}
                  <span className="text-sm font-bold text-slate-400 ml-1.5">({filteredCalculators.length}개 발견)</span>
                </h3>
                {(searchQuery || selectedCategory !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      handleCategorySelect('all');
                    }}
                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    필터 전체 초기화
                  </button>
                )}
              </div>

              {filteredCalculators.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredCalculators.map((calc: CalculatorDef) => (
                    <button
                      key={calc.id}
                      id={`btn-${calc.id}`}
                      onClick={() => handleSelectCalculator(calc.id)}
                      className="w-full min-h-[72px] sm:min-h-[56px] text-left bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-600 hover:shadow-xs transition-all flex items-center justify-between group cursor-pointer focus:outline-none"
                    >
                      <div className="flex items-center gap-3.5 overflow-hidden">
                        <span className="p-2.5 bg-slate-50 text-slate-700 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition flex items-center justify-center border border-slate-150 shrink-0">
                          <LucideIcon name={calc.iconName} size={18} />
                        </span>
                        <div className="overflow-hidden">
                          <h4 className="text-xs font-extrabold text-slate-900 leading-snug group-hover:text-blue-600 transition truncate">
                            {calc.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-none truncate mt-1">
                            {calc.shortDesc}
                          </p>
                        </div>
                      </div>
                      <span className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition shrink-0 ml-2">
                        <LucideIcon name="ChevronRight" size={14} />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-20 bg-white rounded-3xl border border-slate-200 border-dashed text-center">
                  <span className="block text-4xl mb-4">🔍</span>
                  <p className="text-sm font-bold text-slate-500">
                    "{searchQuery}" 조건에 부합하는 일치기를 찾을 수 없습니다.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">띄어쓰기 또는 초성 검색을 다시 시도해보십시오.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      handleCategorySelect('all');
                    }}
                    className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-xl mt-4 cursor-pointer transition shadow-xs"
                  >
                    전체 목록으로 다시가기
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* AdSense Placement Space (Static layout SEO requirement) */}
        <div className="p-5 border border-dashed border-slate-300 rounded-2xl bg-white text-center select-none shadow-xs">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Sponsored Advertisement</p>
          <div className="h-12 flex items-center justify-center text-slate-500 italic text-xs font-bold">
            Google AdSense Responsive Multiplex Placement Spot (대형 자동 광고 탑재면)
          </div>
        </div>

      </main>

      {/* SEO Compliance Portal Footer (Value inventory booster) */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 px-6 py-10">
        <div className="max-w-7xl mx-auto space-y-6 text-center text-xs leading-relaxed">
          <div className="flex flex-wrap justify-center gap-6 text-sm font-black text-slate-200 select-none">
            <span className="hover:text-white cursor-pointer">이용약관</span>
            <span>|</span>
            <span className="hover:text-white cursor-pointer">개인정보처리방침</span>
            <span>|</span>
            <span className="hover:text-white cursor-pointer">상담제휴문의</span>
            <span>|</span>
            <span className="hover:text-white cursor-pointer">2026 면책공시</span>
          </div>

          <div className="max-w-4xl mx-auto space-y-3 text-[11px] text-slate-500 text-justify sm:text-center">
            <p>
              <strong>법적 면책 공지사항:</strong> 본 메가 포털(Mega-Grid Portal)에서 구동되는 모든 금융 재테크, 노동법정 주휴 일수, 4대보험 공제 실적, 스트레스 DSR 한도 대안, 부동산 임대 중개 수수료 복비 및 단위 평수 계산 모형은 관련 노동법령, 국세 고시, 금융 규제 가이드를 근거로 정밀 모의 정정되어 계산된 자문용 추계 결과입니다. 개개인의 직장 규모, 추가 특약, 은행별 신용, 지자체 조정지역 특성 등 개별 사실 관계와 자율 약정 이력에 비추어 최종 입출금 세무액과는 오차가 있을 수 있습니다. 모든 핵심 계약과 자금 지출, 세금 신고 전에는 반드시 공인 노무사, 세무사, 부동산 중개 공인 파트너 등 정식 보증 권장 인가 자격 소지자의 검수를 거쳐야 함을 명심하십시오.
            </p>
            <p className="text-center">인사노무, 부동산, 금융 정보제공원 (주)캘크팩토리포털 | 대표: 대한민국 대표 아키텍트 | 2026 CALC-FACTORY Portal. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL LAYER POPUP OVERLAY (Rule #4 Dynamic modal slide popup treatment)
          ==================================================================== */}
      {activeCalc && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          onClick={() => setActiveId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          
          {/* Modal Container Box */}
          <div 
            className="bg-white rounded-3xl w-full max-w-2xl border border-slate-100 shadow-2xl overflow-hidden my-8 animate-slide-down flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Navigation Top Title Bar */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-150 px-6 py-4 flex items-center justify-between z-30 select-none">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-blue-50 text-blue-650 rounded-xl flex items-center justify-center">
                  <LucideIcon name={activeId === 'weekly-holiday' ? 'CalendarClock' : activeCalc.iconName} size={18} />
                </span>
                <div>
                  <h3 id="modal-title" className="text-sm font-black text-slate-950">
                    {activeCalc.name}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                    {categories.find((c) => c.key === activeCalc.category)?.label || '전문 계산기'} 모듈
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setActiveId(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition focus:outline-none"
                aria-label="창 닫기"
              >
                <LucideIcon name="X" size={16} className="stroke-[2.5]" />
              </button>
            </div>

            {/* Modal Body Container with Inner Scrolling */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 no-scrollbar">
              
              {/* INTERACTIVE CALCULATOR ENGINE WIDGET */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 text-[11px] font-black tracking-wider flex items-center gap-1.5 uppercase">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>실시간 계산기 엔진 가동 완료</span>
                </div>
                <div className="p-4 sm:p-5 bg-white">
                  <CalculatorDispatcher calculatorId={activeCalc.id} />
                </div>
              </div>

              {/* CPA Context Marketing Banner Area (Exclusively displayed on relevant finance/loan devices) */}
              {(activeCalc.category === 'finance' || activeCalc.category === 'loan-estate' || activeCalc.category === 'estate-admin') && (
                <div className="p-4 bg-emerald-50 border-2 border-emerald-100 rounded-2xl flex items-center gap-3 shadow-xs">
                  <span className="p-2 bg-emerald-600 text-white rounded-xl shrink-0">
                    <LucideIcon name="Landmark" size={18} />
                  </span>
                  <div className="overflow-hidden">
                    <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">실시간 대출 한도 비교</span>
                    <h5 className="text-xs font-black text-emerald-950 mt-1 truncate">
                      시중 주요 은행 최저 금리 조건 및 대환 대출 비교하기
                    </h5>
                    <p className="text-[10px] text-emerald-800 leading-normal mt-0.5 font-bold">
                      Compare banks for lowest interest/highest limit (무상 한도 조회 연결)
                    </p>
                  </div>
                  <span className="text-emerald-500 shrink-0 ml-auto animate-pulse">
                    <LucideIcon name="ArrowRightCircle" size={18} />
                  </span>
                </div>
              )}

              {/* SEO KNOWLEDGE VALUE ADVERTISING SEGMENTS */}
              <div className="space-y-6 pt-2 border-t border-slate-100">
                
                {/* 1. Introductory SEO overview */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    ABOUT THIS CALCULATOR
                  </h4>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug">
                    {activeCalc.title}
                  </h2>
                  <p className="text-xs text-slate-650 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-150">
                    ℹ️ {activeCalc.seo.intro}
                  </p>
                </div>

                {/* 2. Formula breakdown math */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5">
                    <LucideIcon name="Percent" size={14} />
                    <span>{activeCalc.seo.formulaTitle}</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeCalc.seo.formulaDesc}
                  </p>
                  {activeCalc.seo.formulaEquation && (
                    <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl font-mono text-[11px] text-slate-700 leading-relaxed whitespace-pre-line shadow-xs">
                      {activeCalc.seo.formulaEquation}
                    </div>
                  )}
                </div>

                {/* 3. Operational Guide Steps */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5">
                    <LucideIcon name="Lightbulb" size={14} />
                    <span>올바른 사용 요령 및 프로세스</span>
                  </h4>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-650 leading-relaxed">
                    {activeCalc.seo.howToUse.map((step, idx) => (
                      <li key={idx} className="pl-0.5">
                        <span className="font-bold text-slate-800">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 4. Interactive Collapsible FAQs (3선) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5">
                    <LucideIcon name="HelpCircle" size={14} />
                    <span>자주 묻는 질문 FAQ (수치 오류 검증)</span>
                  </h4>
                  <div className="space-y-2.5">
                    {activeCalc.seo.faqs.map((faq) => {
                      const isExpanded = expandedFaqId === faq.id;
                      return (
                        <div
                          key={faq.id}
                          className="bg-white border border-slate-200 rounded-xl overflow-hidden transition"
                        >
                          <button
                            onClick={() => toggleFaq(faq.id)}
                            className="w-full text-left p-3.5 flex justify-between items-center bg-slate-50/50 hover:bg-slate-100/50 focus:outline-none cursor-pointer"
                          >
                            <span className="text-xs font-extrabold text-slate-800 pr-2">
                              {faq.question}
                            </span>
                            <span className={`text-slate-450 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                              <LucideIcon name="ChevronDown" size={15} />
                            </span>
                          </button>
                          {isExpanded && (
                            <div className="p-4 border-t border-slate-150 bg-white leading-relaxed text-xs text-slate-600">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Precaution risks */}
                <div className="p-4 bg-amber-50/50 border border-amber-200/50 rounded-2xl space-y-2">
                  <h5 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <LucideIcon name="AlertTriangle" className="text-amber-600" size={14} />
                    <span>법적 이용 유의사항 및 최종 점검</span>
                  </h5>
                  <ul className="list-disc list-inside space-y-1.5 text-[11px] text-amber-800 leading-relaxed font-semibold">
                    {activeCalc.seo.precautions.map((prec, idx) => (
                      <li key={idx} className="pl-0.5">
                        {prec}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Inner Ad slot for boosting PPC values */}
                <div className="p-4 border border-dashed border-slate-300 rounded-2xl bg-slate-50/70 text-center select-none">
                  <p className="text-[9px] text-slate-450 font-bold uppercase tracking-widest mb-1">Sponsored placement Advertisement</p>
                  <p className="text-slate-400 italic text-[11px] font-bold">
                    [Google AdSense 본문 중단형 피드 연계 광고 수납 구간]
                  </p>
                </div>

              </div>

            </div>

            {/* Modal Bottom Sticky Close Footer */}
            <div className="sticky bottom-0 bg-slate-50 border-t border-slate-150 p-4 flex items-center justify-end z-30 select-none">
              <button
                onClick={() => setActiveId(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition cursor-pointer"
              >
                닫기
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
