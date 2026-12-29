import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  getTransactionHistoryApi, getMiniStatementApi, getStatementApi, getTransactionsByTypeApi,
} from '../api/transactionApi'
import TransactionTable from '../components/TransactionTable'

function TransactionHistoryPage() {
  const { register, handleSubmit } = useForm()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('full')

  const handleLookup = async (data) => {
    setError('')
    setLoading(true)
    try {
      let response
      if (viewMode === 'mini') response = await getMiniStatementApi(data.accountId)
      else if (viewMode === 'statement') response = await getStatementApi(data.accountId, data.from, data.to)
      else if (viewMode === 'type') response = await getTransactionsByTypeApi(data.accountId, data.type)
      else response = await getTransactionHistoryApi(data.accountId)
      setTransactions(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load transactions.')
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const modes = [
    { key: 'full', label: 'Full History' },
    { key: 'mini', label: 'Mini Statement' },
    { key: 'statement', label: 'Date Range' },
    { key: 'type', label: 'By Type' },
  ]

  return (
    <div>
      <h1 className="font-heading text-xl font-bold text-text mb-1">Transaction History</h1>
      <p className="text-text-muted text-sm mb-6">Look up transaction records for any account.</p>

      <div className="flex gap-2 mb-4">
        {modes.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setViewMode(opt.key)}
            className={`text-sm px-3.5 py-2 rounded-lg transition ${viewMode === opt.key ? 'btn-outline-active' : 'btn-outline'}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(handleLookup)} className="card p-5 mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Account ID</label>
          <input type="number" {...register('accountId', { required: true })} className="field px-3.5 py-2 text-sm w-32" />
        </div>

        {viewMode === 'statement' && (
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

        {viewMode === 'type' && (
          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">Type</label>
            <select {...register('type', { required: true })} className="field px-3.5 py-2 text-sm">
              <option value="DEPOSIT">Deposit</option>
              <option value="WITHDRAWAL">Withdrawal</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </div>
        )}

        <button type="submit" className="btn-primary text-sm px-4 py-2">Load</button>
      </form>

      {error && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{error}</p>}

      <TransactionTable transactions={transactions} loading={loading} />
    </div>
  )
}

export default TransactionHistoryPage