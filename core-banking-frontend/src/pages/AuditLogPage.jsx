import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  getAllAuditLogsApi, getAuditLogsByEntityApi, getAuditLogsByEmployeeApi,
  getAuditLogsByActionApi, getAuditLogsByDateRangeApi,
} from '../api/auditLogApi'

function AuditLogPage() {
  const { register, handleSubmit } = useForm()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterMode, setFilterMode] = useState('all')

  const fetchAllLogs = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAllAuditLogsApi()
      setLogs(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load audit logs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAllLogs() }, [])

  const handleFilterSubmit = async (data) => {
    setError('')
    setLoading(true)
    try {
      let response
      if (filterMode === 'entity') response = await getAuditLogsByEntityApi(data.entityType, data.entityId)
      else if (filterMode === 'employee') response = await getAuditLogsByEmployeeApi(data.employeeId)
      else if (filterMode === 'action') response = await getAuditLogsByActionApi(data.action)
      else if (filterMode === 'date-range') response = await getAuditLogsByDateRangeApi(data.from, data.to)
      setLogs(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load audit logs.')
      setLogs([])
    } finally {
      setLoading(false)
    }
  }

  const handleModeChange = (mode) => {
    setFilterMode(mode)
    setError('')
    if (mode === 'all') fetchAllLogs()
  }

  return (
    <div>
      <h1 className="font-heading text-xl font-bold text-text mb-1">Audit Log</h1>
      <p className="text-text-muted text-sm mb-6">Read-only record of all system actions.</p>

      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { key: 'all', label: 'All Logs' },
          { key: 'entity', label: 'By Entity' },
          { key: 'employee', label: 'By Employee' },
          { key: 'action', label: 'By Action' },
          { key: 'date-range', label: 'By Date Range' },
        ].map((opt) => (
          <button key={opt.key} onClick={() => handleModeChange(opt.key)} className={`text-sm px-3.5 py-2 rounded-lg transition ${filterMode === opt.key ? 'btn-outline-active' : 'btn-outline'}`}>
            {opt.label}
          </button>
        ))}
      </div>

      {filterMode !== 'all' && (
        <form onSubmit={handleSubmit(handleFilterSubmit)} className="card p-5 mb-6 flex flex-wrap items-end gap-4">
          {filterMode === 'entity' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Entity Type</label>
                <input type="text" {...register('entityType', { required: true })} placeholder="e.g. CUSTOMER, ACCOUNT, LOAN" className="field px-3.5 py-2 text-sm w-48" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Entity ID</label>
                <input type="number" {...register('entityId', { required: true })} className="field px-3.5 py-2 text-sm w-32" />
              </div>
            </>
          )}

          {filterMode === 'employee' && (
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Employee ID</label>
              <input type="number" {...register('employeeId', { required: true })} className="field px-3.5 py-2 text-sm w-32" />
            </div>
          )}

          {filterMode === 'action' && (
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Action</label>
              <input type="text" {...register('action', { required: true })} placeholder="e.g. CREATE, APPROVE, REJECT, FREEZE" className="field px-3.5 py-2 text-sm w-56" />
            </div>
          )}

          {filterMode === 'date-range' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">From</label>
                <input type="datetime-local" {...register('from', { required: true })} className="field px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">To</label>
                <input type="datetime-local" {...register('to', { required: true })} className="field px-3.5 py-2 text-sm" />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary text-sm px-4 py-2">Filter</button>
        </form>
      )}

      {error && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left">Timestamp</th>
              <th className="px-4 py-3 text-left">Action</th>
              <th className="px-4 py-3 text-left">Entity Type</th>
              <th className="px-4 py-3 text-left">Entity ID</th>
              <th className="px-4 py-3 text-left">Performed By</th>
              <th className="px-4 py-3 text-left">Description</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-text-muted">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-text-muted">No audit logs found.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-text-muted text-xs whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3"><span className="badge badge-info">{log.action}</span></td>
                  <td className="px-4 py-3 text-text-muted">{log.entityType}</td>
                  <td className="px-4 py-3 text-text-muted">{log.entityId}</td>
                  <td className="px-4 py-3 text-text">{log.performedByName}</td>
                  <td className="px-4 py-3 text-text-muted">{log.description}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AuditLogPage