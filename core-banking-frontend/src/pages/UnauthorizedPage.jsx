function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg">
      <div className="card p-10 text-center">
        <p className="text-xs font-semibold text-danger uppercase tracking-widest mb-2">Access Denied</p>
        <h1 className="font-heading text-3xl font-bold text-text mb-2">403</h1>
        <p className="text-text-muted">You don't have permission to view this page.</p>
      </div>
    </div>
  )
}

export default UnauthorizedPage