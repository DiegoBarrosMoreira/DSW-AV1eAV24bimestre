import { CalendarDays, Check, CircleAlert, Pencil, Trash2 } from 'lucide-react';

export const categoryLabels = {
  ALIMENTACAO: 'Alimentação', TRANSPORTE: 'Transporte', SAUDE: 'Saúde',
  EDUCACAO: 'Educação', LAZER: 'Lazer', MORADIA: 'Moradia', COMPRAS: 'Compras', OUTROS: 'Outros',
};

export const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));
export const dateLabel = (value) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));

export default function ExpenseTable({ expenses, onEdit, onDelete, isClosed }) {
  if (!expenses.length) return <div className="empty-state"><span className="empty-icon"><CalendarDays size={21} /></span><strong>Nenhuma despesa por aqui</strong><p>Quando você adicionar um gasto, ele aparecerá nesta lista.</p></div>;

  return (
    <div className="table-scroll">
      <table className="expense-table">
        <thead><tr><th>DESPESA</th><th>DATA</th><th>VALOR</th><th>SITUAÇÃO</th><th><span className="sr-only">Ações</span></th></tr></thead>
        <tbody>{expenses.map((expense) => (
          <tr key={expense.id}>
            <td><div className="expense-title"><span className={`category-icon category-${expense.category.toLowerCase()}`}>{categoryLabels[expense.category]?.slice(0, 1)}</span><span><strong>{expense.description}</strong><small>{categoryLabels[expense.category]}{expense.notes ? ` · ${expense.notes}` : ''}</small></span></div></td>
            <td className="date-cell">{dateLabel(expense.date)}</td>
            <td className="amount-cell">{money(expense.amount)}</td>
            <td><span className={`status-pill ${expense.status === 'PAID' ? 'status-paid' : 'status-pending'}`}>{expense.status === 'PAID' ? <Check size={13} /> : <CircleAlert size={13} />}{expense.status === 'PAID' ? 'Pago' : 'Pendente'}</span></td>
            <td><div className="row-actions">{isClosed ? <span className="locked-note" title="Mês encerrado">Encerrado</span> : <><button className="icon-button" aria-label={`Editar ${expense.description}`} onClick={() => onEdit(expense)}><Pencil size={15} /></button><button className="icon-button danger-icon" aria-label={`Excluir ${expense.description}`} onClick={() => onDelete(expense)}><Trash2 size={15} /></button></>}</div></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
