import Login from './components/Login'
import { api } from './utils/api'
import React, { useState, useEffect } from 'react'
import { useAuth } from './components/AuthContext'
import FloorForm from './components/FloorForm'
import RoomForm from './components/RoomForm'
import ScheduleForm from './components/ScheduleForm'
import Report from './components/Report'

export default function App() {
  const { token, logout } = useAuth()
  const [floors, setFloors] = useState([
    { name: 'Floor 1', rooms: [] },
    { name: 'Floor 2', rooms: [] }
  ])

  const [scenarios, setScenarios] = useState([
    { name: '8AM-6PM', start: '08:00', end: '18:00' },
    { name: '6AM-6PM', start: '06:00', end: '18:00' }
  ])

  const [coolingCOP, setCoolingCOP] = useState(3.2)
  const [heatingCOP, setHeatingCOP] = useState(3.0)
  const [tariff, setTariff] = useState(0.30) // NZD/kWh

  const [address, setAddress] = useState('')

  const [coolC, setCoolC] = useState(24) // °C
  const [heatC, setHeatC] = useState(20) // °C

  // Load state from LocalStorage after login
useEffect(()=>{
  if (!token) return
  ;(async ()=>{
    const s = await api.loadState()
    if (s && s.floors) setFloors(s.floors); else setFloors([{name:'Floor 1', rooms:[]},{name:'Floor 2', rooms:[]}])
    if (s && s.scenarios) setScenarios(s.scenarios); else setScenarios([{ name:'8AM-6PM', start:'08:00', end:'18:00' }])
    if (s && s.coolingCOP!=null) setCoolingCOP(s.coolingCOP); else setCoolingCOP(3.2)
    if (s && s.heatingCOP!=null) setHeatingCOP(s.heatingCOP); else setHeatingCOP(4)
    if (s && s.tariff!=null) setTariff(s.tariff); else setTariff(0.30)
    if (s && s.address!=null) setAddress(s.address); else setAddress('')
      if (s && s.coolC!=null) setCoolC(s.coolC); else setCoolC(24)
      if (s && s.heatC!=null) setHeatC(s.heatC); else setHeatC(20)
  })()
}, [token])

// Persist changes to LocalStorage (debounced)
useEffect(()=>{
  if (!token) return
  api.saveStateDebounced({ floors, scenarios, coolingCOP, heatingCOP, tariff, address, coolC, heatC })
}, [token, floors, scenarios, coolingCOP, heatingCOP, tariff, address, coolC, heatC])
if (!token) return (<Login />)
  return (
    <div className="container">
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <img src="/logo.png" alt="Coolcalc logo" style={{height:42}} />
        <h1 style={{margin:0}}>Coolcalc HVAC Dashboard (On-premise)</h1>
      </div>
      <p className="muted">Enter floors, rooms (windows & shading), ducts, setpoints, schedules, and rate. See loads, daily kWh, monthly energy and NZ$ estimates.</p>
<div className="card" style={{marginTop:8}}>
  <label>Address</label><br/>
  <input placeholder="Address" value={address} onChange={e=>setAddress(e.target.value)} />
</div>
      <FloorForm floors={floors} setFloors={setFloors} />
      <RoomForm floors={floors} setFloors={setFloors} />
      <ScheduleForm
        scenarios={scenarios} setScenarios={setScenarios}
        coolingCOP={coolingCOP} setCoolingCOP={setCoolingCOP}
        heatingCOP={heatingCOP} setHeatingCOP={setHeatingCOP}
        tariff={tariff} setTariff={setTariff}
        coolC={coolC} heatC={heatC}
        setCoolC={setCoolC} setHeatC={setHeatC}
      />
      <Report
        floors={floors}
        scenarios={scenarios}
        coolingCOP={coolingCOP}
        heatingCOP={heatingCOP}
        tariff={tariff}
        coolC={coolC}
        heatC={heatC}
        address={address}
      />
    </div>
  )
}

