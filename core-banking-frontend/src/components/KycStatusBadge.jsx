function KycStatusBadge({ status }) {
  const styles = {
    PENDING: 'badge-neutral',
    UNDER_REVIEW: 'badge-warning',
    APPROVED: 'badge-success',
    REJECTED: 'badge-danger',
  }
  return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>
}

export default KycStatusBadge