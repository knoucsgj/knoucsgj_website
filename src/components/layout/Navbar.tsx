import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ExternalLink, ChevronRight, ChevronDown, ZoomIn, Users } from 'lucide-react';
import { auth, useAuth } from '../../services/auth';
import { ASSETS } from '../../lib/assets';
import { showAlert } from '../ui/GlobalDialog';

interface SubMenuItem {
  name: string;
  path: string;
}

interface NavMenuItem {
  name: string;
  path: string;
  children?: SubMenuItem[];
}

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [isLargeText, setIsLargeText] = useState(() => {
    return localStorage.getItem('knou_large_text') === 'true';
  });
  const location = useLocation();
  const { member } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.logout();
    setIsOpen(false);
    navigate('/', { replace: true });
  };

  const handleAlumniClick = () => {
    setIsOpen(false);
    void showAlert({
      title: '동문회 안내',
      message: '준비중입니다.',
      variant: 'info',
    });
  };

  useEffect(() => {
    if (isLargeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [isLargeText]);

  const toggleLargeText = () => {
    const next = !isLargeText;
    setIsLargeText(next);
    localStorage.setItem('knou_large_text', String(next));
  };

  const navLinks: NavMenuItem[] = [
    { name: '홈', path: '/' },
    {
      name: '학생회 소개',
      path: '/about',
      children: [
        { name: '학생회장 인사말', path: '/about?tab=greeting' },
        { name: '학생회 임원진 소개', path: '/about?tab=members' },
        { name: '역대 임원 소개', path: '/about?tab=alumni' },
        { name: '학과 학생회칙 및 세칙', path: '/about?tab=rules' },
      ],
    },
    {
      name: '공지사항',
      path: '/notices',
      children: [
        { name: '공지사항', path: '/notices?tab=notices' },
        { name: '활동보고', path: '/notices?tab=activities' },
        { name: '학생회비 결산', path: '/notices?tab=finance' },
        { name: '회의록', path: '/notices?tab=minutes' },
      ],
    },
    {
      name: '주요일정',
      path: '/calendar',
      children: [
        { name: '월별 달력', path: '/calendar?view=calendar' },
        { name: '목록 뷰', path: '/calendar?view=list' },
      ],
    },
    {
      name: '학술·스터디',
      path: '/studies',
      children: [
        { name: '전공 학습자료실', path: '/studies?tab=materials' },
        { name: '기타자료실', path: '/studies?tab=other' },
        { name: '스터디 그룹', path: '/studies?tab=studies' },
      ],
    },
    {
      name: '커뮤니티',
      path: '/community',
      children: [
        { name: '자유게시판', path: '/community?tab=free' },
        { name: '학생회에 바란다', path: '/community?tab=feedback' },
        { name: '벼룩시장', path: '/community?tab=market' },
        { name: 'Q&A 코너', path: '/community?tab=qna' },
      ],
    },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isSubActive = (subPath: string) => {
    return `${location.pathname}${location.search}` === subPath;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      {/* Top Utility Bar */}
      <div className="bg-slate-900 text-slate-300 text-[11px] md:text-xs xl:text-[13px] py-1.5 lg:py-2 px-3 sm:px-4 hidden sm:block transition-all">
        <div className="max-w-7xl mx-auto flex justify-end xl:justify-between items-center gap-3">
          <div className="hidden xl:flex items-center gap-2 text-slate-300 font-medium whitespace-nowrap shrink-0">
            <span>한국방송통신대학교 광주전남지역대학</span>
            <span className="text-slate-600">/</span>
            <span className="text-white font-semibold">컴퓨터과학과 학생회</span>
          </div>

          <div className="flex items-center justify-end flex-wrap gap-x-1.5 gap-y-1 md:gap-x-2.5 xl:gap-x-3.5 whitespace-nowrap">
            {/* Senior Accessibility: Font size toggle */}
            <button
              onClick={toggleLargeText}
              className="flex items-center gap-1 md:gap-1.5 px-2 md:px-2.5 py-0.5 md:py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] md:text-xs font-semibold border border-slate-700 transition-colors shrink-0 cursor-pointer"
              title="어르신 및 큰 글씨가 필요하신 분을 위한 글자 확대 기능"
            >
              <ZoomIn className="w-3 h-3 md:w-3.5 md:h-3.5 text-blue-400" />
              <span>글자 크기</span>
              <span className={`px-1 md:px-1.5 py-0.2 rounded text-[10px] md:text-[11px] font-bold ${isLargeText ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {isLargeText ? '크게' : '보통'}
              </span>
            </button>

            <span className="text-slate-700">|</span>
            <a
              href="https://m.knou.ac.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0"
            >
              MyKNOU 학사정보
            </a>
            <span className="text-slate-700">|</span>
            <a
              href="https://ucampus.knou.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0"
            >
              U-KNOU 캠퍼스
            </a>
            <span className="text-slate-700">|</span>
            <a
              href="https://wgwangju.knou.ac.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              광주전남지역대학
            </a>
            <span className="text-slate-700">|</span>
            <a
              href="https://cs.knou.ac.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              컴퓨터과학과
            </a>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={handleAlumniClick}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              동문회
            </button>
            <span className="text-slate-700">|</span>
            {member ? (
              <>
                <Link to="/account" className="flex items-center gap-1 md:gap-1.5 text-blue-300 hover:text-white font-semibold transition-colors whitespace-nowrap shrink-0">
                  <span>{member.nickname} 님</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    member.role === 'president'
                      ? 'bg-purple-900 text-purple-200 border border-purple-700'
                      : member.role === 'officer'
                      ? 'bg-blue-900 text-blue-200 border border-blue-700'
                      : member.role === 'regular'
                      ? 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                      : 'bg-amber-900 text-amber-200 border border-amber-700'
                  }`}>
                    {member.role === 'president' ? '학생회장' : member.role === 'officer' ? '임원진' : member.role === 'regular' ? '정회원' : '준회원'}
                  </span>
                </Link>
                <button onClick={handleLogout} className="text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0">
                  로그인
                </Link>
                <Link to="/register" className="text-emerald-300 hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0">
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18 lg:h-20 transition-all">
          {/* Official Emblem (BS16 엠블럼 C) & 2-Line Perfectly Justified Identity */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 lg:gap-4 group shrink-0 py-1">
            <img
              src={ASSETS.UI.emblemC}
              alt="한국방송통신대학교 엠블럼"
              className="h-10 sm:h-12 md:h-13 lg:h-15 w-auto object-contain shrink-0 drop-shadow-xs transition-all group-hover:scale-105"
            />
            <div className="flex flex-col justify-center select-none w-fit">
              {/* 윗줄: 광주전남지역대학 - 방송대 전용색상 KNOU Dark Blue (#0054a6) */}
              <div className="font-knou font-extrabold text-[#0054a6] text-[14.5px] sm:text-[16px] md:text-[16.5px] lg:text-[18.5px] xl:text-[19.5px] leading-tight tracking-tight group-hover:text-[#003875] transition-all">
                광주전남지역대학
              </div>
              {/* 아랫줄: 컴퓨터과학과 학생회 - 더 진한 굵기(font-black)와 좁은 자간(tracking-tighter) */}
              <div className="font-knou font-black text-[#003d80] text-[14px] sm:text-[15.5px] md:text-[16px] lg:text-[18px] xl:text-[19px] leading-tight tracking-tighter mt-0.5 group-hover:text-[#002855] transition-all">
                컴퓨터과학과 학생회
              </div>
            </div>
          </Link>

          {/* Desktop & Tablet Navigation Links (6 Top-Level Menus with Hover Dropdowns) */}
          <nav className="hidden md:flex items-center justify-end gap-0.5 md:gap-1 lg:gap-2.5 xl:gap-5 flex-1 ml-3 lg:ml-6 h-full">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isDropdownOpen = hasChildren && hoveredMenu === item.path;

              return (
                <div
                  key={item.path}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => hasChildren && setHoveredMenu(item.path)}
                  onMouseLeave={() => hasChildren && setHoveredMenu(null)}
                >
                  <Link
                    to={item.path}
                    onClick={() => setHoveredMenu(null)}
                    className={`relative inline-flex items-center gap-0.5 lg:gap-1 px-2 md:px-2.5 lg:px-3.5 xl:px-4 py-1.5 lg:py-2.5 text-xs md:text-[13px] lg:text-[15px] xl:text-base font-bold rounded-xl transition-all whitespace-nowrap ${
                      active
                        ? 'text-blue-700 bg-blue-50/70'
                        : 'text-slate-700 hover:text-blue-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.name}</span>
                    {hasChildren && (
                      <ChevronDown
                        className={`w-3 h-3 lg:w-4 lg:h-4 transition-transform duration-200 ${
                          isDropdownOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    )}
                    {active && (
                      <span className="absolute bottom-0 left-2.5 right-2.5 lg:left-3 lg:right-3 h-0.5 bg-blue-600 rounded-full" />
                    )}
                  </Link>

                  {/* Hover Submenu Dropdown */}
                  {isDropdownOpen && item.children && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-1.5 z-50 min-w-[175px] lg:min-w-[190px] animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl py-2 px-1.5 ring-1 ring-slate-900/5">
                        {item.children.map((sub) => {
                          const subActive = isSubActive(sub.path);
                          return (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setHoveredMenu(null)}
                              className={`flex items-center justify-between px-3 lg:px-3.5 py-2 lg:py-2.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap ${
                                subActive
                                  ? 'bg-blue-50 text-blue-700 font-bold'
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-blue-700'
                              }`}
                            >
                              <span>{sub.name}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-hidden"
              aria-label="메뉴 열기"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white shadow-xl animate-in slide-in-from-top-2 duration-150 max-h-[82vh] overflow-y-auto">
          <div className="px-4 pt-3 pb-6 space-y-1.5">
            {/* Mobile Font Size Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 mb-2">
              <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <ZoomIn className="w-4 h-4 text-blue-600" />
                화면 글자 크기
              </span>
              <button
                onClick={toggleLargeText}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  isLargeText
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                {isLargeText ? '큰 글씨 적용 중' : '큰 글씨로 확대'}
              </button>
            </div>

            {navLinks.map((item) => {
              const active = isActive(item.path);
              return (
                <div key={item.path} className="space-y-1">
                  <Link
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center justify-between px-3 py-3 rounded-xl text-base font-bold transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.name}</span>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </Link>
                  {item.children && (
                    <div className="grid grid-cols-2 gap-1.5 pl-3 pr-1 pb-1">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          onClick={() => setIsOpen(false)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${
                            isSubActive(sub.path)
                              ? 'bg-blue-50 text-blue-700 border-blue-200 font-bold'
                              : 'bg-slate-50/70 text-slate-600 border-slate-200/70 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-4 border-t border-slate-100 mt-2 space-y-2">
              {member ? (
                <div className="flex gap-2">
                  <Link
                    to="/account"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center py-3 px-4 rounded-xl bg-blue-50 text-blue-800 font-bold text-sm"
                  >
                    {member.nickname} 님 · 내 정보
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="py-3 px-4 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm"
                  >
                    로그아웃
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center py-3 px-4 rounded-xl bg-blue-600 text-white font-bold text-sm"
                  >
                    로그인
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                  >
                    회원가입
                  </Link>
                </div>
              )}
              <a
                href="https://m.knou.ac.kr/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-xs"
              >
                MyKNOU 학사정보 바로가기
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href="https://ucampus.knou.ac.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-xs"
              >
                U-KNOU 캠퍼스 바로가기
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleAlumniClick}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 text-slate-600" />
                동문회
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
