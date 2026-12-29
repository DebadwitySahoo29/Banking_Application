import axiosInstance from './axiosInstance'

export const createPaymentOrderApi = (loanId) => {
  return axiosInstance.post('/api/loans/payments/create-order', { loanId })
}

export const verifyPaymentApi = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  return axiosInstance.post('/api/loans/payments/verify', {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  })
}

export const getLoanPaymentHistoryApi = (loanId) => {
  return axiosInstance.get(`/api/loans/payments/loan/${loanId}`)
}