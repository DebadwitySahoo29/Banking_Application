import axiosInstance from './axiosInstance'

export const applyLoanApi = (loanData) => {
  return axiosInstance.post('/api/loans', loanData)
}

export const getLoanByIdApi = (id) => {
  return axiosInstance.get(`/api/loans/${id}`)
}

export const getLoansByCustomerApi = (customerId) => {
  return axiosInstance.get(`/api/loans/customer/${customerId}`)
}

export const getAllLoansApi = () => {
  return axiosInstance.get('/api/loans')
}

export const getLoansByStatusApi = (status) => {
  return axiosInstance.get(`/api/loans/status/${status}`)
}

export const approveLoanApi = (id) => {
  return axiosInstance.put(`/api/loans/${id}/approve`)
}

export const rejectLoanApi = (id, rejectionReason) => {
  return axiosInstance.put(`/api/loans/${id}/reject`, { rejectionReason })
}