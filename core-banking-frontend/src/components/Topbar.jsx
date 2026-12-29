import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, LogOut } from 'lucide-react'
import { logout } from '../features/authSlice'

function Topbar() {
  const { name, role } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const initials = name ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() : '?'

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <div className="relative w-80 max-w-full">
        {/* <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          placeholder="Search anything..."
          className="field w-full pl-9 pr-3 py-2 text-sm"
          disabled
        /> */}
      </div>

      <div className="flex items-center gap-5">
        <button className="relative text-text-muted hover:text-text transition">
          <Bell size={19} />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-heading font-semibold text-sm">
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm text-text font-medium leading-tight">{name}</p>
            <p className="text-xs text-text-muted">{role}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn-outline text-sm px-3 py-1.5 flex items-center gap-1.5"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  )
}

export default Topbar