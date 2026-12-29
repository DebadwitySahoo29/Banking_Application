import { createSlice } from '@reduxjs/toolkit'

const token = localStorage.getItem('token')
const name = localStorage.getItem('name')
const role = localStorage.getItem('role')

const initialState = {
  token: token || null,
  name: name || null,
  role: role || null,
  isAuthenticated: !!token,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, name, role } = action.payload
      state.token = token
      state.name = name
      state.role = role
      state.isAuthenticated = true

      localStorage.setItem('token', token)
      localStorage.setItem('name', name)
      localStorage.setItem('role', role)
    },
    logout: (state) => {
      state.token = null
      state.name = null
      state.role = null
      state.isAuthenticated = false

      localStorage.removeItem('token')
      localStorage.removeItem('name')
      localStorage.removeItem('role')
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer