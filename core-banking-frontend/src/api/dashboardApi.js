import axiosInstance from './axiosInstance'

export const getDashboardSummaryApi = () => {
  return axiosInstance.get('/api/dashboard/summary')
}

export const getMonthlyTransactionsApi = () => {
  return axiosInstance.get('/api/dashboard/monthly-transactions')
}

export const getAccountDistributionApi = () => {
  return axiosInstance.get('/api/dashboard/account-distribution')
}