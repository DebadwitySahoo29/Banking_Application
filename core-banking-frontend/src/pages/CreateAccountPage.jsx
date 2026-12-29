import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { createAccountApi } from '../api/accountApi'

function CreateAccountPage() {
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
      const payload = { customerId: Number(data.customerId), accountType: data.accountType }
      const response = await createAccountApi(payload)
      navigate(`/accounts/${response.data.id}`)
    } catch (err) {
      setServerError(err.response?.data?.error || 'Failed to create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-1">New Account</h1>
      <p className="text-text-muted text-sm mb-6">Account creation only succeeds if the customer's KYC is Approved.</p>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Customer ID</label>
            <input type="number" {...register('customerId', { required: 'Customer ID is required' })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="e.g. 1" />
            {errors.customerId && <p className="text-danger text-xs mt-1.5">{errors.customerId.message}</p>}
            <p className="text-xs text-text-muted mt-1.5">Find the Customer ID from the Customers list page.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Account Type</label>
            <select {...register('accountType', { required: 'Account type is required' })} className="field w-full px-3.5 py-2.5 text-sm" defaultValue="">
              <option value="" disabled>Select account type</option>
              <option value="SAVINGS">Savings (min balance ₹1000)</option>
              <option value="CURRENT">Current (min balance ₹5000)</option>
              <option value="SALARY">Salary (min balance ₹0)</option>
            </select>
            {errors.accountType && <p className="text-danger text-xs mt-1.5">{errors.accountType.message}</p>}
          </div>

          {serverError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateAccountPage