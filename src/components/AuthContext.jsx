import React, { createContext, useContext, useState } from 'react'
import { getToken, clearToken } from '../utils/api'
const AuthCtx = createContext(null)
export const useAuth = ()=> useContext(AuthCtx)
export function AuthProvider({ children }){
  const [token, setToken] = useState(getToken())
  const logout = ()=>{ clearToken(); setToken('') }
  return <AuthCtx.Provider value={{ token, setToken, logout }}>{children}</AuthCtx.Provider>
}
