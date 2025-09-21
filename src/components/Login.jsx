import React, { useState } from 'react'
import { api } from '../utils/api'
import { useAuth } from './AuthContext'

export default function Login(){
  const { setToken } = useAuth()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [err, setErr] = useState('')

  const handle = async (e)=>{
    e.preventDefault()
    setErr('')
    try{
      const { token } = await api.login(username, password)
      setToken(token)
    }catch(e){ setErr('Invalid username or password') }
  }

  return <div className="card" style={{maxWidth:420, margin:'60px auto'}}>
    <h2>Sign in</h2>
    <form onSubmit={handle}>
      <div className="col"><label>Username</label><input value={username} onChange={e=>setUsername(e.target.value)} /></div>
      <div className="col"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
      {err && <p className="muted" style={{color:'#f66'}}>{err}</p>}
      <button className="btn" type="submit" style={{width:'100%', marginTop:12}}>Login</button>
    </form>
    <p className="muted" style={{marginTop:8}}>Default: <code>admin / admin123</code> (override via <code>.env</code>)</p>
  </div>
}
