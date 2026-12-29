import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getLoanByIdApi, approveLoanApi, rejectLoanApi } from '../api/loanApi'
import LoanStatusBadge from '../components/LoanStatusBadge'
import EmiPaymentButton from '../components/EmiPaymentButton'
import LoanPaymentHistory from '../components/LoanPaymentHistory'

function LoanDetailPage() {
  const { id } = useParams()
  const { role } = useSelector((state) => state.auth)

  const [loan, setLoan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [paymentRefreshKey, setPaymentRefreshKey] = useState(0)

  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const canReview = role === 'MANAGER' || role === 'ADMIN'

  const fetchLoan = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getLoanByIdApi(id)
      setLoan(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load loan.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLoan() }, [id])

  const handleApprove = async () => {
    setActionError('')
    setActionLoading(true)
    try {
      await approveLoanApi(id)
      fetchLoan()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to approve loan.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (e) => {
    e.preventDefault()
    if (!rejectionReason.trim()) { setActionError('Rejection reason is required.'); return }
    setActionError('')
    setActionLoading(true)
    try {
      await rejectLoanApi(id, rejectionReason)
      setShowRejectForm(false)
      setRejectionReason('')
      fetchLoan()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to reject loan.')
    } finally {
      setActionLoading(false)
    }
  }

  const handlePaymentSuccess = () => {
    fetchLoan() // refresh emisPaid / status (may have flipped to CLOSED)
    setPaymentRefreshKey((k) => k + 1) // refresh payment history table
  }

  if (loading) return <p className="text-text-muted text-sm">Loading...</p>
  if (error) return <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 inline-block">{error}</p>
  if (!loan) return null

    const emisPaid = loan.emisPaid ?? loan.numberOfEmisPaid ?? loan.paidEmis ?? loan.emiPaid ?? 0
  const progressPercent = loan.tenureMonths ? Math.min(100, (emisPaid / loan.tenureMonths) * 100) : 0
  const canPayEmi = loan.status === 'APPROVED'

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="font-heading text-xl font-bold text-text">{loan.loanType} Loan</h1>
          <LoanStatusBadge status={loan.status} />
        </div>
        <p className="text-sm text-text-muted">Loan ID: {loan.id} · Customer ID: {loan.customerId}</p>
      </div>

      <div className="card p-6 grid grid-cols-2 gap-5 text-sm">
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Principal Amount</p><p className="text-text">₹{loan.principalAmount}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Annual Interest Rate</p><p className="text-text">{loan.annualInterestRate}%</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Tenure</p><p className="text-text">{loan.tenureMonths} months</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Monthly EMI</p><p className="text-primary text-lg font-bold">₹{loan.emiAmount}</p></div>
        <div className="col-span-2 pt-3 border-t border-border"><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Total Payable</p><p className="text-primary text-lg font-bold">₹{loan.totalPayable}</p></div>
      </div>

      {/* EMI Payment section — only for APPROVED / CLOSED loans */}
      {(loan.status === 'APPROVED' || loan.status === 'CLOSED') && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-sm font-heading font-semibold text-text">EMI Repayment Progress</h2>
            <span className="text-sm text-text-muted font-medium">
              {emisPaid} of {loan.tenureMonths} EMIs paid
            </span>
          </div>
          <div className="w-full h-2 bg-border rounded-full overflow-hidden mb-5">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {canPayEmi ? (
            <EmiPaymentButton loanId={loan.id} onPaymentSuccess={handlePaymentSuccess} />
          ) : (
            <p className="text-success text-sm bg-success-bg rounded-lg px-3 py-2 inline-block">
              This loan has been fully repaid.
            </p>
          )}
        </div>
      )}

      {/* Payment history — visible whenever the loan has ever been payable */}
      {(loan.status === 'APPROVED' || loan.status === 'CLOSED') && (
        <div>
          <h2 className="text-sm font-heading font-semibold text-text mb-3">Payment History</h2>
          <LoanPaymentHistory loanId={loan.id} refreshKey={paymentRefreshKey} />
        </div>
      )}

      {canReview && loan.status === 'PENDING' && (
        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Review Loan</h2>

          {actionError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{actionError}</p>}

          <div className="flex gap-3">
            <button onClick={handleApprove} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-success text-white hover:opacity-90 transition disabled:opacity-60">
              Approve Loan
            </button>
            <button onClick={() => setShowRejectForm(!showRejectForm)} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-danger-bg text-danger hover:opacity-80 transition">
              Reject Loan
            </button>
          </div>

          {showRejectForm && (
            <form onSubmit={handleReject} className="mt-4 space-y-3">
              <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Reason for rejection..." rows={2} className="field w-full px-3.5 py-2.5 text-sm" />
              <button type="submit" disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-danger text-white hover:opacity-90 transition disabled:opacity-60">
                {actionLoading ? 'Submitting...' : 'Confirm Rejection'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default LoanDetailPage