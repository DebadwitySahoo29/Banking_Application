import axiosInstance from './axiosInstance'

export const loginApi = (email, password) => {
  return axiosInstance.post('/api/auth/login', { email, password })
}