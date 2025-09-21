import React from 'react'
export default function ScheduleForm({ coolingCOP, setCoolingCOP, heatingCOP, setHeatingCOP, scenarios, setScenarios, tariff, setTariff, setCoolC, setHeatC, coolC, heatC }) {
  const addScenario = () => setScenarios([...scenarios, { name: `Scenario ${scenarios.length+1}`, start: '08:00', end: '18:00' }])
  const update = (idx, key, val) => { const next=[...scenarios]; next[idx][key]=val; setScenarios(next) }
  const remove = (idx) => { const next=[...scenarios]; next.splice(idx,1); setScenarios(next) }
  return (<div className="card">
    <h2>Schedules, Efficiency, Setpoints & Rate</h2>
    <div className="row">
      <div className="col"><label>Cooling COP</label><br/><input type="number" step="0.1" value={coolingCOP} onChange={e=>setCoolingCOP(Number(e.target.value)||3.0)} /><div className="muted">Typical 2.5–4.0</div></div>
      <div className="col"><label>Heating COP</label><br/><input type="number" step="0.1" value={heatingCOP} onChange={e=>setHeatingCOP(Number(e.target.value)||3.0)} /><div className="muted">Typical 2.0–4.0</div></div>
      <div className="col"><label>Cooling Setpoint (°C)</label><br/><input type="number" step="0.5" value={coolC} onChange={e=>setCoolC(Number(e.target.value)||24)} /></div>
      <div className="col"><label>Heating Setpoint (°C)</label><br/><input type="number" step="0.5" value={heatC} onChange={e=>setHeatC(Number(e.target.value)||20)} /></div>
      <div className="col"><label>Rate (NZD/kWh)</label><br/><input type="number" step="0.01" value={tariff} onChange={e=>setTariff(Number(e.target.value)||0)} /><div className="muted">Optional: e.g., 0.30</div></div>
    </div>
    <h3 style={{marginTop:12}}>Run-time Scenarios (per day)</h3>
    {scenarios.map((s,i)=>(<div key={i} className="row" style={{alignItems:'center'}}>
      <div className="col"><label>Name</label><br/><input value={s.name} onChange={e=>update(i,'name', e.target.value)} /></div>
      <div className="col"><label>Start</label><br/><input type="time" value={s.start} onChange={e=>update(i,'start', e.target.value)} /></div>
      <div className="col"><label>End</label><br/><input type="time" value={s.end} onChange={e=>update(i,'end', e.target.value)} /></div>
      <button className="btn danger" onClick={()=>remove(i)}>Remove</button>
    </div>))}
    <button className="btn" onClick={addScenario}>+ Add Scenario</button>
  </div>)
}