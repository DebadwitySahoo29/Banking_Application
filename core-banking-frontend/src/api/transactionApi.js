import axiosInstance from './axiosInstance'

export const depositApi = (data) => {
  return axiosInstance.post('/api/transactions/deposit', data)
}

export const withdrawApi = (data) => {
  return axiosInstance.post('/api/transactions/withdraw', data)
}

export const transferApi = (data) => {
  return axiosInstance.post('/api/transactions/transfer', data)
}

export const getTransactionHistoryApi = (accountId) => {
  return axiosInstance.get(`/api/transactions/account/${accountId}`)
}

export const getMiniStatementApi = (accountId) => {
  return axiosInstance.get(`/api/transactions/account/${accountId}/mini-statement`)
}

export const getStatementApi = (accountId, from, to) => {
  return axiosInstance.get(`/api/transactions/account/${accountId}/statement`, {
    params: { from, to },
  })
}

export const getTransactionsByTypeApi = (accountId, type) => {
  return axiosInstance.get(`/api/transactions/account/${accountId}/type/${type}`)
}