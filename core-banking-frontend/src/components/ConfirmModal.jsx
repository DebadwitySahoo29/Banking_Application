function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="card max-w-md w-full p-6">
        <h2 className="font-heading text-lg font-bold text-text mb-2">{title}</h2>
        <p className="text-sm text-text-muted mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} disabled={loading} className="btn-outline text-sm px-4 py-2">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="text-sm px-4 py-2 rounded-lg bg-danger text-white hover:bg-red-700 transition disabled:opacity-60"
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal