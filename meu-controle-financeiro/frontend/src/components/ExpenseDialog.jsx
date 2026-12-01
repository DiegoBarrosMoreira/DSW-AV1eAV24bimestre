import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const categories = [
  ['ALIMENTACAO', 'Alimentação'], ['TRANSPORTE', 'Transporte'], ['SAUDE', 'Saúde'],
  ['EDUCACAO', 'Educação'], ['LAZER', 'Lazer'], ['MORADIA', 'Moradia'],
  ['COMPRAS', 'Compras'], ['OUTROS', 'Outros'],
];

const today = new Date().toISOString().slice(0, 10);

export default function ExpenseDialog({ expense, onClose, onSave, busy }) {
  const [form, setForm] = useState({
    description: '', amount: '', category: 'ALIMENTACAO', date: today,
    status: 'PENDING', notes: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) setForm({
      description: expense.description,
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date.slice(0, 10),
      status: expense.status,
      notes: expense.notes || '',
    });
  }, [expense]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!Number(form.amount) || Number(form.amount) <= 0) return setError('Digite um valor maior que zero.');
    try {
      await onSave({ ...form, amount: Number(form.amount), notes: form.notes.trim() || null });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="expense-dialog-title">
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">SEU DINHEIRO, SOB CONTROLE</p>
            <h2 id="expense-dialog-title">{expense ? 'Editar despesa' : 'Nova despesa'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Fechar" onClick={onClose}><X size={19} /></button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <label>Descrição<input autoFocus required maxLength="120" value={form.description} onChange={set('description')} placeholder="Ex.: Mercado da semana" /></label>
          <div className="form-row">
            <label>Valor (R$)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={set('amount')} placeholder="0,00" /></label>
            <label>Data<input required type="date" value={form.date} onChange={set('date')} /></label>
          </div>
          <div className="form-row">
            <label>Categoria<select value={form.category} onChange={set('category')}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label>Situação<select value={form.status} onChange={set('status')}><option value="PENDING">Pendente</option><option value="PAID">Pago</option></select></label>
          </div>
          <label>Observações <span className="optional">(opcional)</span><textarea rows="3" maxLength="1000" value={form.notes} onChange={set('notes')} placeholder="Algum detalhe que queira guardar?" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancelar</button>
            <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : expense ? 'Salvar alterações' : 'Adicionar despesa'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
