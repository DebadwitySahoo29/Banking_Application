import { useEffect, useState } from 'react'
import { getLoanPaymentHistoryApi } from '../api/loanPaymentApi'
import PaymentStatusBadge from './PaymentStatusBadge'

function LoanPaymentHistory({ loanId, refreshKey }) {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await getLoanPaymentHistoryApi(loanId)
        setPayments(response.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load payment history.')
      } finally {
        setLoading(false)
      }
    }
    fetchHistory()
  }, [loanId, refreshKey])

  return (
    <div className="table-wrap">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">Amount</th>
            <th className="px-4 py-3 text-left">Payment ID</th>
            <th className="px-4 py-3 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="4" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
          ) : error ? (
            <tr><td colSpan="4" className="px-4 py-6 text-center text-danger">{error}</td></tr>
          ) : payments.length === 0 ? (
            <tr><td colSpan="4" className="px-4 py-6 text-center text-text-muted">No payments made yet.</td></tr>
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-text-muted text-xs">
                  {p.paidAt ? new Date(p.paidAt).toLocaleString() : (p.createdAt ? new Date(p.createdAt).toLocaleString() : '—')}
                </td>
                <td className="px-4 py-3 text-text font-semibold">₹{p.amount}</td>
                <td className="px-4 py-3 text-text-muted font-mono text-xs">{p.razorpayPaymentId || '—'}</td>
                <td className="px-4 py-3"><PaymentStatusBadge status={p.status} /></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default LoanPaymentHistory