import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getAccountByIdApi, freezeAccountApi, unfreezeAccountApi, closeAccountApi } from '../api/accountApi'
import AccountStatusBadge from '../components/AccountStatusBadge'

function AccountDetailPage() {
  const { id } = useParams()
  const { role } = useSelector((state) => state.auth)

  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [freezeReason, setFreezeReason] = useState('')
  const [showFreezeForm, setShowFreezeForm] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const canManage = role === 'MANAGER' || role === 'ADMIN'

  const fetchAccount = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAccountByIdApi(id)
      setAccount(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load account.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAccount() }, [id])

  const handleFreeze = async (e) => {
    e.preventDefault()
    if (!freezeReason.trim()) { setActionError('Reason is required to freeze an account.'); return }
    setActionError('')
    setActionLoading(true)
    try {
      await freezeAccountApi(id, freezeReason)
      setShowFreezeForm(false)
      setFreezeReason('')
      fetchAccount()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to freeze account.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleUnfreeze = async () => {
    setActionError('')
    setActionLoading(true)
    try {
      await unfreezeAccountApi(id)
      fetchAccount()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to unfreeze account.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleClose = async () => {
    setActionError('')
    setActionLoading(true)
    try {
      await closeAccountApi(id)
      fetchAccount()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to close account.')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <p className="text-text-muted text-sm">Loading...</p>
  if (error) return <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 inline-block">{error}</p>
  if (!account) return null

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="font-heading text-xl font-bold text-text font-mono">{account.accountNumber}</h1>
          <AccountStatusBadge status={account.status} />
        </div>
        <p className="text-sm text-text-muted">Account ID: {account.id}</p>
      </div>

      <div className="card p-6 grid grid-cols-2 gap-5 text-sm">
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Account Type</p><p className="text-text">{account.accountType}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Balance</p><p className="text-primary text-lg font-bold">₹{account.balance}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Customer ID</p><p className="text-text">{account.customerId}</p></div>
      </div>

      {canManage && account.status !== 'CLOSED' && (
        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Manage Account</h2>

          {actionError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{actionError}</p>}

          <div className="flex gap-3 flex-wrap">
            {account.status === 'ACTIVE' && (
              <button onClick={() => setShowFreezeForm(!showFreezeForm)} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-warning-bg text-warning hover:opacity-80 transition">
                Freeze Account
              </button>
            )}
            {account.status === 'FROZEN' && (
              <button onClick={handleUnfreeze} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-success-bg text-success hover:opacity-80 transition">
                Unfreeze Account
              </button>
            )}
            <button onClick={handleClose} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-danger-bg text-danger hover:opacity-80 transition">
              Close Account
            </button>
          </div>
          <p className="text-xs text-text-muted mt-2">Closing only succeeds if the account balance is exactly ₹0.</p>

          {showFreezeForm && (
            <form onSubmit={handleFreeze} className="mt-4 space-y-3">
              <textarea value={freezeReason} onChange={(e) => setFreezeReason(e.target.value)} placeholder="Reason for freezing this account..." rows={2} className="field w-full px-3.5 py-2.5 text-sm" />
              <button type="submit" disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-warning text-white hover:opacity-90 transition disabled:opacity-60">
                {actionLoading ? 'Submitting...' : 'Confirm Freeze'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default AccountDetailPage