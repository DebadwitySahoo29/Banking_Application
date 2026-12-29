import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { createEmployeeApi, managerHandoverApi } from '../api/employeeApi'
import ConfirmModal from '../components/ConfirmModal'

function CreateEmployeePage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [managerConflict, setManagerConflict] = useState(false)
  const [pendingManagerData, setPendingManagerData] = useState(null)
  const [showHandoverConfirm, setShowHandoverConfirm] = useState(false)
  const [handoverLoading, setHandoverLoading] = useState(false)
  const [handoverError, setHandoverError] = useState('')

  const onSubmit = async (data) => {
    setServerError('')
    setSuccessMessage('')
    setManagerConflict(false)
    setLoading(true)
    try {
      const response = await createEmployeeApi(data)
      setSuccessMessage(`Employee "${response.data.name || data.name}" created successfully with role ${data.role}.`)
      reset()
    } catch (err) {
      const status = err.response?.status
      const message = err.response?.data?.error || 'Failed to create employee. Please try again.'
      if (status === 409 && data.role === 'MANAGER') {
        setManagerConflict(true)
        setPendingManagerData(data)
        setServerError(message)
      } else {
        setServerError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmHandover = async () => {
    if (!pendingManagerData) return
    setHandoverError('')
    setHandoverLoading(true)
    try {
      const response = await managerHandoverApi({
        newManagerName: pendingManagerData.name,
        newManagerEmail: pendingManagerData.email,
        newManagerPassword: pendingManagerData.password,
      })
      setShowHandoverConfirm(false)
      setManagerConflict(false)
      setPendingManagerData(null)
      setServerError('')
      setSuccessMessage(`Manager handover complete. "${response.data.name}" is now the active Manager; the previous Manager's access has been revoked.`)
      reset()
    } catch (err) {
      setHandoverError(err.response?.data?.error || 'Manager handover failed.')
    } finally {
      setHandoverLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-heading text-xl font-bold text-text mb-1">Create Employee</h1>
      <p className="text-text-muted text-sm mb-6">Create login credentials for a new Clerk or Manager. Only Admins can do this.</p>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Full Name</label>
            <input type="text" {...register('name', { required: 'Name is required' })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="e.g. Priya Sharma" />
            {errors.name && <p className="text-danger text-xs mt-1.5">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Email</label>
            <input type="email" {...register('email', { required: 'Email is required' })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="employee@bank.com" />
            {errors.email && <p className="text-danger text-xs mt-1.5">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Password</label>
            <input type="password" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Password must be at least 6 characters' } })} className="field w-full px-3.5 py-2.5 text-sm" placeholder="••••••••" />
            {errors.password && <p className="text-danger text-xs mt-1.5">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1.5">Role</label>
            <select {...register('role', { required: 'Role is required' })} className="field w-full px-3.5 py-2.5 text-sm" defaultValue="">
              <option value="" disabled>Select a role</option>
              <option value="CLERK">Clerk</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
            {errors.role && <p className="text-danger text-xs mt-1.5">{errors.role.message}</p>}
          </div>

          {serverError && (
            <div className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">
              <p>{serverError}</p>
              {managerConflict && (
                <button type="button" onClick={() => setShowHandoverConfirm(true)} className="mt-2 text-sm font-semibold text-danger underline hover:opacity-80">
                  Replace current Manager instead →
                </button>
              )}
            </div>
          )}

          {successMessage && <p className="text-success text-sm bg-success-bg rounded-lg px-3 py-2">{successMessage}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
            {loading ? 'Creating...' : 'Create Employee'}
          </button>
        </form>
      </div>

      {showHandoverConfirm && (
        <ConfirmModal
          title="Replace the current Manager?"
          message="This will deactivate the current active Manager and replace them with the new details you just entered. Their login access will be revoked immediately, even if they are currently logged in. This cannot be undone from this screen."
          confirmLabel="Yes, replace Manager"
          loading={handoverLoading}
          onCancel={() => { setShowHandoverConfirm(false); setHandoverError('') }}
          onConfirm={handleConfirmHandover}
        />
      )}

      {handoverError && (
        <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mt-4">{handoverError}</p>
      )}
    </div>
  )
}

export default CreateEmployeePage