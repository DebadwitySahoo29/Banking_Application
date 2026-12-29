import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  getCustomerByIdApi, uploadKycApi, approveKycApi, rejectKycApi,
} from '../api/customerApi'
import KycStatusBadge from '../components/KycStatusBadge'

function CustomerDetailPage() {
  const { id } = useParams()
  const { role } = useSelector((state) => state.auth)

  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [documentType, setDocumentType] = useState('AADHAAR')
  const [documentNumber, setDocumentNumber] = useState('')
  const [file, setFile] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')
  const [uploading, setUploading] = useState(false)

  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const fetchCustomer = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getCustomerByIdApi(id)
      setCustomer(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load customer.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCustomer() }, [id])

  const handleKycUpload = async (e) => {
    e.preventDefault()
    setUploadError('')
    setUploadSuccess('')
    if (!file) { setUploadError('Please select a file to upload.'); return }
    if (!documentNumber.trim()) { setUploadError('Document number is required.'); return }

    const formData = new FormData()
    formData.append('documentType', documentType)
    formData.append('documentNumber', documentNumber)
    formData.append('file', file)

    setUploading(true)
    try {
      await uploadKycApi(id, formData)
      setUploadSuccess('KYC document uploaded successfully.')
      setDocumentNumber('')
      setFile(null)
      fetchCustomer()
    } catch (err) {
      setUploadError(err.response?.data?.error || 'KYC upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleApprove = async () => {
    setActionError('')
    setActionLoading(true)
    try {
      await approveKycApi(id)
      fetchCustomer()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to approve KYC.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (e) => {
    e.preventDefault()
    if (!rejectionReason.trim()) { setActionError('Rejection reason is required.'); return }
    setActionError('')
    setActionLoading(true)
    try {
      await rejectKycApi(id, rejectionReason)
      setShowRejectForm(false)
      setRejectionReason('')
      fetchCustomer()
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to reject KYC.')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <p className="text-text-muted text-sm">Loading...</p>
  if (error) return <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 inline-block">{error}</p>
  if (!customer) return null

  const canReviewKyc = role === 'MANAGER' || role === 'ADMIN'
  const kycReviewable = customer.kycStatus === 'PENDING' || customer.kycStatus === 'UNDER_REVIEW'

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="font-heading text-xl font-bold text-text">{customer.fullName}</h1>
          <KycStatusBadge status={customer.kycStatus} />
        </div>
        <p className="text-sm text-text-muted">Customer ID: {customer.id}</p>
        <Link to="/accounts/new" className="text-sm text-primary hover:underline mt-1 inline-block font-medium">
          + Open an account for this customer
        </Link>
      </div>

      <div className="card p-6 grid grid-cols-2 gap-5 text-sm">
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Email</p><p className="text-text">{customer.email}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Phone</p><p className="text-text">{customer.phoneNumber}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Date of Birth</p><p className="text-text">{customer.dateOfBirth}</p></div>
        <div><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Occupation</p><p className="text-text">{customer.occupation}</p></div>
        <div className="col-span-2"><p className="text-text-muted text-xs uppercase tracking-wide font-semibold mb-1">Address</p><p className="text-text">{customer.address}</p></div>
      </div>

      {customer.kycStatus !== 'APPROVED' && (
        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Upload KYC Document</h2>
          <form onSubmit={handleKycUpload} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-text mb-1.5">Document Type</label>
                <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} className="field w-full px-3.5 py-2.5 text-sm">
                  <option value="AADHAAR">Aadhaar</option>
                  <option value="PAN">PAN</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-text mb-1.5">Document Number</label>
                <input type="text" value={documentNumber} onChange={(e) => setDocumentNumber(e.target.value)} className="field w-full px-3.5 py-2.5 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">File</label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-sm text-text-muted file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
            </div>

            {uploadError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{uploadError}</p>}
            {uploadSuccess && <p className="text-success text-sm bg-success-bg rounded-lg px-3 py-2">{uploadSuccess}</p>}

            <button type="submit" disabled={uploading} className="btn-primary text-sm px-4 py-2">
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </form>
        </div>
      )}

      {canReviewKyc && kycReviewable && (
        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Review KYC</h2>

          {actionError && <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mb-4">{actionError}</p>}

          <div className="flex gap-3">
            <button onClick={handleApprove} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-success text-white hover:opacity-90 transition disabled:opacity-60">
              Approve KYC
            </button>
            <button onClick={() => setShowRejectForm(!showRejectForm)} disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-danger-bg text-danger hover:opacity-80 transition">
              Reject KYC
            </button>
          </div>

          {showRejectForm && (
            <form onSubmit={handleReject} className="mt-4 space-y-3">
              <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Reason for rejection..." rows={2} className="field w-full px-3.5 py-2.5 text-sm" />
              <button type="submit" disabled={actionLoading} className="text-sm px-4 py-2 rounded-lg bg-danger text-white hover:opacity-90 transition disabled:opacity-60">
                {actionLoading ? 'Submitting...' : 'Confirm Rejection'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default CustomerDetailPage