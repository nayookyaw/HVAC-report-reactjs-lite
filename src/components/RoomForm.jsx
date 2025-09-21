import React, { useState } from 'react'
const emptyRoom = () => ({
  name: 'Room', area: 12, height: 2.7, orientation: 'North',
  windows: [{ orientation: 'North', area: 1.2, shadingFactor: 1.0 }],
  exteriorDoorArea: 0, occupants: 1, infiltration: 'Average',
  ducts: { location: 'Conditioned', lossPct: 5 },
})
export default function RoomForm({ floors, setFloors }) {
  const [openMap, setOpenMap] = useState({})
  const [activeFloor, setActiveFloor] = useState(0)
  const addRoom = () => { if (!floors.length) return; const next=[...floors]; next[activeFloor].rooms.push(emptyRoom()); setFloors(next) }
  const removeRoom = (fi,ri) => { const next=[...floors]; next[fi].rooms.splice(ri,1); setFloors(next) }
  const updateRoom = (fi,ri,key,value) => { const next=[...floors]; next[fi].rooms[ri][key]=value; setFloors(next) }
  const addWindow = (fi,ri) => { const next=[...floors]; next[fi].rooms[ri].windows.push({ orientation:'North', area:1.0, shadingFactor:1.0 }); setFloors(next) }
  const updateWindow = (fi,ri,wi,key,val) => { const next=[...floors]; next[fi].rooms[ri].windows[wi][key]=val; setFloors(next) }
  const removeWindow = (fi,ri,wi) => { const next=[...floors]; next[fi].rooms[ri].windows.splice(wi,1); setFloors(next) }
  return (<div className="card">
    <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
      <h2>Rooms</h2>
      <div><label className="muted">Active Floor:</label>{' '}<select value={activeFloor} onChange={e=>setActiveFloor(Number(e.target.value))}>
        {floors.map((f,i)=>(<option key={i} value={i}>{f.name}</option>))}
      </select></div>
    </div>
    {!floors.length && <p className="muted">Add at least one floor first.</p>}
    {floors.length>0 && (<><div className="row" style={{gap:8,alignItems:'center'}}>
      <button className="btn" onClick={addRoom}>+ Add Room to {floors[activeFloor].name}</button>
      <button className="btn secondary" onClick={(e)=>{e.preventDefault(); const map={}; floors.forEach((f,fi)=> (f.rooms||[]).forEach((r,ri)=>{ map[`${fi}-${ri}`]=true })) ; setOpenMap(map) }}>Expand all</button>
      <button className="btn secondary" onClick={(e)=>{e.preventDefault(); const map={}; floors.forEach((f,fi)=> (f.rooms||[]).forEach((r,ri)=>{ map[`${fi}-${ri}`]=false })) ; setOpenMap(map) }}>Collapse all</button>
    </div>
    {floors[activeFloor].rooms.length===0 && <p className="muted" style={{marginTop:8}}>No rooms yet.</p>}</>)}
    {floors.map((f,fi)=>(<div key={fi} className="card" style={{marginTop:12}}>
      <h3>{f.name} <span className="badge">{f.rooms.length} rooms</span></h3>
      {f.rooms.map((r,ri)=>(<div key={ri} className="grid" style={{marginTop:8}}>
        <div className="span-6"><label>Room Name</label><br/><input value={r.name} onChange={e=>updateRoom(fi,ri,'name',e.target.value)}/></div>
        <div className="span-6"><label>Main Orientation</label><br/>
          <select value={r.orientation} onChange={e=>updateRoom(fi,ri,'orientation',e.target.value)}>
            {['North','East','South','West','North/East','South/East','South/West','North/West'].map(o=>(<option key={o} value={o}>{o}</option>))}
          </select></div>
        <div className="span-6"><label>Floor Area (m²)</label><br/><input type="number" step="0.1" value={r.area} onChange={e=>updateRoom(fi,ri,'area',Number(e.target.value))}/></div>
        <div className="span-6"><label>Ceiling Height (m)</label><br/><input type="number" step="0.1" value={r.height} onChange={e=>updateRoom(fi,ri,'height',Number(e.target.value))}/></div>
        <div className="span-6"><label>Exterior Door Area (m²)</label><br/><input type="number" step="0.1" value={r.exteriorDoorArea} onChange={e=>updateRoom(fi,ri,'exteriorDoorArea',Number(e.target.value))}/></div>
        <div className="span-6"><label>Occupants</label><br/><input type="number" min="0" value={r.occupants} onChange={e=>updateRoom(fi,ri,'occupants',Number(e.target.value))}/></div>
        <div className="span-6"><label>Infiltration</label><br/>
          <select value={r.infiltration} onChange={e=>updateRoom(fi,ri,'infiltration',e.target.value)}>
            {['Tight','Average','Loose'].map(x=>(<option key={x} value={x}>{x}</option>))}
          </select></div>
        <div className="span-6"><h4>Ducts</h4><div className="row">
          <div className="col"><label>Location</label><br/>
            <select value={r.ducts.location} onChange={e=>updateRoom(fi,ri,'ducts',{...r.ducts,location:e.target.value})}>
              {['Conditioned','Unconditioned'].map(x=>(<option key={x} value={x}>{x}</option>))}
            </select></div>
          <div className="col"><label>Loss (%)</label><br/><input type="number" step="1" value={r.ducts.lossPct} onChange={e=>updateRoom(fi,ri,'ducts',{...r.ducts,lossPct:Number(e.target.value)})}/></div>
        </div></div>
<div className="span-12"><div className="card" style={{marginTop:12}}><div className="span-12"><h4>Windows</h4><div className="muted">Each window: orientation, area (m²), shading factor (1=none, 0.8≈20% reduction).</div>
          {r.windows.map((w,wi)=>(<div key={wi} className="row" style={{alignItems:'center',marginTop:6}}>
            <div className="col"><label>Orientation</label><br/>
              <select value={w.orientation} onChange={e=>updateWindow(fi,ri,wi,'orientation',e.target.value)}>
                {['North','East','South','West'].map(o=>(<option key={o} value={o}>{o}</option>))}
              </select></div>
            <div className="col"><label>Area (m²)</label><br/><input type="number" step="0.1" value={w.area} onChange={e=>updateWindow(fi,ri,wi,'area',Number(e.target.value))}/></div>
            <div className="col"><label>Shading</label><br/><input type="number" step="0.05" value={w.shadingFactor} onChange={e=>updateWindow(fi,ri,wi,'shadingFactor',Number(e.target.value))}/>
              <div className="muted">0.6–1.0</div></div>
            <button className="btn danger" onClick={()=>removeWindow(fi,ri,wi)}>Remove</button>
          </div>))}
          <button className="btn" onClick={()=>addWindow(fi,ri)}>+ Add Window</button>
        </div>
        
</div></div>

        <div className="span-12" style={{display:'flex',justifyContent:'flex-end'}}><button className="btn danger" onClick={()=>removeRoom(fi,ri)}>Remove Room</button></div>
      </div>))}
    </div>))}
  </div>)
}