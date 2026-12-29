import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Users, Landmark, ShieldAlert, HandCoins, Wallet, ListChecks, Snowflake, CheckCircle2 } from 'lucide-react'
import {
  getDashboardSummaryApi, getMonthlyTransactionsApi, getAccountDistributionApi,
} from '../api/dashboardApi'
import SummaryCard from '../components/SummaryCard'

const PIE_COLORS = ['#2F6FED', '#16A34A', '#D97706', '#DC2626', '#8B5CF6']

function DashboardPage() {
  const { role, name } = useSelector((state) => state.auth)
  const canViewDashboard = role === 'MANAGER' || role === 'ADMIN'

  const [summary, setSummary] = useState(null)
  const [monthlyData, setMonthlyData] = useState([])
  const [accountDistribution, setAccountDistribution] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!canViewDashboard) { setLoading(false); return }
    const fetchAll = async () => {
      setLoading(true)
      setError('')
      try {
        const [summaryRes, monthlyRes, distributionRes] = await Promise.all([
          getDashboardSummaryApi(), getMonthlyTransactionsApi(), getAccountDistributionApi(),
        ])
        setSummary(summaryRes.data)
        setMonthlyData(monthlyRes.data)
        setAccountDistribution(distributionRes.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [canViewDashboard])

  if (!canViewDashboard) {
    return (
      <div>
        <h1 className="font-heading text-xl font-bold text-text mb-2">Welcome, {name}</h1>
        <p className="text-text-muted">Use the sidebar to manage customers, accounts, transactions, and loans.</p>
      </div>
    )
  }

  if (loading) return <p className="text-text-muted text-sm">Loading dashboard...</p>
  if (error) return <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 inline-block">{error}</p>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-text">Dashboard</h1>
        <p className="text-text-muted text-sm">Here's what's happening at your bank today.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard label="Total Customers" value={summary.totalCustomers} icon={Users} tint="blue" />
        <SummaryCard label="Total Accounts" value={summary.totalAccounts} icon={Landmark} tint="blue" />
        <SummaryCard label="Active Accounts" value={summary.activeAccounts} icon={CheckCircle2} tint="green" />
        <SummaryCard label="Frozen Accounts" value={summary.frozenAccounts} icon={Snowflake} tint="amber" />
        <SummaryCard label="Total Transactions" value={summary.totalTransactions} icon={ListChecks} tint="blue" />
        <SummaryCard label="Total Deposits" value={`₹${summary.totalDeposits}`} icon={Wallet} tint="green" />
        <SummaryCard label="Pending KYC" value={summary.pendingKyc} icon={ShieldAlert} tint="amber" />
        <SummaryCard label="Pending Loans" value={summary.pendingLoans} icon={HandCoins} tint="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Monthly Transactions</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#667085' }} />
              <YAxis tick={{ fontSize: 12, fill: '#667085' }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #E7EAF3' }} />
              <Bar dataKey="transactionCount" fill="#2F6FED" name="Transactions" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-heading font-semibold text-text mb-4">Account Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={accountDistribution}
                dataKey="count"
                nameKey="accountType"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {accountDistribution.map((entry, index) => (
                  <Cell key={entry.accountType} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #E7EAF3' }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#667085' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage