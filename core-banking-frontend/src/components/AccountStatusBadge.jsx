function AccountStatusBadge({ status }) {
  const styles = {
    ACTIVE: 'badge-success',
    FROZEN: 'badge-warning',
    CLOSED: 'badge-neutral',
  }
  return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>
}

export default AccountStatusBadge