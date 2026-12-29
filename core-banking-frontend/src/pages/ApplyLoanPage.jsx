import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { applyLoanApi } from '../api/loanApi'

function ApplyLoanPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (data) => {
    setServerError('')
    setLoading(true)
    try {
      const payload = {
        customerId: Number(data.customerId),
        loanType: data.loanType,
        principalAmount: Number(data.principalAmount),
        annualInterestRate: Number(data.annualInterestRate),
        tenureMonths: Number(data.tenureMonths),
      }
      const response = await applyLoanApi(payload)
      navigate(`/loans/${response.data.id}`)
    } catch (err) {
      setServerError(err.response?.data?.error || 'Loan application failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-1">Apply for Loan</h1>
      <p className="text-text-muted text-sm mb-6">Loan application only succeeds if the customer's KYC is Approved.</p>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Customer ID</label>
            <input type="number" {...register('customerId', { required: 'Customer ID is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.customerId && <p className="text-danger text-xs mt-1.5">{errors.customerId.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Loan Type</label>
            <select {...register('loanType', { required: 'Loan type is required' })} className="field w-full px-3.5 py-2.5 text-sm" defaultValue="">
              <option value="" disabled>Select loan type</option>
              <option value="PERSONAL">Personal</option>
              <option value="HOME">Home</option>
              <option value="EDUCATION">Education</option>
            </select>
            {errors.loanType && <p className="text-danger text-xs mt-1.5">{errors.loanType.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Principal Amount</label>
            <input type="number" step="0.01" {...register('principalAmount', { required: 'Principal amount is required', min: { value: 1, message: 'Must be greater than 0' } })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.principalAmount && <p className="text-danger text-xs mt-1.5">{errors.principalAmount.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Annual Interest Rate (%)</label>
            <input type="number" step="0.01" {...register('annualInterestRate', { required: 'Interest rate is required', min: { value: 0, message: 'Cannot be negative' } })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="e.g. 8.5" />
            {errors.annualInterestRate && <p className="text-danger text-xs mt-1.5">{errors.annualInterestRate.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Tenure (Months)</label>
            <input type="number" {...register('tenureMonths', { required: 'Tenure is required', min: { value: 1, message: 'Must be at least 1 month' } })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="e.g. 12" />
            {errors.tenureMonths && <p className="text-danger text-xs mt-1.5">{errors.tenureMonths.message}</p>}
          </div>

          {serverError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Submitting...' : 'Apply for Loan'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ApplyLoanPage