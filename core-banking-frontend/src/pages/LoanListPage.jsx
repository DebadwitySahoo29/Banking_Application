import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Plus } from 'lucide-react'
import { getAllLoansApi, getLoansByStatusApi } from '../api/loanApi'
import LoanStatusBadge from '../components/LoanStatusBadge'

function LoanListPage() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()
  const { role } = useSelector((state) => state.auth)
  const canFilterByStatus = role === 'MANAGER' || role === 'ADMIN'

  const fetchLoans = async (mode = filter) => {
    setLoading(true)
    setError('')
    try {
      const response = mode === 'all' ? await getAllLoansApi() : await getLoansByStatusApi(mode)
      setLoans(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load loans.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLoans('all') }, [])

  const handleFilterChange = (mode) => { setFilter(mode); fetchLoans(mode) }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-heading text-xl font-bold text-text">Loans</h1>
          <p className="text-text-muted text-sm">Track and review loan applications</p>
        </div>
        <button onClick={() => navigate('/loans/new')} className="btn-primary text-sm px-4 py-2.5 flex items-center gap-1.5">
          <Plus size={16} /> Apply for Loan
        </button>
      </div>

      {canFilterByStatus && (
        <div className="flex items-center gap-2 mb-4">
          {['all', 'PENDING', 'APPROVED', 'REJECTED'].map((s) => (
            <button key={s} onClick={() => handleFilterChange(s)} className={`text-sm px-3.5 py-2 rounded-lg transition ${filter === s ? 'btn-outline-active' : 'btn-outline'}`}>
              {s === 'all' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left">Customer ID</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Principal</th>
              <th className="px-4 py-3 text-left">EMI</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
            ) : loans.length === 0 ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-text-muted">No loans found.</td></tr>
            ) : (
              loans.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-text-muted">{l.customerId}</td>
                  <td className="px-4 py-3 text-text-muted">{l.loanType}</td>
                  <td className="px-4 py-3 text-text font-semibold">₹{l.principalAmount}</td>
                  <td className="px-4 py-3 text-text font-semibold">₹{l.emiAmount}</td>
                  <td className="px-4 py-3"><LoanStatusBadge status={l.status} /></td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/loans/${l.id}`)} className="text-primary hover:underline text-sm font-medium">View</button>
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

export default LoanListPage