import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import CreateEmployeePage from './pages/CreateEmployeePage'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import CustomerListPage from './pages/CustomerListPage'
import CreateCustomerPage from './pages/CreateCustomerPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import AccountListPage from './pages/AccountListPage'
import CreateAccountPage from './pages/CreateAccountPage'
import AccountDetailPage from './pages/AccountDetailPage'
import DepositWithdrawPage from './pages/DepositWithdrawPage'
import TransferPage from './pages/TransferPage'
import TransactionHistoryPage from './pages/TransactionHistoryPage'
import LoanListPage from './pages/LoanListPage'
import ApplyLoanPage from './pages/ApplyLoanPage'
import LoanDetailPage from './pages/LoanDetailPage'
import AuditLogPage from './pages/AuditLogPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* All authenticated routes share the Sidebar + Topbar layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/customers" element={<CustomerListPage />} />
        <Route path="/customers/new" element={<CreateCustomerPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/accounts" element={<AccountListPage />} />
        <Route path="/accounts/new" element={<CreateAccountPage />} />
        <Route path="/accounts/:id" element={<AccountDetailPage />} />
        <Route path="/transactions/deposit-withdraw" element={<DepositWithdrawPage />} />
        <Route path="/transactions/transfer" element={<TransferPage />} />
        <Route path="/transactions/history" element={<TransactionHistoryPage />} />
        <Route path="/loans" element={<LoanListPage />} />
        <Route path="/loans/new" element={<ApplyLoanPage />} />
        <Route path="/loans/:id" element={<LoanDetailPage />} />
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <CreateEmployeePage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route
        path="/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AuditLogPage />
          </ProtectedRoute>
  }
/>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App