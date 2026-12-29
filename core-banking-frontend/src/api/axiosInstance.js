import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const onLoginPage = window.location.pathname === '/login'

    // Invalid/expired token
    if (status === 401 && !onLoginPage) {
      localStorage.removeItem('token')
      localStorage.removeItem('name')
      localStorage.removeItem('role')
      window.location.href = '/login'
    }

    // Account deactivated mid-session (e.g. old Manager replaced via handover
    // while still logged in). Not raised while already on /login — a 403 there
    // means "wrong credentials for a deactivated account", which the login
    // form's own error handling already displays correctly.
    if (status === 403 && !onLoginPage) {
      localStorage.removeItem('token')
      localStorage.removeItem('name')
      localStorage.removeItem('role')
      window.location.href = '/login?sessionEnded=true'
    }

    return Promise.reject(error)
  }
)

export default axiosInstance