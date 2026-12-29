import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { transferApi } from '../api/transactionApi'
import TransactionTable from '../components/TransactionTable'

function TransferPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const [serverError, setServerError] = useState('')
  const [resultTransactions, setResultTransactions] = useState(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    setServerError('')
    setResultTransactions(null)
    setLoading(true)

    const payload = {
      fromAccountNumber: data.fromAccountNumber,
      toAccountNumber: data.toAccountNumber,
      amount: Number(data.amount),
      remarks: data.remarks,
    }

    try {
      const response = await transferApi(payload)
      setResultTransactions(response.data)
      reset()
    } catch (err) {
      setServerError(err.response?.data?.error || 'Transfer failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-1">Transfer Funds</h1>
      <p className="text-text-muted text-sm mb-6">Move money between two accounts.</p>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">From Account Number</label>
            <input
              type="text"
              {...register('fromAccountNumber', { required: 'Source account is required' })}
              className="field w-full px-3.5 py-2.5 text-sm font-mono"
              placeholder="e.g. 123456789012"
            />
            {errors.fromAccountNumber && <p className="text-danger text-xs mt-1.5">{errors.fromAccountNumber.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">To Account Number</label>
            <input
              type="text"
              {...register('toAccountNumber', { required: 'Destination account is required' })}
              className="field w-full px-3.5 py-2.5 text-sm font-mono"
              placeholder="e.g. 987654321098"
            />
            {errors.toAccountNumber && <p className="text-danger text-xs mt-1.5">{errors.toAccountNumber.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Amount</label>
            <input
              type="number"
              step="0.01"
              {...register('amount', {
                required: 'Amount is required',
                min: { value: 0.01, message: 'Amount must be greater than 0' },
              })}
              className="field w-full px-3.5 py-2.5 text-sm"
              placeholder="0.00"
            />
            {errors.amount && <p className="text-danger text-xs mt-1.5">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">
              Remarks <span className="text-text-muted font-normal">(optional)</span>
            </label>
            <input type="text" {...register('remarks')} className="field w-full px-3.5 py-2.5 text-sm" placeholder="e.g. Rent payment" />
          </div>

          {serverError && (
            <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Transferring...' : 'Transfer Funds'}
          </button>
        </form>
      </div>

      {resultTransactions && (
        <div className="mt-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-2">Transfer Complete</h2>
          <TransactionTable transactions={resultTransactions} loading={false} />
        </div>
      )}
    </div>
  )
}

export default TransferPage