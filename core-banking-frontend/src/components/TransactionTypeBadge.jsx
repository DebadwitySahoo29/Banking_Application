function TransactionTypeBadge({ type }) {
  const styles = {
    DEPOSIT: 'badge-success',
    WITHDRAWAL: 'badge-warning',
    TRANSFER: 'badge-info',
  }
  return <span className={`badge ${styles[type] || 'badge-neutral'}`}>{type}</span>
}

export default TransactionTypeBadge