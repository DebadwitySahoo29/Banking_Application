import TransactionTypeBadge from './TransactionTypeBadge'

function TransactionTable({ transactions, loading }) {
  return (
    <div className="table-wrap">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">Type</th>
            <th className="px-4 py-3 text-left">Mode</th>
            <th className="px-4 py-3 text-left">Amount</th>
            <th className="px-4 py-3 text-left">Remarks</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
          ) : transactions.length === 0 ? (
            <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">No transactions found.</td></tr>
          ) : (
            transactions.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 text-text-muted text-xs">
                  {t.timestamp ? new Date(t.timestamp).toLocaleString() : '—'}
                </td>
                <td className="px-4 py-3"><TransactionTypeBadge type={t.transactionType} /></td>
                <td className="px-4 py-3 text-text-muted">{t.mode || '—'}</td>
                <td className="px-4 py-3 text-text font-semibold">₹{t.amount}</td>
                <td className="px-4 py-3 text-text-muted">{t.remarks || '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default TransactionTable