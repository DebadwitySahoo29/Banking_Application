import axiosInstance from './axiosInstance'

export const createEmployeeApi = (employeeData) => {
  return axiosInstance.post('/api/admin/employees', employeeData)
}

export const managerHandoverApi = (handoverData) => {
  return axiosInstance.post('/api/admin/managers/handover', handoverData)
}