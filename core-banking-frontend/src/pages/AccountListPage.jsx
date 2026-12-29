import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { getAllAccountsApi, getActiveAccountsApi, getHighBalanceAccountsApi } from '../api/accountApi'
import AccountStatusBadge from '../components/AccountStatusBadge'

function AccountListPage() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [threshold, setThreshold] = useState('')
  const navigate = useNavigate()

  const fetchAccounts = async (mode = filter, thresholdValue = threshold) => {
    setLoading(true)
    setError('')
    try {
      let response
      if (mode === 'active') response = await getActiveAccountsApi()
      else if (mode === 'high-balance') response = await getHighBalanceAccountsApi(thresholdValue || 0)
      else response = await getAllAccountsApi()
      setAccounts(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load accounts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAccounts('all') }, [])

  const handleFilterChange = (mode) => {
    setFilter(mode)
    if (mode !== 'high-balance') fetchAccounts(mode)
  }

  const handleThresholdSubmit = (e) => {
    e.preventDefault()
    fetchAccounts('high-balance', threshold)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-heading text-xl font-bold text-text">Accounts</h1>
          <p className="text-text-muted text-sm">Manage customer bank accounts</p>
        </div>
        <button onClick={() => navigate('/accounts/new')} className="btn-primary text-sm px-4 py-2.5 flex items-center gap-1.5">
          <Plus size={16} /> New Account
        </button>
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <button onClick={() => handleFilterChange('all')} className={`text-sm px-3.5 py-2 rounded-lg transition ${filter === 'all' ? 'btn-outline-active' : 'btn-outline'}`}>All</button>
        <button onClick={() => handleFilterChange('active')} className={`text-sm px-3.5 py-2 rounded-lg transition ${filter === 'active' ? 'btn-outline-active' : 'btn-outline'}`}>Active Only</button>
        <button onClick={() => setFilter('high-balance')} className={`text-sm px-3.5 py-2 rounded-lg transition ${filter === 'high-balance' ? 'btn-outline-active' : 'btn-outline'}`}>High Balance</button>

        {filter === 'high-balance' && (
          <form onSubmit={handleThresholdSubmit} className="flex items-center gap-2 ml-2">
            <input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="Threshold amount" className="field px-3.5 py-2 text-sm w-40" />
            <button type="submit" className="btn-outline text-sm px-3.5 py-2">Apply</button>
          </form>
        )}
      </div>

      {error && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left">Account Number</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Balance</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
            ) : accounts.length === 0 ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">No accounts found.</td></tr>
            ) : (
              accounts.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 text-text font-mono text-xs">{a.accountNumber}</td>
                  <td className="px-4 py-3 text-text-muted">{a.accountType}</td>
                  <td className="px-4 py-3 text-text font-semibold">₹{a.balance}</td>
                  <td className="px-4 py-3"><AccountStatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/accounts/${a.id}`)} className="text-primary hover:underline text-sm font-medium">View</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AccountListPage