function PaymentStatusBadge({ status }) {
  const styles = {
    SUCCESS: 'badge-success',
    FAILED: 'badge-danger',
    PENDING: 'badge-warning',
  }
  return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>
}

export default PaymentStatusBadge