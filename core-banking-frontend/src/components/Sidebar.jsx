import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ShieldCheck } from 'lucide-react'
import { navItems } from '../config/navConfig'

function Sidebar() {
  const { role } = useSelector((state) => state.auth)
  const visibleItems = navItems.filter((item) => item.roles.includes(role))

  return (
    <aside className="w-64 min-h-screen bg-navy flex flex-col">
      <div className="px-5 py-6 flex items-center gap-2.5 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <ShieldCheck size={18} className="text-white" />
        </div>
        <span className="font-heading text-white font-bold text-lg">BankCore</span>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'bg-primary text-white font-medium'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar