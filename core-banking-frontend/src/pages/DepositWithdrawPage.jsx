import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { depositApi, withdrawApi } from '../api/transactionApi'

function DepositWithdrawPage() {
  const [searchParams] = useSearchParams()
  const initialMode = searchParams.get('mode') === 'withdraw' ? 'withdraw' : 'deposit'
  const [txnMode, setTxnMode] = useState(initialMode)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    setServerError('')
    setSuccessMessage('')
    setLoading(true)

    const payload = {
      accountId: Number(data.accountId),
      amount: Number(data.amount),
      mode: data.mode,
      remarks: data.remarks,
    }

    try {
      const apiCall = txnMode === 'deposit' ? depositApi : withdrawApi
      await apiCall(payload)
      setSuccessMessage(
        `${txnMode === 'deposit' ? 'Deposit' : 'Withdrawal'} of ₹${payload.amount} successful.`
      )
      reset()
    } catch (err) {
      setServerError(
        err.response?.data?.error ||
          `Failed to process ${txnMode === 'deposit' ? 'deposit' : 'withdrawal'}.`
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-1">
        {txnMode === 'deposit' ? 'Deposit' : 'Withdraw'}
      </h1>
      <p className="text-text-muted text-sm mb-6">Move funds into or out of a customer account.</p>

      <div className="flex gap-2 mb-5 border-b border-border">
        <button
          onClick={() => { setTxnMode('deposit'); setServerError(''); setSuccessMessage('') }}
          className={`text-sm px-4 py-2.5 border-b-2 transition ${
            txnMode === 'deposit'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Deposit
        </button>
        <button
          onClick={() => { setTxnMode('withdraw'); setServerError(''); setSuccessMessage('') }}
          className={`text-sm px-4 py-2.5 border-b-2 transition ${
            txnMode === 'withdraw'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Withdraw
        </button>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Account ID</label>
            <input
              type="number"
              {...register('accountId', { required: 'Account ID is required' })}
              className="field w-full px-3.5 py-2.5 text-sm"
              placeholder="e.g. 1"
            />
            {errors.accountId && <p className="text-danger text-xs mt-1.5">{errors.accountId.message}</p>}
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
            <label className="block text-sm font-medium text-text mb-1.5">Mode</label>
            <select
              {...register('mode', { required: 'Mode is required' })}
              className="field w-full px-3.5 py-2.5 text-sm"
              defaultValue=""
            >
              <option value="" disabled>Select mode</option>
              <option value="CASH">Cash</option>
              <option value="CHEQUE">Cheque</option>
            </select>
            {errors.mode && <p className="text-danger text-xs mt-1.5">{errors.mode.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">
              Remarks <span className="text-text-muted font-normal">(optional)</span>
            </label>
            <input
              type="text"
              {...register('remarks')}
              className="field w-full px-3.5 py-2.5 text-sm"
              placeholder="e.g. Salary deposit for March"
            />
          </div>

          {serverError && (
            <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>
          )}
          {successMessage && (
            <p className="text-success text-sm bg-success-bg rounded-lg px-3 py-2">{successMessage}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Processing...' : txnMode === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default DepositWithdrawPage