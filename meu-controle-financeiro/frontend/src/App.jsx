import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Archive, ArrowDownRight, ArrowUpRight, BadgeCheck, CalendarDays, ChevronDown, CircleHelp, LayoutDashboard, LoaderCircle, LogOut, Plus, Search, ShieldCheck, Wallet } from 'lucide-react';
import AuthPage from './pages/AuthPage.jsx';
import ExpenseDialog from './components/ExpenseDialog.jsx';
import ExpenseTable, { categoryLabels, money } from './components/ExpenseTable.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { api } from './services/api.js';

const currentMonth = () => new Date().toISOString().slice(0, 7);
const monthTitle = (month) => {
  const [year, value] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, value - 1, 1)));
};

function Protected({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="screen-loading"><LoaderCircle className="spin" size={27} /><span>Preparando seu espaço…</span></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [month, setMonth] = useState(currentMonth);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [closedMonths, setClosedMonths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dialogExpense, setDialogExpense] = useState(undefined);
  const [toast, setToast] = useState('');
  const isClosed = dashboard?.isClosed ?? closedMonths.some((item) => item.month === month);

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const params = new URLSearchParams({ month });
      if (category) params.set('category', category);
      if (status) params.set('status', status);
      const [dashboardResult, expenseResult, monthResult] = await Promise.all([
        api(`/expenses/dashboard?month=${encodeURIComponent(month)}`, { token }),
        api(`/expenses?${params.toString()}`, { token }),
        api('/closed-months', { token }),
      ]);
      setDashboard(dashboardResult.dashboard);
      setExpenses(expenseResult.expenses);
      setClosedMonths(monthResult.closedMonths);
    } catch (error) {
      showToast(error.message);
    } finally {
      setLoading(false);
    }
  }, [month, category, status, token]);

  useEffect(() => { loadData(); }, [loadData]);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => setToast(''), 4000);
  }

  async function saveExpense(values) {
    setBusy(true);
    try {
      if (dialogExpense) {
        await api(`/expenses/${dialogExpense.id}`, { token, method: 'PATCH', body: JSON.stringify(values) });
        showToast('Despesa atualizada com sucesso.');
      } else {
        await api('/expenses', { token, method: 'POST', body: JSON.stringify(values) });
        showToast('Despesa adicionada com sucesso.');
      }
      setDialogExpense(undefined);
      await loadData(false);
    } finally {
      setBusy(false);
    }
  }

  async function deleteExpense(expense) {
    if (!window.confirm(`Tem certeza que deseja excluir “${expense.description}”?`)) return;
    try {
      await api(`/expenses/${expense.id}`, { token, method: 'DELETE' });
      showToast('Despesa excluída.');
      await loadData(false);
    } catch (error) { showToast(error.message); }
  }

  async function closeMonth() {
    if (isClosed) return;
    if (!window.confirm(`Deseja encerrar ${monthTitle(month)}? Depois disso, não será possível incluir, editar ou excluir despesas desse mês.`)) return;
    setBusy(true);
    try {
      const result = await api('/closed-months', { token, method: 'POST', body: JSON.stringify({ month }) });
      showToast(result.message);
      await loadData(false);
    } catch (error) { showToast(error.message); }
    finally { setBusy(false); }
  }

  const firstName = useMemo(() => user?.name?.trim().split(/\s+/)[0] || 'Olá', [user]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a href="/" className="brand"><span className="brand-mark"><Wallet size={19} /></span> meu<span>saldo</span></a>
        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav className="side-nav"><a className="nav-item nav-active" href="#overview"><LayoutDashboard size={18} /> Visão geral</a><a className="nav-item" href="#expenses"><CalendarDays size={18} /> Despesas <span className="nav-count">{dashboard?.count ?? 0}</span></a></nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-icon"><ShieldCheck size={18} /></span><strong>Seu espaço é privado</strong><p>Suas informações financeiras são só suas.</p></div>
          <button className="profile-button" onClick={() => { logout(); navigate('/login', { replace: true }); }}><span className="avatar">{firstName.slice(0, 1).toUpperCase()}</span><span className="profile-text"><strong>{user?.name}</strong><small>Minha conta</small></span><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumbs">Meu espaço <span>/</span> <strong>Visão geral</strong></div><div className="topbar-right"><span className="today-label">Seu resumo financeiro</span><button className="help-button" title="Resumo pessoal de despesas"><CircleHelp size={18} /></button></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><p className="eyebrow">SEU RESUMO FINANCEIRO</p><h1>Oi, {firstName} <span className="wave">✳</span></h1><p className="welcome-subtitle">Aqui está um panorama do seu dinheiro neste mês.</p></div><button className="button button-primary new-expense" onClick={() => setDialogExpense(null)} disabled={isClosed}><Plus size={18} /> Nova despesa</button></section>

          <section className="month-toolbar" aria-label="Filtros do painel"><div className="month-control"><CalendarDays size={17} /><label htmlFor="month-filter">Mês</label><input id="month-filter" type="month" value={month} onChange={(event) => setMonth(event.target.value)} /><ChevronDown className="month-chevron" size={15} /></div><div className="month-heading">{monthTitle(month)}{isClosed && <span className="closed-badge"><Archive size={13} /> Mês encerrado</span>}</div><div className="filter-spacer" /><button className={`button ${isClosed ? 'button-closed' : 'button-outline'}`} onClick={closeMonth} disabled={busy || isClosed}>{isClosed ? <><BadgeCheck size={16} /> Mês encerrado</> : <><Archive size={16} /> Encerrar mês</>}</button></section>

          {isClosed && <div className="closed-alert"><ShieldCheck size={17} /><span><strong>Este mês está encerrado.</strong> As despesas estão bloqueadas para edição, exclusão e novos lançamentos.</span></div>}

          <section className="stats-grid" aria-label="Indicadores do mês">
            <article className="stat-card stat-total"><div className="stat-top"><span>Total do mês</span><span className="stat-icon stat-icon-dark"><Wallet size={18} /></span></div><strong className="stat-value">{loading ? '—' : money(dashboard?.total)}</strong><div className="stat-foot"><span className="stat-dot dot-white" /> {dashboard?.count ?? 0} lançamentos</div></article>
            <article className="stat-card"><div className="stat-top"><span>Despesas pagas</span><span className="stat-icon stat-icon-green"><ArrowUpRight size={18} /></span></div><strong className="stat-value">{loading ? '—' : money(dashboard?.paid)}</strong><div className="stat-foot"><span className="stat-dot dot-green" /> {dashboard?.paidCount ?? 0} despesas quitadas</div></article>
            <article className="stat-card"><div className="stat-top"><span>Em aberto</span><span className="stat-icon stat-icon-amber"><ArrowDownRight size={18} /></span></div><strong className="stat-value">{loading ? '—' : money(dashboard?.pending)}</strong><div className="stat-foot"><span className="stat-dot dot-amber" /> {dashboard?.pendingCount ?? 0} aguardando pagamento</div></article>
          </section>

          <section className="expenses-panel" id="expenses">
            <div className="panel-heading"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Suas despesas <span className="result-count">{expenses.length}</span></h2></div><div className="filter-controls"><label className="select-filter"><Search size={15} /><select aria-label="Filtrar por categoria" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas as categorias</option>{Object.entries(categoryLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><ChevronDown size={14} /></label><label className="select-filter"><select aria-label="Filtrar por situação" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Todas as situações</option><option value="PAID">Pagas</option><option value="PENDING">Pendentes</option></select><ChevronDown size={14} /></label></div></div>
            {loading ? <div className="loading-row"><LoaderCircle className="spin" size={21} /> Carregando suas despesas…</div> : <ExpenseTable expenses={expenses} isClosed={isClosed} onEdit={(expense) => setDialogExpense(expense)} onDelete={deleteExpense} />}
          </section>
          <footer className="page-footer"><span>Feito para cuidar bem do que é seu.</span><span>meusaldo <span className="footer-separator">·</span> Controle pessoal</span></footer>
        </div>
      </main>
      {dialogExpense !== undefined && <ExpenseDialog expense={dialogExpense} onClose={() => setDialogExpense(undefined)} onSave={saveExpense} busy={busy} />}
      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  );
}

function App() {
  const { ready } = useAuth();
  if (!ready) return <div className="screen-loading"><LoaderCircle className="spin" size={27} /><span>Preparando seu espaço…</span></div>;
  return <Routes>
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/cadastro" element={<AuthPage mode="register" />} />
    <Route path="/" element={<Protected><Dashboard /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

export default App;
