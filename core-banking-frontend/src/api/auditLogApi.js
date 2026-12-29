import axiosInstance from './axiosInstance'

export const getAllAuditLogsApi = () => {
  return axiosInstance.get('/api/audit-logs')
}

export const getAuditLogsByEntityApi = (entityType, entityId) => {
  return axiosInstance.get(`/api/audit-logs/entity/${entityType}/${entityId}`)
}

export const getAuditLogsByEmployeeApi = (employeeId) => {
  return axiosInstance.get(`/api/audit-logs/employee/${employeeId}`)
}

export const getAuditLogsByActionApi = (action) => {
  return axiosInstance.get(`/api/audit-logs/action/${action}`)
}

export const getAuditLogsByDateRangeApi = (from, to) => {
  return axiosInstance.get('/api/audit-logs/date-range', { params: { from, to } })
}