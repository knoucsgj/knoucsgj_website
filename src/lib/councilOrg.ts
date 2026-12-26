import type { CouncilMember, CouncilOrgTier } from './types';

export interface CouncilOrgTierMeta {
  key: CouncilOrgTier;
  label: string;
  selectLabel: string;
  badgeClass: string;
}

export const COUNCIL_ORG_TIERS: CouncilOrgTierMeta[] = [
  {
    key: 'president',
    label: '학생회장',
    selectLabel: '1단 · 학생회장 (최상위)',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    key: 'audit',
    label: '감사 · 고문',
    selectLabel: '자문/감사 · 감사 · 고문',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    key: 'vice_president',
    label: '부회장단',
    selectLabel: '2단 · 부회장단',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    key: 'executive',
    label: '집행부',
    selectLabel: '3단 · 집행부 (부장 · 국장 · 총무 등)',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  {
    key: 'representative',
    label: '학년대표 · 운영위원',
    selectLabel: '4단 · 학년대표 · 운영위원',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  {
    key: 'other',
    label: '기타 · 별도 기구',
    selectLabel: '기타 · 별도 기구 (집행부 외)',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

export const COUNCIL_ORG_TIER_MAP: Record<CouncilOrgTier, CouncilOrgTierMeta> = Object.fromEntries(
  COUNCIL_ORG_TIERS.map((t) => [t.key, t])
) as Record<CouncilOrgTier, CouncilOrgTierMeta>;

export function inferCouncilOrgTier(role: string): CouncilOrgTier {
  const r = (role || '').replace(/\s+/g, '');
  if (!r) return 'other';

  if (
    r.includes('감사') ||
    r.includes('고문') ||
    r.includes('자문') ||
    r.includes('명예') ||
    r.includes('전임회장') ||
    r.includes('지도교수')
  ) {
    return 'audit';
  }
  if (r.includes('부회장') || r.includes('부학생회장')) {
    return 'vice_president';
  }
  if (r.includes('회장')) {
    return 'president';
  }
  if (
    r.includes('학년대표') ||
    r.includes('과대표') ||
    r.includes('과대') ||
    r.includes('대의원') ||
    r.includes('운영위원') ||
    r.includes('위원')
  ) {
    return 'representative';
  }
  if (
    r.includes('부장') ||
    r.includes('국장') ||
    r.includes('실장') ||
    r.includes('총무') ||
    r.includes('차장') ||
    r.includes('팀장') ||
    r.includes('간사') ||
    r.includes('서기') ||
    r.includes('집행')
  ) {
    return 'executive';
  }
  return 'other';
}

export function resolveCouncilOrgTier(member: Pick<CouncilMember, 'org_tier' | 'role'>): CouncilOrgTier {
  if (member.org_tier && member.org_tier in COUNCIL_ORG_TIER_MAP) {
    return member.org_tier;
  }
  return inferCouncilOrgTier(member.role);
}

export function getCouncilRoleSortWeight(role: string, tier: CouncilOrgTier): number {
  const r = (role || '').replace(/\s+/g, '');
  if (tier === 'president') return 10;
  if (tier === 'audit') {
    if (r.includes('감사')) return 10;
    if (r.includes('고문')) return 20;
    return 30;
  }
  if (tier === 'vice_president') {
    if (r.includes('수석')) return 10;
    return 20;
  }
  if (tier === 'executive') {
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
  if (tier === 'representative') {
    if (r.includes('1학년')) return 10;
    if (r.includes('2학년')) return 20;
    if (r.includes('3학년')) return 30;
    if (r.includes('4학년')) return 40;
    return 50;
  }
  return 50;
}

export function sortCouncilMembers(members: CouncilMember[], tier: CouncilOrgTier): CouncilMember[] {
  return [...members].sort((a, b) => {
    const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return getCouncilRoleSortWeight(a.role, tier) - getCouncilRoleSortWeight(b.role, tier);
  });
}
