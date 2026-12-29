import axiosInstance from './axiosInstance'

export const createAccountApi = (accountData) => {
  return axiosInstance.post('/api/accounts', accountData)
}

export const getAccountByIdApi = (id) => {
  return axiosInstance.get(`/api/accounts/${id}`)
}

export const getAccountByNumberApi = (accountNumber) => {
  return axiosInstance.get(`/api/accounts/number/${accountNumber}`)
}

export const getAccountsByCustomerApi = (customerId) => {
  return axiosInstance.get(`/api/accounts/customer/${customerId}`)
}

export const getAllAccountsApi = () => {
  return axiosInstance.get('/api/accounts')
}

export const getActiveAccountsApi = () => {
  return axiosInstance.get('/api/accounts/filter/active')
}

export const getHighBalanceAccountsApi = (threshold) => {
  return axiosInstance.get('/api/accounts/filter/high-balance', {
    params: { threshold },
  })
}

export const freezeAccountApi = (id, reason) => {
  return axiosInstance.put(`/api/accounts/${id}/freeze`, { reason })
}

export const unfreezeAccountApi = (id) => {
  return axiosInstance.put(`/api/accounts/${id}/unfreeze`)
}

export const closeAccountApi = (id) => {
  return axiosInstance.put(`/api/accounts/${id}/close`)
}