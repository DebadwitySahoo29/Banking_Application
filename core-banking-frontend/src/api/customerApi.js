import axiosInstance from './axiosInstance'

export const createCustomerApi = (customerData) => {
  return axiosInstance.post('/api/customers', customerData)
}

export const getCustomerByIdApi = (id) => {
  return axiosInstance.get(`/api/customers/${id}`)
}

export const getAllCustomersApi = () => {
  return axiosInstance.get('/api/customers')
}

export const searchCustomersApi = (keyword) => {
  return axiosInstance.get('/api/customers/search', { params: { keyword } })
}

export const uploadKycApi = (customerId, formData) => {
  return axiosInstance.post(`/api/customers/${customerId}/kyc`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const approveKycApi = (customerId) => {
  return axiosInstance.put(`/api/customers/${customerId}/kyc/approve`)
}

export const rejectKycApi = (customerId, rejectionReason) => {
  return axiosInstance.put(`/api/customers/${customerId}/kyc/reject`, {
    rejectionReason,
  })
}