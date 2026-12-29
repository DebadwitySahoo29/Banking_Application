import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus } from 'lucide-react'
import { getAllCustomersApi, searchCustomersApi } from '../api/customerApi'

function statusBadgeClass(status) {
  const map = {
    PENDING: 'badge-neutral',
    UNDER_REVIEW: 'badge-warning',
    APPROVED: 'badge-success',
    REJECTED: 'badge-danger',
  }
  return map[status] || 'badge-neutral'
}

function CustomerListPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  const fetchCustomers = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAllCustomersApi()
      setCustomers(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCustomers() }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchTerm.trim()) { fetchCustomers(); return }
    setLoading(true)
    setError('')
    try {
      const response = await searchCustomersApi(searchTerm)
      setCustomers(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-heading text-xl font-bold text-text">Customers</h1>
          <p className="text-text-muted text-sm">Manage and identify bank customers</p>
        </div>
        <button onClick={() => navigate('/customers/new')} className="btn-primary text-sm px-4 py-2.5 flex items-center gap-1.5">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="card p-4 mb-4 flex gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customers..."
            className="field w-full pl-9 pr-3 py-2 text-sm"
          />
        </form>
        <button onClick={handleSearch} className="btn-outline text-sm px-4 py-2">Search</button>
      </div>

      {error && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left">Customer ID</th>
              <th className="px-4 py-3 text-left">Full Name</th>
              <th className="px-4 py-3 text-left">Phone Number</th>
              <th className="px-4 py-3 text-left">KYC Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-text-muted">No customers found.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 text-text-muted font-mono text-xs">CUST{String(c.id).padStart(4, '0')}</td>
                  <td className="px-4 py-3 text-text font-medium">{c.fullName}</td>
                  <td className="px-4 py-3 text-text-muted">{c.phoneNumber}</td>
                  <td className="px-4 py-3"><span className={`badge ${statusBadgeClass(c.kycStatus)}`}>{c.kycStatus}</span></td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/customers/${c.id}`)} className="text-primary hover:underline text-sm font-medium">
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex justify-between items-center px-4 py-3 border-t border-border text-xs text-text-muted">
          <span>Showing {customers.length} of {customers.length} entries</span>
        </div>
      </div>
    </div>
  )
}

export default CustomerListPage