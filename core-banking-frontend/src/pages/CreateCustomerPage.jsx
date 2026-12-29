import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { createCustomerApi } from '../api/customerApi'

function CreateCustomerPage() {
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
      const response = await createCustomerApi(data)
      navigate(`/customers/${response.data.id}`)
    } catch (err) {
      setServerError(err.response?.data?.error || 'Failed to create customer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-6">New Customer</h1>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Full Name</label>
            <input type="text" {...register('fullName', { required: 'Full name is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.fullName && <p className="text-danger text-xs mt-1.5">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Phone Number</label>
            <input type="text" {...register('phoneNumber', { required: 'Phone number is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.phoneNumber && <p className="text-danger text-xs mt-1.5">{errors.phoneNumber.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Email</label>
            <input type="email" {...register('email', { required: 'Email is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.email && <p className="text-danger text-xs mt-1.5">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Address</label>
            <textarea {...register('address', { required: 'Address is required' })} rows={2} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.address && <p className="text-danger text-xs mt-1.5">{errors.address.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Date of Birth</label>
            <input type="date" {...register('dateOfBirth', { required: 'Date of birth is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.dateOfBirth && <p className="text-danger text-xs mt-1.5">{errors.dateOfBirth.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Occupation</label>
            <input type="text" {...register('occupation', { required: 'Occupation is required' })} className="field w-full px-3.5 py-2.5 text-sm" />
            {errors.occupation && <p className="text-danger text-xs mt-1.5">{errors.occupation.message}</p>}
          </div>

          {serverError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Creating...' : 'Create Customer'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateCustomerPage