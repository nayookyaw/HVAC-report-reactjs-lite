const USERNAME = import.meta.env.VITE_USERNAME || 'admin'
const PASSWORD = import.meta.env.VITE_PASSWORD || 'admin123'
const TOKEN_KEY = 'coolcalc_token'
const STATE_KEY = 'coolcalc_state_v1'

export function getToken(){ return localStorage.getItem(TOKEN_KEY) || '' }
export function setToken(t){ localStorage.setItem(TOKEN_KEY, t || '') }
export function clearToken(){ localStorage.removeItem(TOKEN_KEY) }

export async function login(username, password){
  if (String(username) !== String(USERNAME) || String(password) !== String(PASSWORD)) throw new Error('Login failed')
  const token = Math.random().toString(36).slice(2) + Date.now().toString(36)
  setToken(token)
  return { token, user:{ username } }
}

export async function loadState(){
  try { return JSON.parse(localStorage.getItem(STATE_KEY)||'null') } catch(e){ return null }
}

let _saveTimer = null
export function saveStateDebounced(state){
  clearTimeout(_saveTimer)
  _saveTimer = setTimeout(()=>{
    try{ localStorage.setItem(STATE_KEY, JSON.stringify(state||{})) }catch(e){}
  }, 400)
}

export const api = { login, loadState, saveStateDebounced, getToken, setToken, clearToken }
