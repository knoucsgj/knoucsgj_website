import React, { useState } from 'react';
import { Landmark, Copy, Check } from 'lucide-react';

export const COUNCIL_BANK_ACCOUNT = {
  bank: '하나은행',
  accountNumber: '339-910017-13604',
  holder: '한국방송통신대학교 광주전남지역대학 컴퓨터과학과 학생회',
};

interface CouncilAccountCardProps {
  variant?: 'light' | 'dark';
}

export const CouncilAccountCard: React.FC<CouncilAccountCardProps> = ({ variant = 'light' }) => {
  const [copied, setCopied] = useState(false);
  const isDark = variant === 'dark';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(COUNCIL_BANK_ACCOUNT.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = COUNCIL_BANK_ACCOUNT.accountNumber;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isDark) {
    return (
      <div className="mt-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 max-w-lg space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <Landmark className="w-4 h-4 shrink-0" />
            <span>회비 입금 및 후원 계좌</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>계좌 복사</span>
              </>
            )}
          </button>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-950/90 text-emerald-300 border border-emerald-800/60">
            {COUNCIL_BANK_ACCOUNT.bank}
          </span>
          <span className="font-mono text-base sm:text-lg font-extrabold text-white tracking-wide">
            {COUNCIL_BANK_ACCOUNT.accountNumber}
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          예금주: <span className="text-slate-200 font-medium">{COUNCIL_BANK_ACCOUNT.holder}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Landmark className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">학생회비 입금 및 후원 계좌</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
              {COUNCIL_BANK_ACCOUNT.bank}
            </span>
          </div>
          <div className="font-mono text-lg sm:text-xl font-black text-slate-950 tracking-wide">
            {COUNCIL_BANK_ACCOUNT.accountNumber}
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            예금주: <strong className="text-slate-800">{COUNCIL_BANK_ACCOUNT.holder}</strong>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer border ${
          copied
            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
            : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
        }`}
      >
        {copied ? (
          <>
            <Check className="w-4 h-4" />
            계좌번호 복사됨
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" />
            계좌번호 복사
          </>
        )}
      </button>
    </div>
  );
};
