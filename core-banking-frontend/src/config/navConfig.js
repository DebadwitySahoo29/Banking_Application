import {
  LayoutDashboard, Users, Landmark, ArrowLeftRight, ArrowRightLeft,
  History, HandCoins, UserCog, ScrollText,
} from 'lucide-react'

export const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Customers', icon: Users, path: '/customers', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Accounts', icon: Landmark, path: '/accounts', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Deposit / Withdraw', icon: ArrowLeftRight, path: '/transactions/deposit-withdraw', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Transfer', icon: ArrowRightLeft, path: '/transactions/transfer', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Transaction History', icon: History, path: '/transactions/history', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Loans', icon: HandCoins, path: '/loans', roles: ['CLERK', 'MANAGER', 'ADMIN'] },
  { label: 'Employees', icon: UserCog, path: '/employees', roles: ['ADMIN'] },
  { label: 'Audit Log', icon: ScrollText, path: '/audit-logs', roles: ['ADMIN'] },
]