import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from '../services/auth';
import { formatStudentNoInput } from '../lib/knouDepartments';
import { LogIn, AlertCircle, KeyRound, CheckCircle2, X, Send } from 'lucide-react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm placeholder:text-slate-400 placeholder:font-normal focus:ring-4 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all shadow-xs';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot password modal state
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetEmailVerified, setResetEmailVerified] = useState(false);
  const [resetSendingCode, setResetSendingCode] = useState(false);
  const [resetVerifyingCode, setResetVerifyingCode] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [resetEmailMsg, setResetEmailMsg] = useState<{ type: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [resetName, setResetName] = useState('');
  const [resetStudentNo, setResetStudentNo] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = setInterval(() => setResetCooldown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [resetCooldown]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await auth.login(username, password);
      navigate(next, { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async () => {
    setResetEmailMsg(null);
    setResetError('');
    const email = resetEmail.trim().toLowerCase();
    if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      setResetEmailMsg({ type: 'error', text: '올바른 이메일 주소를 입력해 주세요.' });
      return;
    }
    try {
      setResetSendingCode(true);
      const res = await auth.sendEmailCode(email, 'reset-password');
      setResetEmail(email);
      setResetCodeSent(true);
      setResetCooldown(60);
      setResetEmailMsg({
        type: 'info',
        text: res.message || '인증번호(6자리)가 발송되었습니다. 메일함을 확인해 주세요.',
      });
    } catch (err: any) {
      setResetEmailMsg({ type: 'error', text: err.message || '인증번호 발송에 실패했습니다.' });
    } finally {
      setResetSendingCode(false);
    }
  };

  const handleVerifyResetCode = async () => {
    setResetEmailMsg(null);
    setResetError('');
    if (!resetCode || resetCode.trim().length !== 6) {
      setResetEmailMsg({ type: 'error', text: '숫자 6자리 인증번호를 정확히 입력해 주세요.' });
      return;
    }
    try {
      setResetVerifyingCode(true);
      const res = await auth.verifyEmailCode(resetEmail.trim(), resetCode.trim());
      setResetEmailVerified(true);
      setResetEmailMsg({ type: 'success', text: res.message || '이메일 인증이 완료되었습니다!' });
    } catch (err: any) {
      setResetEmailMsg({ type: 'error', text: err.message || '인증번호가 일치하지 않습니다.' });
    } finally {
      setResetVerifyingCode(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!resetEmailVerified) {
      setResetError('먼저 이메일 인증번호를 발송받아 인증을 완료해 주세요.');
      return;
    }
    if (!resetPhone.replace(/[^0-9]/g, '')) {
      setResetError('가입 시 등록한 휴대폰 번호를 입력해 주세요.');
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setResetError('새 비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setResetError('새 비밀번호는 영문과 숫자를 포함하여 8자 이상이어야 합니다.');
      return;
    }

    try {
      setResetSubmitting(true);
      const res = await auth.resetPassword({
        username: resetEmail.trim(),
        name: resetName.trim(),
        student_no: resetStudentNo.trim(),
        phone: resetPhone.replace(/[^0-9]/g, ''),
        new_password: newPassword,
      });
      setResetSuccess(res.message || '비밀번호가 성공적으로 재설정되었습니다.');
      setUsername(resetEmail.trim());
      setTimeout(() => {
        setIsResetOpen(false);
        setResetSuccess('');
        setResetCode('');
        setResetCodeSent(false);
        setResetEmailVerified(false);
        setResetEmailMsg(null);
        setNewPassword('');
        setNewPasswordConfirm('');
      }, 2000);
    } catch (err: any) {
      setResetError(err.message || '비밀번호 재설정에 실패했습니다.');
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-700 tracking-wider uppercase mb-1">
          <LogIn className="w-4 h-4" /> Member Login
        </div>
        <h1 className="font-knou text-2xl sm:text-3xl font-bold text-slate-950">로그인</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1.5">
          게시글·자료 등록과 스터디 개설 신청은 로그인 후 이용하실 수 있습니다.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 shadow-xs">
        <div>
          <label className="block font-bold text-slate-800 mb-1.5 text-sm">아이디 (이메일 · @knou.ac.kr)</label>
          <input
            type="email"
            className={inputCls}
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="예: portalid@knou.ac.kr"
            autoComplete="username"
            autoFocus
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block font-bold text-slate-800 text-sm">비밀번호</label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(username);
                setResetCode('');
                setResetCodeSent(false);
                setResetEmailVerified(false);
                setResetEmailMsg(null);
                setResetError('');
                setResetSuccess('');
                setIsResetOpen(true);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
            >
              비밀번호 찾기
            </button>
          </div>
          <input
            className={inputCls}
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-base transition-colors shadow-xs cursor-pointer"
        >
          {submitting ? '로그인 중...' : '로그인'}
        </button>
      </form>

      <div className="flex items-center justify-between text-sm text-slate-600 px-2">
        <span>아직 회원이 아니신가요?</span>
        <Link to={`/register?next=${encodeURIComponent(next)}`} className="font-bold text-blue-700 hover:underline">
          회원가입 바로가기
        </Link>
      </div>

      {/* Forgot Password Modal */}
      {isResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <KeyRound className="w-5 h-5" />
                </div>
                비밀번호 찾기 (재설정)
              </div>
              <button
                type="button"
                onClick={() => setIsResetOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              가입 시 등록하신 이메일 인증 후 성명·학번·휴대폰 번호 본인 확인을 거쳐 새 비밀번호로 안전하게 재설정하실 수 있습니다.
            </p>

            {resetError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 rounded-xl flex items-start gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">아이디 (이메일 주소)</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    readOnly={resetEmailVerified}
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      if (resetEmailVerified || resetCodeSent) {
                        setResetEmailVerified(false);
                        setResetCodeSent(false);
                      }
                    }}
                    placeholder="예: portalid@knou.ac.kr"
                    className={`${inputCls} ${resetEmailVerified ? 'bg-slate-50 text-slate-600' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={handleSendResetCode}
                    disabled={resetSendingCode || resetCooldown > 0 || resetEmailVerified}
                    className="shrink-0 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {resetSendingCode ? (
                      '발송 중...'
                    ) : resetCooldown > 0 ? (
                      `${resetCooldown}초`
                    ) : resetEmailVerified ? (
                      '인증완료'
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        {resetCodeSent ? '재발송' : '인증발송'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {resetCodeSent && !resetEmailVerified && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="인증번호 6자리 입력"
                    className={`${inputCls} font-mono tracking-widest`}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyResetCode}
                    disabled={resetVerifyingCode || resetCode.length !== 6}
                    className="shrink-0 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {resetVerifyingCode ? '확인 중...' : '인증 확인'}
                  </button>
                </div>
              )}

              {resetEmailMsg && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    resetEmailMsg.type === 'error'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : resetEmailMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-blue-50 text-blue-800 border border-blue-200'
                  }`}
                >
                  {resetEmailMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{resetEmailMsg.text}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">성명</label>
                  <input
                    type="text"
                    required
                    value={resetName}
                    onChange={(e) => setResetName(e.target.value)}
                    placeholder="홍길동"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">학번 (앞 8자리)</label>
                  <input
                    type="text"
                    required
                    value={resetStudentNo}
                    onChange={(e) => setResetStudentNo(formatStudentNoInput(e.target.value))}
                    placeholder="예: 202134-3"
                    maxLength={8}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  휴대폰 번호 <span className="text-rose-500 font-bold">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={resetPhone}
                  onChange={(e) => setResetPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="01012345678 (- 없이 입력)"
                  maxLength={11}
                  className={inputCls}
                />
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 mb-1">새 비밀번호</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="영문+숫자 8자 이상"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">새 비밀번호 확인</label>
                <input
                  type="password"
                  required
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  placeholder="새 비밀번호 다시 입력"
                  className={inputCls}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={resetSubmitting || !resetEmailVerified}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  {resetSubmitting ? '재설정 중...' : '비밀번호 재설정'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
