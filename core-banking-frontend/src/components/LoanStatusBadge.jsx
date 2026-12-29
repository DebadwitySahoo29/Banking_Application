function LoanStatusBadge({ status }) {
  const styles = {
    PENDING: 'badge-neutral',
    APPROVED: 'badge-success',
    REJECTED: 'badge-danger',
  }
  return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>
}

export default LoanStatusBadge