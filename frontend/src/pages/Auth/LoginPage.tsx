import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { status, signInWithPassword, signUp } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const isConfigured = status !== 'UNCONFIGURED';

  const switchMode = () => {
    if (submittingRef.current) return;
    setIsSignUp((current) => !current);
    setPassword('');
    setPasswordConfirm('');
    setSubmitError(null);
    setNotice(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || !isConfigured) return;

    setSubmitError(null);
    setNotice(null);

    if (isSignUp && password !== passwordConfirm) {
      setSubmitError('비밀번호가 일치하지 않습니다.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        const signedIn = await signUp(email.trim(), password);
        setPassword('');
        setPasswordConfirm('');

        if (signedIn) {
          navigate('/', { replace: true });
        } else {
          setIsSignUp(false);
          setNotice(
            '이메일 인증이 필요한 경우 인증 메일이 발송됩니다. 메일함과 스팸함을 확인한 후 로그인해 주세요. 이미 가입한 이메일이라면 기존 계정으로 로그인해 주세요.',
          );
        }
      } else {
        await signInWithPassword(email.trim(), password);
        setPassword('');
        navigate('/', { replace: true });
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page" aria-labelledby="login-title">
      <section className="auth-card">
        <p className="page-eyebrow">LIFELOG DIARY</p>

        <h1 id="login-title">
          {isSignUp ? '회원가입' : '로그인'}
        </h1>

        <p className="auth-card__description">
          {isSignUp
            ? '이메일과 비밀번호로 새로운 계정을 만드세요.'
            : '이메일과 비밀번호로 계정에 로그인하세요.'}
        </p>

        {!isConfigured && (
          <p
            className="settings-feedback settings-feedback--error"
            role="alert"
          >
            Supabase URL과 공개 Auth Key 설정이 필요합니다.
          </p>
        )}

        {submitError && (
          <p
            className="settings-feedback settings-feedback--error"
            role="alert"
          >
            {submitError}
          </p>
        )}

        {notice && (
          <p className="settings-feedback" role="status">
            {notice}
          </p>
        )}

        <form
          className="auth-form"
          aria-busy={isSubmitting}
          onSubmit={(event) => { void handleSubmit(event); }}
        >
          <label htmlFor="login-email">이메일</label>
          <input
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            disabled={isSubmitting || !isConfigured}
            id="login-email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />

          <label htmlFor="login-password">비밀번호</label>
          <input
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            disabled={isSubmitting || !isConfigured}
            id="login-password"
            name="password"
            minLength={isSignUp ? 8 : undefined}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />

          {isSignUp && (
            <>
              <p>비밀번호는 8자 이상 입력해 주세요.</p>

              <label htmlFor="signup-password-confirm">
                비밀번호 확인
              </label>
              <input
                autoComplete="new-password"
                disabled={isSubmitting || !isConfigured}
                id="signup-password-confirm"
                name="passwordConfirm"
                minLength={8}
                onChange={(event) => setPasswordConfirm(event.target.value)}
                required
                type="password"
                value={passwordConfirm}
              />
            </>
          )}

          <button
            className="auth-submit"
            disabled={isSubmitting || !isConfigured}
            type="submit"
          >
            {isSubmitting
              ? '처리 중...'
              : isSignUp ? '회원가입' : '로그인'}
          </button>

          <button
            className="diary-generator__secondary"
            disabled={isSubmitting}
            onClick={switchMode}
            type="button"
          >
            {isSignUp
              ? '이미 계정이 있나요? 로그인'
              : '계정이 없나요? 회원가입'}
          </button>
        </form>
      </section>
    </main>
  );
}