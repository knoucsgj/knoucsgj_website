import React from 'react';
import { Mail, Network } from 'lucide-react';
import type { CouncilMember } from '../../lib/types';

interface CouncilOrgChartProps {
  members: CouncilMember[];
}

type TierLevel = 1 | 2 | 3 | 4;

interface OrgTier {
  level: TierLevel;
  label: string;
  members: CouncilMember[];
}

function getRoleTier(role: string): TierLevel {
  const normalized = (role || '').replace(/\s+/g, '');
  if (normalized.includes('부회장') || normalized.includes('부학생회장') || normalized.includes('감사') || normalized.includes('고문') || normalized.includes('자문')) {
    return 2;
  }
  if (normalized.includes('회장')) {
    return 1;
  }
  if (
    normalized.includes('학년대표') ||
    normalized.includes('과대표') ||
    normalized.includes('대의원') ||
    normalized.includes('운영위원') ||
    normalized.includes('위원') ||
    normalized.includes('스태프')
  ) {
    return 4;
  }
  return 3;
}

function getRoleSortWeight(role: string, tier: TierLevel): number {
  const r = (role || '').replace(/\s+/g, '');
  if (tier === 1) return 10;
  if (tier === 2) {
    if (r.includes('수석')) return 10;
    if (r.includes('부학생회장') || r.includes('부회장')) return 20;
    if (r.includes('감사')) return 30;
    return 40;
  }
  if (tier === 3) {
    if (r.includes('사무국장') || r.includes('총무')) return 10;
    if (r.includes('기획')) return 20;
    if (r.includes('학술') || r.includes('스터디')) return 30;
    if (r.includes('홍보') || r.includes('편집')) return 40;
    if (r.includes('복지') || r.includes('문화') || r.includes('체육')) return 50;
    if (r.includes('대외')) return 60;
    if (r.includes('부장') || r.includes('국장') || r.includes('실장')) return 70;
    if (r.includes('차장') || r.includes('간사')) return 80;
    return 90;
  }
  if (r.includes('1학년')) return 10;
  if (r.includes('2학년')) return 20;
  if (r.includes('3학년')) return 30;
  if (r.includes('4학년')) return 40;
  return 50;
}

function getCardAccent(member: CouncilMember, tier: TierLevel) {
  const r = (member.role || '').replace(/\s+/g, '');
  if (tier === 1) {
    return {
      bar: 'bg-gradient-to-r from-blue-600 to-indigo-600',
      badge: 'bg-blue-600 text-white',
      border: 'border-blue-200 ring-1 ring-blue-100/80 bg-gradient-to-b from-blue-50/40 to-white',
      nameSize: 'text-lg sm:text-xl',
    };
  }
  if (tier === 2) {
    if (r.includes('감사') || r.includes('고문') || r.includes('자문')) {
      return {
        bar: 'bg-amber-500',
        badge: 'bg-amber-50 text-amber-800 border border-amber-200',
        border: 'border-slate-200 bg-white',
        nameSize: 'text-base sm:text-lg',
      };
    }
    return {
      bar: 'bg-indigo-500',
      badge: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
      border: 'border-indigo-100 bg-white',
      nameSize: 'text-base sm:text-lg',
    };
  }
  if (tier === 3) {
    return {
      bar: 'bg-sky-500',
      badge: 'bg-sky-50 text-sky-700 border border-sky-200',
      border: 'border-slate-200 bg-white',
      nameSize: 'text-base',
    };
  }
  return {
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    border: 'border-slate-200 bg-white',
    nameSize: 'text-base',
  };
}

const OrgNodeCard: React.FC<{ member: CouncilMember; tier: TierLevel }> = ({ member, tier }) => {
  const accent = getCardAccent(member, tier);
  return (
    <div
      className={`w-full rounded-2xl border shadow-xs hover:shadow-md transition-all overflow-hidden text-center ${accent.border}`}
    >
      <div className={`h-1.5 w-full ${accent.bar}`} />
      <div className="px-4 py-4 space-y-1.5">
        <div>
          <span className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${accent.badge}`}>
            {member.role}
          </span>
        </div>
        <h3 className={`${accent.nameSize} font-extrabold text-slate-900 tracking-tight`}>
          {member.name}
        </h3>
        {member.grade_info && (
          <p className="text-xs text-slate-500 font-medium">{member.grade_info}</p>
        )}
        {member.email && (
          <div className="pt-1.5 mt-1.5 border-t border-slate-100">
            <a
              href={`mailto:${member.email}`}
              className="inline-flex items-center justify-center gap-1 text-[11px] text-slate-500 hover:text-blue-600 transition-colors max-w-full"
              title={member.email}
            >
              <Mail className="w-3 h-3 text-blue-500 shrink-0" />
              <span className="truncate">{member.email}</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export const CouncilOrgChart: React.FC<CouncilOrgChartProps> = ({ members }) => {
  const grouped: Record<TierLevel, CouncilMember[]> = { 1: [], 2: [], 3: [], 4: [] };

  members.forEach((m) => {
    const tier = getRoleTier(m.role);
    grouped[tier].push(m);
  });

  const tierMeta: Array<{ level: TierLevel; label: string }> = [
    { level: 1, label: '학생회장' },
    { level: 2, label: '부회장단 · 감사' },
    { level: 3, label: '집행부' },
    { level: 4, label: '학년대표 · 운영위원' },
  ];

  const activeTiers: OrgTier[] = tierMeta
    .map(({ level, label }) => ({
      level,
      label,
      members: [...grouped[level]].sort(
        (a, b) => getRoleSortWeight(a.role, level) - getRoleSortWeight(b.role, level)
      ),
    }))
    .filter((t) => t.members.length > 0);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-slate-200/80 shadow-xs">
      {/* Top Organization Chart Title Strip */}
      <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
          <Network className="w-3.5 h-3.5 text-blue-600" />
          <span>광주전남지역대학 컴퓨터과학과 학생회 조직도</span>
        </div>
      </div>

      {/* Hierarchical Org Chart */}
      <div className="flex flex-col items-center">
        {activeTiers.map((tier, tierIdx) => {
          const isFirstTier = tierIdx === 0;
          const count = tier.members.length;
          const useTreeBranches = count > 1 && count <= 4;

          return (
            <div key={tier.level} className="w-full flex flex-col items-center">
              {/* Vertical Connector from Previous Tier */}
              {!isFirstTier && (
                <div className="flex flex-col items-center">
                  <div className="w-0.5 h-5 sm:h-6 bg-slate-300" />
                  <span className="px-3 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-500 shadow-2xs">
                    {tier.label}
                  </span>
                  <div className="w-0.5 h-4 sm:h-5 bg-slate-300" />
                </div>
              )}

              {/* Tier Nodes */}
              {count === 1 ? (
                <div className="w-full max-w-[260px]">
                  <OrgNodeCard member={tier.members[0]} tier={tier.level} />
                </div>
              ) : useTreeBranches ? (
                <div className="w-full flex flex-col sm:flex-row justify-center items-center sm:items-start gap-3 sm:gap-0">
                  {tier.members.map((member, idx) => (
                    <div
                      key={member.id}
                      className="relative w-full max-w-[260px] sm:max-w-[230px] sm:flex-1 flex flex-col items-center sm:px-2"
                    >
                      {/* Desktop Horizontal Bus + Vertical Drop */}
                      <div className="hidden sm:block relative w-full h-5">
                        {idx > 0 && (
                          <div className="absolute top-0 left-0 w-1/2 h-0.5 bg-slate-300" />
                        )}
                        {idx < count - 1 && (
                          <div className="absolute top-0 right-0 w-1/2 h-0.5 bg-slate-300" />
                        )}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-slate-300" />
                      </div>
                      <OrgNodeCard member={member} tier={tier.level} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="w-full rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                    {tier.members.map((member) => (
                      <OrgNodeCard key={member.id} member={member} tier={tier.level} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
