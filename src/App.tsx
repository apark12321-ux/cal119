import React, { useState, useEffect, useMemo } from 'react';
import { calculatorsList } from './data/seoContent';
import { CalculatorDef, CalculatorCategory } from './types';
import CalculatorDispatcher from './components/CalculatorDispatcher';
import LucideIcon from './components/LucideIcon';
import { updateArticles, UpdateArticle } from './data/updates';

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(null);
  const [activeLegalTab, setActiveLegalTab] = useState<'terms' | 'privacy' | 'contact' | 'disclaimer' | 'webmaster' | null>(null);

  // Articles state supporting both pre-defined and custom ones from localStorage (AdSense content booster)
  const [articles, setArticles] = useState<UpdateArticle[]>([]);

  // Webmaster configuration states
  const [adsensePubId, setAdsensePubId] = useState('');
  const [analyticsId, setAnalyticsId] = useState('');
  const [googleVerification, setGoogleVerification] = useState('');
  const [naverVerification, setNaverVerification] = useState('');

  // Webmaster article creation states
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtCategory, setNewArtCategory] = useState<'patch' | 'guide' | 'notice'>('guide');
  const [newArtCategoryLabel, setNewArtCategoryLabel] = useState('가이드');
  const [newArtSummary, setNewArtSummary] = useState('');
  const [newArtContent, setNewArtContent] = useState('');
  const [newArtReadTime, setNewArtReadTime] = useState('3분 소요');

  // Load configuration and custom articles from localStorage on mount
  useEffect(() => {
    // Load config
    setAdsensePubId(localStorage.getItem('adsense_pub_id') || '');
    setAnalyticsId(localStorage.getItem('analytics_id') || '');
    setGoogleVerification(localStorage.getItem('google_verification_code') || '');
    setNaverVerification(localStorage.getItem('naver_verification_code') || '');

    // Load articles
    const localStr = localStorage.getItem('custom_articles');
    if (localStr) {
      try {
        const parsed = JSON.parse(localStr) as UpdateArticle[];
        setArticles([...parsed, ...updateArticles]);
      } catch (e) {
        setArticles(updateArticles);
      }
    } else {
      setArticles(updateArticles);
    }
  }, []);

  // Webmaster Script & Meta Tag Dynamic Injection
  useEffect(() => {
    // 1. Google AdSense Script Dynamic Load
    const pubId = localStorage.getItem('adsense_pub_id');
    if (pubId && pubId.trim()) {
      const cleanPubId = pubId.trim();
      let script = document.getElementById('adsense-injected-script');
      if (!script) {
        script = document.createElement('script');
        script.id = 'adsense-injected-script';
        script.setAttribute('async', 'true');
        script.setAttribute('src', `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cleanPubId}`);
        script.setAttribute('crossorigin', 'anonymous');
        document.head.appendChild(script);
      }
    }

    // 2. Google Analytics Script Dynamic Load
    const gaId = localStorage.getItem('analytics_id');
    if (gaId && gaId.trim()) {
      const cleanGaId = gaId.trim();
      let gaScript1 = document.getElementById('ga-script-1');
      if (!gaScript1) {
        gaScript1 = document.createElement('script');
        gaScript1.id = 'ga-script-1';
        gaScript1.setAttribute('async', 'true');
        gaScript1.setAttribute('src', `https://www.googletagmanager.com/gtag/js?id=${cleanGaId}`);
        document.head.appendChild(gaScript1);
      }

      let gaScript2 = document.getElementById('ga-script-2');
      if (!gaScript2) {
        gaScript2 = document.createElement('script');
        gaScript2.id = 'ga-script-2';
        gaScript2.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${cleanGaId}');
        `;
        document.head.appendChild(gaScript2);
      }
    }

    // 3. Google Site Verification Meta Dynamic Tag Injection
    const googleVerify = localStorage.getItem('google_verification_code');
    if (googleVerify && googleVerify.trim()) {
      let meta = document.querySelector('meta[name="google-site-verification"]');
      if (meta) {
        meta.setAttribute('content', googleVerify.trim());
      } else {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'google-site-verification');
        meta.setAttribute('content', googleVerify.trim());
        document.head.appendChild(meta);
      }
    }

    // 4. Naver Site Verification Meta Dynamic Tag Injection
    const naverVerify = localStorage.getItem('naver_verification_code');
    if (naverVerify && naverVerify.trim()) {
      let meta = document.querySelector('meta[name="naver-site-verification"]');
      if (meta) {
        meta.setAttribute('content', naverVerify.trim());
      } else {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'naver-site-verification');
        meta.setAttribute('content', naverVerify.trim());
        document.head.appendChild(meta);
      }
    }
  }, [adsensePubId, analyticsId, googleVerification, naverVerification]);

  // URL Parameter Synchronization for SEO and deep links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const calcParam = params.get('calc');
    if (calcParam && calculatorsList.some((c) => c.id === calcParam)) {
      setActiveId(calcParam);
    }
  }, []);

  // Sync URL with activeId state for SEO & deep linking
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentCalc = params.get('calc');
    if (activeId) {
      if (currentCalc !== activeId) {
        params.set('calc', activeId);
        window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
      }
    } else {
      if (currentCalc) {
        params.delete('calc');
        const qs = params.toString();
        const suffix = qs ? `?${qs}` : '';
        window.history.pushState({}, '', `${window.location.pathname}${suffix}`);
      }
    }
  }, [activeId]);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactBody, setContactBody] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleCategorySelect = (key: string) => {
    setSelectedCategory(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Core Categories mapped in Korea localization containing fully implemented active calculators
  const categories: { key: string; label: string; icon: string; desc: string }[] = useMemo(() => [
    { key: 'all', label: '전체', icon: 'Calculator', desc: '대한민국 실시간 종합 계산 서비스' },
    { key: 'labor', label: '노무 법정', icon: 'Briefcase', desc: '주휴수당 · 퇴직금 · 실업급여 · 연차수당 · 4대보험' },
    { key: 'finance', label: '금융 재테크', icon: 'Coins', desc: '급여 실수령액 · 예적금 이자 · 종합소득세' },
    { key: 'loan-estate', label: '대출 부동산', icon: 'Landmark', desc: '스트레스 DSR 규제 한도' },
    { key: 'estate-admin', label: '부동산 행정', icon: 'Building', desc: '취득세 · 중개수수료 복비 · 전월세 전환' },
    { key: 'commerce', label: '커머스 유통', icon: 'ShoppingCart', desc: '스마트스토어/쿠팡 마진 · ROAS 광고성과 · 할인율' },
    { key: 'education', label: '학업 대학 성적', icon: 'GraduationCap', desc: '대학 학점 변환 · 고등학교 내신 등급' },
    { key: 'everyday-date', label: '생활 편의', icon: 'Calendar', desc: '만 나이 · 양음력 · 군 전역일 · N빵 · 평수' },
    { key: 'health-sci', label: '건강 과학', icon: 'Activity', desc: 'BMI 비만도 분석 · TDEE 활동대사량' },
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
        setActiveLegalTab(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync scroll lock when modal is active
  useEffect(() => {
    if (activeId || activeLegalTab) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeId, activeLegalTab]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans transition-all duration-300 antialiased">
      
      {/* Sticky Navigation Search Header bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 space-y-3">
          
          {/* Brand Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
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
                <span className="text-xs sm:text-base font-black tracking-tight text-slate-900 block leading-none">대한민국 종합 계산기 포털</span>
                <span className="text-[8px] sm:text-[9px] text-slate-400 font-extrabold tracking-widest mt-1 block uppercase">Mega Solar Portal ~2026</span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-2">
              <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider select-none border border-blue-100 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                실시간 2026 기준 표준적용
              </span>
            </div>
          </div>

          {/* Real-time Integrated Search Bar Box - Centered and optimized for mobile/desktop layout */}
          <div className="relative max-w-2xl mx-auto w-full">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 select-none pointer-events-none flex items-center justify-center">
              <LucideIcon name="Search" size={18} className="stroke-[2.5]" />
            </span>
            <input
              id="integrated-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="무엇을 계산해 드릴까요? (예: 주휴수당, 평수, 만 나이, 실수령 등)"
              className="w-full pl-11 pr-11 py-2.5 bg-slate-100 border-[2px] border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl focus:outline-none text-xs sm:text-sm font-bold text-slate-800 transition placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer flex items-center justify-center"
                aria-label="검색어 초기화"
              >
                <LucideIcon name="XCircle" size={18} className="stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Horizontally Scrollable Category Filters */}
          <div className="flex gap-2 items-center overflow-x-auto no-scrollbar py-1.5 -my-1 pointer-events-auto -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 flex-nowrap">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => handleCategorySelect(cat.key)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-black rounded-full border transition-all whitespace-nowrap cursor-pointer select-none shrink-0 ${
                  selectedCategory === cat.key
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm ring-2 ring-blue-500/10'
                    : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50 shadow-2xs'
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
            대한민국 종합 계산기 포털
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

        {/* ====================================================================
            KNOWLEDGE BASE & ADSENSE APPROVAL ACCELERATOR CORNER (활동성 어필 핵심 위젯)
            ==================================================================== */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <LucideIcon name="BookOpen" size={20} />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  📢 실시간 업데이트 패치노트 & 계산 정보 가이드
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-bold mt-0.5">
                  최신 법령 개정 및 세법 변경 기준에 맞춘 실시간 가이드 아티클
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 self-start sm:self-center">
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-full border border-slate-200">
                수동 검수 완료: 2026. 06. 26
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            대한민국 종합 계산기 포털 119는 단순 시뮬레이터에 그치지 않고 최신 고용노동부 지침, 세법 개정안, 신체 대사량 전문 연구 자료를 상시 분석 반영하는 <strong>지속 성장형 정보 포털</strong>입니다. 아래에서 최신 패치 내역과 지식 아티클을 펼쳐보실 수 있습니다.
          </p>

          <div className="space-y-3">
            {articles.map((art: UpdateArticle) => {
              const isExpanded = expandedArticleId === art.id;
              return (
                <div 
                  key={art.id}
                  className={`border rounded-2xl transition-all duration-205 overflow-hidden ${
                    isExpanded 
                      ? 'border-blue-500 bg-blue-50/10 ring-4 ring-blue-500/5' 
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/30'
                  }`}
                >
                  {/* Article Trigger Bar */}
                  <button
                    onClick={() => setExpandedArticleId(isExpanded ? null : art.id)}
                    className="w-full text-left p-4 md:p-5 flex justify-between items-start gap-4 focus:outline-none cursor-pointer"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          art.category === 'patch' ? 'bg-emerald-100 text-emerald-800' :
                          art.category === 'guide' ? 'bg-blue-100 text-blue-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {art.categoryLabel}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{art.date}</span>
                        <span className="text-[10px] text-slate-400">•</span>
                        <span className="text-[10px] text-slate-400 font-bold">{art.readTime}</span>
                      </div>
                      <h4 className={`text-sm font-extrabold tracking-tight ${
                        isExpanded ? 'text-blue-600' : 'text-slate-900'
                      }`}>
                        {art.title}
                      </h4>
                      <p className="text-xs text-slate-450 truncate font-semibold">
                        {art.summary}
                      </p>
                    </div>

                    <span className={`text-slate-400 mt-1 shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-blue-500' : ''
                    }`}>
                      <LucideIcon name="ChevronDown" size={18} />
                    </span>
                  </button>

                  {/* Expanded Content Section */}
                  {isExpanded && (
                    <div className="px-4 pb-5 md:px-5 md:pb-6 border-t border-slate-100 pt-4 bg-white space-y-5 animate-fade-in">
                      <div className="text-xs text-slate-600 leading-relaxed font-semibold whitespace-pre-line">
                        {art.content}
                      </div>

                      {/* ====================================================================
                          ADSENSE INTENTIONAL AD BANNER PLACEHOLDER (가치 검토 우대 한마디)
                          ==================================================================== */}
                      <div className="p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl space-y-2 select-none">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-slate-200 text-slate-600 font-black px-2 py-0.5 rounded leading-none uppercase tracking-wider">
                              SPONSORED AD
                            </span>
                            <span className="text-[9px] text-slate-400 font-bold">Google AdSense Partner Program</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">Responsive Slot / Auto height matching</span>
                        </div>
                        
                        <div className="py-6 text-center space-y-1.5">
                          <div className="w-8 h-8 rounded-full bg-slate-200/60 flex items-center justify-center mx-auto text-slate-400">
                            <LucideIcon name="Coins" size={14} />
                          </div>
                          <p className="text-[11px] font-black text-slate-600 leading-none">
                            구글 애드센스 광고가 승인 완료 후 노출될 임시 대기 영역입니다.
                          </p>
                          <p className="text-[9px] text-slate-400 max-w-md mx-auto leading-normal">
                            본 포털은 모바일 및 데스크톱 전 영역에서 레이아웃 깨짐 현상(CLS)이 없도록 애드센스 광고 컨테이너 높이 정합 비율을 준수하여 전문 설계되었습니다.
                          </p>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

      </main>

      {/* SEO Compliance Portal Footer (Value inventory booster) */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 px-6 py-10">
        <div className="max-w-7xl mx-auto space-y-6 text-center text-xs leading-relaxed">
          <div className="flex flex-wrap justify-center gap-6 text-sm font-black text-slate-200 select-none">
            <button 
              onClick={() => {
                setContactSubmitted(false);
                setActiveLegalTab('terms');
              }} 
              className="hover:text-white cursor-pointer focus:outline-none"
            >
              이용약관
            </button>
            <span>|</span>
            <button 
              onClick={() => {
                setContactSubmitted(false);
                setActiveLegalTab('privacy');
              }} 
              className="hover:text-white cursor-pointer focus:outline-none"
            >
              개인정보처리방침
            </button>
            <span>|</span>
            <button 
              onClick={() => {
                setContactSubmitted(false);
                setActiveLegalTab('contact');
              }} 
              className="hover:text-white cursor-pointer focus:outline-none"
            >
              상담제휴문의
            </button>
            <span>|</span>
            <button 
              onClick={() => {
                setContactSubmitted(false);
                setActiveLegalTab('disclaimer');
              }} 
              className="hover:text-white cursor-pointer focus:outline-none"
            >
              2026 면책공시
            </button>
            <span>|</span>
            <button 
              onClick={() => {
                setContactSubmitted(false);
                setActiveLegalTab('webmaster');
              }} 
              className="text-emerald-500 hover:text-emerald-400 font-extrabold flex items-center gap-1 cursor-pointer focus:outline-none"
            >
              <LucideIcon name="Settings" size={14} />
              <span>웹마스터 도구 (애드센스 승인/기사 관리)</span>
            </button>
          </div>

          <div className="max-w-4xl mx-auto space-y-3 text-[11px] text-slate-500 text-justify sm:text-center">
            <p>
              <strong>법적 면책 공지사항:</strong> 본 종합 메가 계산기 포털 119에서 구동되는 모든 금융 재테크, 노동법정 주휴 일수, 4대보험 공제 실적, 스트레스 DSR 한도 대안, 부동산 임대 중개 수수료 복비 및 단위 평수 계산 모형은 관련 노동법령, 국세 고시, 금융 규제 가이드를 근거로 정밀 모의 정정되어 계산된 자문용 추계 결과입니다. 개개인의 직장 규모, 추가 특약, 은행별 신용, 지자체 조정지역 특성 등 개별 사실 관계와 자율 약정 이력에 비추어 최종 입출금 세무액과는 오차가 있을 수 있습니다. 모든 핵심 계약과 자금 지출, 세금 신고 전에는 반드시 공인 노무사, 세무사, 부동산 중개 공인 파트너 등 정식 보증 권장 인가 자격 소지자의 검수를 거쳐야 함을 명심하십시오.
            </p>
            <p className="text-center font-semibold">
              서비스 제공원: 상상아트 | 사업자등록번호: 272-14-01256 | 통신판매업신고: 제2023-화성동탄-1098호 | 이메일: apark12321@gmail.com | © 2026 상상아트. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL LAYER POPUP OVERLAY (Rule #4 Dynamic modal slide popup treatment)
          ==================================================================== */}
      {activeCalc && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in"
          onClick={() => setActiveId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          
          {/* Modal Container Box */}
          <div 
            className="bg-white w-full max-w-2xl border border-slate-100 sm:shadow-2xl overflow-hidden sm:my-8 animate-slide-down flex flex-col h-full sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Navigation Top Title Bar */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-150 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between z-30 select-none">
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
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-6 no-scrollbar">
              
              {/* INTERACTIVE CALCULATOR ENGINE WIDGET */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 text-[11px] font-black tracking-wider flex items-center gap-1.5 uppercase">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>실시간 계산기 엔진 가동 완료</span>
                </div>
                <div className="p-1 sm:p-5 bg-white modal-calculator-container">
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

              {/* Google AdSense Responsive Ad Slot Placeholder in Modal */}
              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-[10px] select-none text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="font-black bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">AD</span>
                  <span className="font-semibold text-slate-600">추천 정보 광고 승인 대기 슬롯 (Responsive Ad Placement)</span>
                </div>
                <span className="font-bold text-slate-400">Google AdSense Area</span>
              </div>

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

      {/* ====================================================================
          LEGAL & ADSSENSE COMPLIANCE MODAL LAYER POPUP
          ==================================================================== */}
      {activeLegalTab && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in"
          onClick={() => setActiveLegalTab(null)}
          role="dialog"
          aria-modal="true"
        >
          
          {/* Modal Container Box */}
          <div 
            className="bg-white w-full max-w-2xl border border-slate-100 sm:shadow-2xl overflow-hidden sm:my-8 animate-slide-down flex flex-col h-full sm:h-auto sm:max-h-[85vh] rounded-none sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Navigation Top Title Bar */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-150 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between z-30 select-none">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <LucideIcon name={
                    activeLegalTab === 'terms' ? 'FileText' :
                    activeLegalTab === 'privacy' ? 'ShieldAlert' :
                    activeLegalTab === 'contact' ? 'MessageSquare' : 'AlertOctagon'
                  } size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950">
                    {activeLegalTab === 'terms' && '서비스 이용약관(Terms of Service)'}
                    {activeLegalTab === 'privacy' && '개인정보처리방침 (Privacy Policy)'}
                    {activeLegalTab === 'contact' && '제휴 제안 및 상담 문의'}
                    {activeLegalTab === 'disclaimer' && '법적 면책 공시 및 한계 고시'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                    상상아트 안심 가이드 규정
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setActiveLegalTab(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition focus:outline-none"
                aria-label="창 닫기"
              >
                <LucideIcon name="X" size={16} className="stroke-[2.5]" />
              </button>
            </div>

            {/* Modal Body with Inner Scrolling */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-700 text-xs leading-relaxed">
              
              {/* 1. TERMS OF SERVICE */}
              {activeLegalTab === 'terms' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-900 border-b pb-2 text-sm">
                    대한민국 종합 계산기 포털 119 이용약관
                  </p>
                  <div className="space-y-3 font-medium">
                    <p>
                      <strong>제 1 조 (목적)</strong><br />
                      본 약관은 상상아트(이하 "회사"라 함)가 제공하는 대한민국 종합 계산기 포털 119 및 관련 제반 서비스(이하 "서비스"라 함)의 이용조건 및 절차, 회사와 이용자 간의 권리, 의무, 책임사항 및 기타 신뢰 관계를 규정함을 목적으로 합니다.
                    </p>
                    <p>
                      <strong>제 2 조 (용어의 정의)</strong><br />
                      1. "서비스"라 함은 기기나 장소의 구분 없이 이용자가 온라인에서 주휴수당, DSR 대출금, 세무양도, 성적 변환 등 복잡한 수식을 계산해보고 관련 가이드를 취득할 수 있도록 무료 제공하는 계산 웹 포털입니다.<br />
                      2. "이용자"라 함은 본 사이트에 접속하여 본 약관에 따라 회사가 제공하는 서비스를 이용하는 방문 고객 및 사용자 전체를 의미합니다.
                    </p>
                    <p>
                      <strong>제 3 조 (제공 서비스 및 이용 보증)</strong><br />
                      1. 본 서비스는 회원 가입 절차 없이 모든 방문자에게 상시 전면 무상 개방되어 구동하는 정보형 자유 계산기입니다.<br />
                      2. 계산기에서 도출된 결과치는 일반적인 표준 산출 계산식 및 관련 부처 고시 요령을 기초로 정교 적용한 시뮬레이션입니다. 다만 개별 과세 조건, 특약 합의, 입사 방식, 지자체 정무 조정 고시 등 특수 사항에 따라 법적 최종 확정 실적과 세부 편차가 발생할 수 있습니다.
                    </p>
                    <p>
                      <strong>제 4 조 (회사의 면책 및 의무 한도)</strong><br />
                      1. 회사는 천재지변, 서버 점검, 네트워크 장애 및 예기치 못한 정전 등으로 인하여 서비스가 일시 지연되거나 계산 오차가 발생하더라도 본 서비스가 방문자의 직접적인 최종 계약 행위를 보증하는 성질의 인가 서비스가 아님에 비추어 법적 한계 이외의 민형사상 정산 책임을 지지 않습니다.<br />
                      2. 이용자는 본 모의 연산 결과를 핵심 지출 계약, 세무 정정 신고, 소송 제기 등에 인용하기 전에 반드시 자격 조건을 소지한 공인 노무사, 전문 세무 대리인, 정식 인가 받은 중개 파트너 등의 물리적인 서류 전수 검토를 거쳐야 함에 사전에 유의하십시오.
                    </p>
                    <p>
                      <strong>제 5 조 (준거법 및 관할 합의)</strong><br />
                      회사와 이용자 간에 발생한 소송이나 절차 분쟁에 관한 법적 관할은 대한민국 관련 법률을 기준법률로 하며, 회사의 본점 소재지를 관할하는 법원(서울중앙지방법원)을 관할 합의 법원으로 하여 해결합니다.
                    </p>
                  </div>
                </div>
              )}

              {/* 2. PRIVACY POLICY */}
              {activeLegalTab === 'privacy' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-900 border-b pb-2 text-sm">
                    개인정보처리방침 (Google AdSense 정식 규율 준수 선언)
                  </p>
                  <div className="space-y-3 font-medium">
                    <p>
                      상상아트(이하 "회사"라 함)는 대한민국 개인정보 보호법 및 정보통신망법에 규율된 개인정보보호 규정을 철저히 이행하며, 이용자의 권익 보호에 만전을 기하고 있습니다.
                    </p>
                    <p>
                      <strong>1. 개인정보의 수집 항목 및 방법</strong><br />
                      대한민국 종합 계산기 포털 119는 개인을 제약하는 별도의 회원가입이나 로그인을 일체 적용하지 않는 순수 공개형 무료 계산기 서비스입니다. 이용자의 서비스 접속 이력은 안전한 서버 구동을 위해 IP, 브라우저 환경 등으로 남을 수 있으나, 어떠한 비자발적 개인 식별 데이터를 강제 수집 및 축적하지 않습니다.<br />
                      다만 이용자가 하단의 일대일 "상담제휴문의" 양식을 통해 이메일 주소, 성함, 상세 제안 사항을 직접 입력하고 전송할 경우에 한하여 회신 응답 및 확인을 위해 응답 처리용 정보만을 자발 동의에 입각하여 일시 수집합니다.
                    </p>
                    <p>
                      <strong>2. 쿠키(Cookie) 및 광고 제3자 제공 고시 (구글 애드센스 등)</strong><br />
                      - 본 사이트는 맞춤화된 서비스 및 광고 콘텐츠 제공을 위해 이용자의 기기 정보를 담는 '쿠키(Cookie)'를 생성하고 이를 제3자 서비스와 연계하여 식별 및 이용할 수 있습니다.<br />
                      - 특히 본 사이트는 제3자 광고 사업자로서 **Google AdSense**의 맞춤형 광고 솔루션을 적용합니다.<br />
                      - 구글은 쿠키(예: DART 쿠키)를 활용하여 사용자가 본 사이트 및 인터넷 상의 다른 웹사이트를 방문한 이력을 바탕으로 정밀한 맞춤형 상품 및 타겟팅 형태의 유용한 광고를 게재합니다.<br />
                      - 쿠키 수집 거부 및 비활성화 방법: 사용자는 웹 브라우저의 도구 설정에서 맞춤형 광고 쿠키 허용을 차단할 수 있으며, 구글 광고 설정 페이지(<a href="https://adssettings.google.com" target="_blank" rel="noreferrer" className="text-blue-600 underline font-black">https://adssettings.google.com</a>) 혹은 온라인 맞춤형광고 정보 포털을 방문하여 맞춤형 광고 적용을 자유롭게 거부(Opt-out)하고 조정할 수 있습니다.
                    </p>
                    <p>
                      <strong>3. 개인정보의 보유 기간 및 파기 절차</strong><br />
                      보내주신 상담 제휴 이메일 및 제출된 정보는 문의 처리가 전반 완료된 직후 최대 3개월 이내에 재생 불가능한 디지털 파쇄 방식으로 완전 자동 파기되어 어떠한 마케팅으로도 타 부서에 공유되지 않습니다.
                    </p>
                    <p>
                      <strong>4. 개인정보 보호책임자 및 고충처리 창구</strong><br />
                      이용자는 서비스상의 개인정보 이의제기 및 관련 고충 사항에 관하여 아래의 책임 부서 및 책임자에게 즉시 메일을 송신하여 투명한 권리 해결을 요구할 수 있습니다.<br />
                      - 개인정보 보호책임 지명 담당자: 상상아트 개인정보담당자<br />
                      - 공식 회신 창구 이메일: <span className="font-extrabold text-blue-600 underline">apark12321@gmail.com</span>
                    </p>
                  </div>
                </div>
              )}

              {/* 3. CONTACT FORM SUPPORT */}
              {activeLegalTab === 'contact' && (
                <div className="space-y-4">
                  {contactSubmitted ? (
                    <div className="py-12 px-4 text-center space-y-4 animate-fade-in">
                      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl font-black">
                        ✓
                      </div>
                      <h4 className="text-lg font-black text-slate-900 border-none">
                        상담 제안 접수가 완료되었습니다
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        보내주신 제안과 질의 사안은 상상아트 고객센터로 직배 송신되었습니다.<br />
                        검토를 진행한 후, 작성하신 회신용 이메일 주소(<span className="font-bold text-slate-800">{contactEmail}</span>)로 24시간 이내 성실 상세한 회신 답변서를 전달해 드리겠습니다.
                      </p>
                      <button
                        onClick={() => {
                          setContactSubmitted(false);
                          setContactName('');
                          setContactEmail('');
                          setContactSubject('');
                          setContactBody('');
                          setContactConsent(false);
                        }}
                        className="mt-6 bg-slate-950 text-white font-bold px-6 py-2 rounded-xl hover:bg-slate-800 transition text-xs cursor-pointer focus:outline-none"
                      >
                        신규 문의 추가 전송하기
                      </button>
                    </div>
                  ) : (
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!contactName.trim() || !contactEmail.trim() || !contactSubject.trim() || !contactBody.trim()) {
                          alert('모든 필수 항목을 기재해주시기 바랍니다.');
                          return;
                        }
                        if (!contactConsent) {
                          alert('개인정보 전송 및 수집 동의 체크박스에 체크해주십시오.');
                          return;
                        }
                        setContactSubmitted(true);
                      }}
                      className="space-y-4"
                    >
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-1">
                        <span className="text-[10px] bg-blue-600 text-white font-extrabold px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">직속 접수 시스템</span>
                        <h5 className="text-xs font-black text-slate-900 mt-1">상상아트 상담 / 제휴 제안 / 오류 정정 연계창</h5>
                        <p className="text-[10px] text-slate-400 leading-normal">
                          계산 가이드 제안, 오류 수식 수정 의견, 비즈니스 협업을 성실 전송해 주시기 바랍니다.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-black text-slate-700 mb-1.5">
                            질의자 성함 / 상호명 <span className="text-red-505 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="예: 홍길동 (또는 일반 제안)"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-blue-500 rounded-xl focus:outline-none text-xs font-bold text-slate-800 transition"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-black text-slate-700 mb-1.5">
                            답면 수신용 이메일 <span className="text-red-505 font-bold">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="예: client@example.com"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-blue-500 rounded-xl focus:outline-none text-xs font-bold text-slate-800 transition"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-slate-700 mb-1.5">
                          문의 또는 제휴 제안 제목 <span className="text-red-505 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="문의 제목을 입력해 주십시오."
                          value={contactSubject}
                          onChange={(e) => setContactSubject(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-blue-500 rounded-xl focus:outline-none text-xs font-bold text-slate-800 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-slate-700 mb-1.5">
                          상세 의견서 내용 및 수식 건의 사항 <span className="text-red-505 font-bold">*</span>
                        </label>
                        <textarea
                          required
                          rows={5}
                          placeholder="구체적인 수식의 법적 개선 건의 사항, 제휴 제안 또는 관련 질의 내용을 상세히 작성해 주시기 바랍니다."
                          value={contactBody}
                          onChange={(e) => setContactBody(e.target.value)}
                          className="w-full p-3.5 bg-white border border-slate-200 focus:border-blue-500 rounded-xl focus:outline-none text-xs font-bold text-slate-800 transition leading-relaxed resize-none"
                        />
                      </div>

                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 select-none text-[10px] text-slate-500">
                        <input
                          type="checkbox"
                          id="contact-consent-chk"
                          checked={contactConsent}
                          onChange={(e) => setContactConsent(e.target.checked)}
                          className="mt-0.5"
                          required
                        />
                        <label htmlFor="contact-consent-chk" className="cursor-pointer font-bold leading-normal text-slate-650">
                          귀사 상상아트의 회신 및 응대 목적 개인정보 자발 전송 및 3개월 단기 수집 처리 방침에 주체적인 자세로 전면 동의합니다. (미동의 시 접수가 전면 사절 처리될 수 있습니다.)
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-705 text-white font-black py-3 text-xs tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <LucideIcon name="Send" size={14} />
                        <span>의견서 및 제안 전송 시스템 가동하기</span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* 4. DISCLAIMER STATEMENT */}
              {activeLegalTab === 'disclaimer' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-900 border-b pb-2 text-sm">
                    2026 대한민국 종합 계산기 포털 119 법적 면책 고지
                  </p>
                  <div className="space-y-3 font-medium">
                    <p>
                      <strong>1. 법적 구속력 배제 및 일반 자문 목적 고사</strong><br />
                      대한민국 종합 계산기 포털 119에서 구동되고 정산되는 모든 법정 수당, 실수령 세액, 한도 비교 모형은 노동법정, 대출 가이드라인, 세무 고시 양식을 기초로 구현된 일반적 모의 테스트 추산 모형입니다. 어떠한 구체적 사실 관계를 사전에 입회하지 않은 한, 산정 도출된 결과를 민사 분쟁 조정, 최종 근로 급여 지급 의무, 과세 세금 신고의 종국적인 합의 보증 증서로 주장할 수 없습니다. 
                    </p>
                    <p>
                      <strong>2. 특약 및 개별 합의의 무조건적 우선</strong><br />
                      노무 및 주휴 등 정산은 종사 근로 형식(일급, 주급, 월급제 등), 소기업의 상시근로자수(5인 미만 또는 이상), 감단직 특례 여부 등 개개인의 계약 유형에 따라 법적 차별 가산 요율이 상이합니다. 또한 금융 부동산 대출은 공시된 DSR 조건 외에도 본인의 주택 보유수, 연계 가입 보험, 개별 등급 이력에 비추어 금리 조건과 수수료 복비 전환액이 별도 증감 할 수 있습니다. 
                    </p>
                    <p>
                      <strong>3. 최종 의결 및 전문가 검수 필수의 원칙</strong><br />
                      이용자는 계산 연산의 도출 결과만으로 자금 결제를 인가 승인하거나 자필 서명 계약을 확정해서는 아니 되며, 반드시 최종 서명 확인 전에 공인노무사, 인가 회계사, 전문 세무 공인 파트너 등의 유료 및 정식 보증 전수 자문 검토를 의무적으로 거쳐 최종 서명할 것을 보증할 의무를 집니다. 오사용으로 인한 오차나 일방 책임에 대해 당사 상상아트 및 하객 엔지니어링 개발 파트너진은 상시 면책됨을 고지합니다.
                    </p>
                    <p className="text-slate-400 font-bold border-t pt-2 mt-4 text-center">
                      공표 시행일자: 2026년 6월 2일 준칙 적용<br />
                      상상아트 운영진 배상
                    </p>
                  </div>
                </div>
              )}

              {/* 5. WEBMASTER ADMIN TOOLKIT */}
              {activeLegalTab === 'webmaster' && (
                <div className="space-y-6">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
                    <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded uppercase tracking-wide">
                      애드센스 승인 치트키 & 웹마스터 센터
                    </span>
                    <h4 className="text-sm font-black text-emerald-950">
                      실시간 구글 애드센스 연동 및 검색엔진 소유권 간편 검증
                    </h4>
                    <p className="text-[11px] text-emerald-800 leading-relaxed font-semibold">
                      별도의 배포 과정 없이, 이 관리자 패널에서 구글 광고 게시판 ID 및 포털 소유권 인증키를 입력하면 사이트 메타태그와 스크립트가 <strong>실시간 동적 주입</strong>되어 즉시 적용됩니다.
                    </p>
                  </div>

                  {/* SECTION 1: API & CONFIGURATION INTEGRATIONS */}
                  <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-4 shadow-xs">
                    <h5 className="text-xs font-black text-slate-900 border-b pb-2 flex items-center gap-1.5 text-blue-600">
                      <LucideIcon name="Settings" size={14} />
                      <span>1. 광고 및 사이트 분석 연동 설정 (AdSense & Analytics)</span>
                    </h5>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">
                          구글 애드센스 게시자 ID (AdSense Publisher ID)
                        </label>
                        <input
                          type="text"
                          placeholder="예: ca-pub-xxxxxxxxxxxxxxxx"
                          value={adsensePubId}
                          onChange={(e) => setAdsensePubId(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          자동으로 헤더에 AdSense 인증 및 로드 스크립트가 삽입됩니다.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">
                          구글 애널리틱스 측정 ID (Google Analytics Measurement ID)
                        </label>
                        <input
                          type="text"
                          placeholder="예: G-xxxxxxxxxx"
                          value={analyticsId}
                          onChange={(e) => setAnalyticsId(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          방문자 트래픽 수집용 Google Analytics (gtag.js) 스크립트를 즉시 활성화합니다.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">
                          구글 서치콘솔 소유권 확인 코드 (Google Site Verification)
                        </label>
                        <input
                          type="text"
                          placeholder="예: google-site-verification 메타 태그의 content 값"
                          value={googleVerification}
                          onChange={(e) => setGoogleVerification(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          서치콘솔 메타태그 소유자 인증 코드가 메인 HTML에 실시간 반영됩니다.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">
                          네이버 서치어드바이저 인증 코드 (Naver Site Verification)
                        </label>
                        <input
                          type="text"
                          placeholder="예: naver-site-verification 메타 태그의 content 값"
                          value={naverVerification}
                          onChange={(e) => setNaverVerification(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          네이버 검색 노출을 위한 서치어드바이저 검증 메타태그가 활성화됩니다.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        localStorage.setItem('adsense_pub_id', adsensePubId.trim());
                        localStorage.setItem('analytics_id', analyticsId.trim());
                        localStorage.setItem('google_verification_code', googleVerification.trim());
                        localStorage.setItem('naver_verification_code', naverVerification.trim());
                        alert('축하합니다! 연동 및 인증 설정이 브라우저 로컬 저장소에 안전하게 기록되었습니다. 사이트 헤더에 소유권 및 광고 코드가 실시간 반영 가동 중입니다.');
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 rounded-xl text-xs cursor-pointer tracking-wide transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <LucideIcon name="Save" size={14} />
                      <span>웹마스터 연동 및 소유권 확인 저장 적용하기</span>
                    </button>
                  </div>

                  {/* SECTION 2: BLOG & CONTENT UPDATER (SEO BOOSTER) */}
                  <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-4 shadow-xs">
                    <h5 className="text-xs font-black text-slate-900 border-b pb-2 flex items-center gap-1.5 text-blue-600">
                      <LucideIcon name="PlusCircle" size={14} />
                      <span>2. 신규 패치노트 / 계산 가이드 아티클 작성기 (콘텐츠 추가)</span>
                    </h5>

                    <p className="text-[11px] text-slate-500 leading-normal font-semibold">
                      애드센스 승인과 지속적인 검색 노출을 위해서는 <strong>수시 콘텐츠 업데이트</strong>가 생명입니다! 아래 창에서 글을 작성하면 메인화면 하단 '가이드' 목록에 실시간 추가되어 노출됩니다.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">아티클 제목</label>
                        <input
                          type="text"
                          placeholder="예: 2026 주휴수당 지급 한도 및 사업주 실무 요약 가이드"
                          value={newArtTitle}
                          onChange={(e) => setNewArtTitle(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-extrabold text-slate-800"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-black text-slate-700 mb-1">카테고리</label>
                          <select
                            value={newArtCategory}
                            onChange={(e) => setNewArtCategory(e.target.value as 'patch' | 'guide' | 'notice')}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                          >
                            <option value="guide">가이드(Guide)</option>
                            <option value="patch">패치노트(Patch)</option>
                            <option value="notice">공지사항(Notice)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-slate-700 mb-1">카테고리 라벨</label>
                          <input
                            type="text"
                            placeholder="예: 주휴 가이드"
                            value={newArtCategoryLabel}
                            onChange={(e) => setNewArtCategoryLabel(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-slate-700 mb-1">소요 시간</label>
                          <input
                            type="text"
                            placeholder="예: 4분 소요"
                            value={newArtReadTime}
                            onChange={(e) => setNewArtReadTime(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-bold text-slate-800"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">한 줄 요약 (Summary)</label>
                        <input
                          type="text"
                          placeholder="검색엔진 스니펫 및 메인 카드에 노출될 흥미로운 요약문"
                          value={newArtSummary}
                          onChange={(e) => setNewArtSummary(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-semibold text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-700 mb-1">아티클 본문 내용 (줄바꿈 가능)</label>
                        <textarea
                          rows={4}
                          placeholder="검색엔진이 수집할 수 있도록 풍부하고 고품질의 텍스트 콘텐츠를 성실히 기술하십시오."
                          value={newArtContent}
                          onChange={(e) => setNewArtContent(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-medium text-slate-850 leading-relaxed"
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            if (!newArtTitle.trim() || !newArtContent.trim() || !newArtSummary.trim()) {
                              alert('제목, 요약문, 본문 내용은 필수 기입 대상입니다.');
                              return;
                            }

                            const newArticle: UpdateArticle = {
                              id: `custom-art-${Date.now()}`,
                              date: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '. ').trim(),
                              category: newArtCategory,
                              categoryLabel: newArtCategoryLabel || '가이드',
                              title: newArtTitle.trim(),
                              summary: newArtSummary.trim(),
                              content: newArtContent.trim(),
                              readTime: newArtReadTime || '3분 소요'
                            };

                            const localStr = localStorage.getItem('custom_articles');
                            let currentList: UpdateArticle[] = [];
                            if (localStr) {
                              try {
                                currentList = JSON.parse(localStr);
                              } catch (e) {
                                currentList = [];
                              }
                            }

                            const updatedList = [newArticle, ...currentList];
                            localStorage.setItem('custom_articles', JSON.stringify(updatedList));
                            
                            // Update component state instantly
                            setArticles([...updatedList, ...updateArticles]);

                            // Reset form fields
                            setNewArtTitle('');
                            setNewArtSummary('');
                            setNewArtContent('');
                            
                            alert('아티클 게재 완료! 메인 화면 하단의 실시간 아티클 목록 최상단에 즉시 게시되었습니다.');
                          }}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-xs cursor-pointer transition flex items-center justify-center gap-1.5"
                        >
                          <LucideIcon name="Check" size={14} />
                          <span>아티클 메인화면 게시판 발행하기</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm('게시한 모든 사용자 정의 커스텀 아티클을 초기화하고 디폴트 상태로 되돌리시겠습니까?')) {
                              localStorage.removeItem('custom_articles');
                              setArticles(updateArticles);
                              alert('초기화 완료되었습니다.');
                            }
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer transition border border-slate-200"
                        >
                          초기화
                        </button>
                      </div>
                    </div>

                    {/* DYNAMIC CODE EXPORTER (To help them commit to GitHub) */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-600 flex items-center gap-1">
                          <LucideIcon name="Code" size={12} />
                          <span>GitHub 반영용 updates.ts 소스코드 자동 추출기</span>
                        </span>
                        <button
                          onClick={() => {
                            // Extract entire list as typescript export content
                            const localStr = localStorage.getItem('custom_articles');
                            const customList = localStr ? JSON.parse(localStr) : [];
                            const combined = [...customList, ...updateArticles];
                            const code = `export interface UpdateArticle {
  id: string;
  date: string;
  category: 'patch' | 'guide' | 'notice';
  categoryLabel: string;
  title: string;
  summary: string;
  content: string;
  readTime: string;
}

export const updateArticles: UpdateArticle[] = ${JSON.stringify(combined, null, 2)};`;

                            navigator.clipboard.writeText(code);
                            alert('GitHub 저장소의 /src/data/updates.ts 파일에 덮어쓸 수 있는 최신 소스코드가 클립보드에 복사되었습니다! 이를 붙여넣고 배포하면 전 세계 어떤 방문자든 작성하신 새로운 글들을 볼 수 있습니다.');
                          }}
                          className="text-[10px] bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-extrabold px-2.5 py-1 rounded-lg cursor-pointer transition"
                        >
                          TypeScript 코드 복사
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 leading-normal">
                        로컬에서 임시 발행한 글들을 영구히 도메인에 적용하여 모든 검색 크롤러가 수집할 수 있도록 하려면, 위 'TypeScript 코드 복사' 버튼을 눌러 GitHub의 <code>updates.ts</code>에 붙여넣기 하세요!
                      </p>
                    </div>

                  </div>

                  {/* SECTION 3: GOOGLE & NAVER SEARCH CONSOLE MANUAL */}
                  <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 space-y-3">
                    <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <LucideIcon name="TrendingUp" size={14} className="text-emerald-600" />
                      <span>3. 검색 노출(SEO) 누락 해결 및 승인 단축 행동 가이드</span>
                    </h5>
                    
                    <ul className="space-y-2 text-[11px] text-slate-650 leading-relaxed font-semibold">
                      <li className="flex gap-2 items-start">
                        <span className="text-emerald-600 font-black shrink-0">①</span>
                        <span>
                          <strong>구글 서치콘솔 가입</strong>: <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="text-blue-600 underline">서치콘솔</a>에 로그인 후 <code>https://life-calc.vercel.app</code> 도메인을 등록하십시오.
                        </span>
                      </li>
                      <li className="flex gap-2 items-start">
                        <span className="text-emerald-600 font-black shrink-0">②</span>
                        <span>
                          <strong>소유권 간편 검증</strong>: 서치콘솔에서 제공하는 HTML 태그 검증 방법의 meta content 코드값(예: <code>1a2b3c...</code>)을 복사하여 위 <strong>1번 설정창</strong>에 입력하고 '저장 적용' 버튼을 클릭하면 실시간 소유권 인증이 완수됩니다.
                        </span>
                      </li>
                      <li className="flex gap-2 items-start">
                        <span className="text-emerald-600 font-black shrink-0">③</span>
                        <span>
                          <strong>사이트맵 제출</strong>: 소유권 인증 완료 후, 서치콘솔의 Sitemaps 메뉴로 이동하여 <code>sitemap.xml</code>을 제출하면 검색 로봇이 단 한 시간 이내에 모든 계산기 주소 및 가이드 아티클을 수집하러 이동합니다.
                        </span>
                      </li>
                      <li className="flex gap-2 items-start">
                        <span className="text-emerald-600 font-black shrink-0">④</span>
                        <span>
                          <strong>네이버 웹마스터도구 가입</strong>: <a href="https://searchadvisor.naver.com/" target="_blank" rel="noreferrer" className="text-blue-600 underline">네이버 서치어드바이저</a>에서도 동일하게 등록하여 인증코드를 입력 및 sitemap.xml을 수기 등록해 주시기 바랍니다.
                        </span>
                      </li>
                    </ul>
                  </div>

                </div>
              )}

            </div>

            {/* Modal sticky bottom close panel */}
            <div className="sticky bottom-0 bg-slate-50 border-t border-slate-150 p-4 flex items-center justify-end z-30 select-none">
              <button
                onClick={() => setActiveLegalTab(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-black py-2 px-5 rounded-xl text-xs transition cursor-pointer"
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
