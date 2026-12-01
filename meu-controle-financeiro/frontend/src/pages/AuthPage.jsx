import { useState } from 'react';
import { ArrowRight, BadgeCheck, ChartNoAxesCombined, Wallet } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const action = isRegister ? register : login;
      await action(isRegister ? form : { email: form.email, password: form.password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/login" className="brand brand-light"><span className="brand-mark"><Wallet size={19} /></span> meu<span>saldo</span></Link>
        <div className="story-copy">
          <span className="story-badge"><ChartNoAxesCombined size={15} /> MAIS CLAREZA, MENOS PREOCUPAÇÃO</span>
          <h1>Seu dinheiro merece <em>uma boa história.</em></h1>
          <p>Organize seus gastos do dia a dia e tome decisões financeiras com mais tranquilidade.</p>
          <div className="story-points"><span><BadgeCheck size={17} /> Seus dados são privados</span><span><BadgeCheck size={17} /> Simples de usar, todos os dias</span></div>
        </div>
        <p className="story-footer">Um passo de cada vez. Seu futuro agradece.</p>
        <div className="story-orb story-orb-one" /><div className="story-orb story-orb-two" />
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <p className="eyebrow">BEM-VINDA(O) AO MEU SALDO</p>
          <h2>{isRegister ? 'Crie sua conta' : 'Que bom ter você de volta'}</h2>
          <p className="auth-subtitle">{isRegister ? 'Comece a cuidar melhor do seu dinheiro.' : 'Entre para acompanhar suas despesas.'}</p>
          <form className="form-stack auth-form" onSubmit={submit}>
            {isRegister && <label>Nome<input autoComplete="name" required minLength="2" maxLength="80" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Como podemos te chamar?" /></label>}
            <label>E-mail<input autoComplete="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="voce@exemplo.com" /></label>
            <label>Senha<input autoComplete={isRegister ? 'new-password' : 'current-password'} type="password" required minLength={isRegister ? 8 : 1} maxLength="72" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={isRegister ? 'Pelo menos 8 caracteres' : 'Sua senha'} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Aguarde…' : isRegister ? 'Criar minha conta' : 'Entrar'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">{isRegister ? 'Já tem cadastro?' : 'Ainda não tem uma conta?'} <Link to={isRegister ? '/login' : '/cadastro'}>{isRegister ? 'Entrar' : 'Criar conta'}</Link></p>
          <p className="privacy-note">Seus dados são usados somente para organizar sua conta.</p>
        </div>
      </section>
    </main>
  );
}
