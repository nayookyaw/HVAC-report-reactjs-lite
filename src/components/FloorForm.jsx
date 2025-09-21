import React from 'react'
export default function FloorForm({ floors, setFloors }) {
  const addFloor = () => setFloors([...floors, { name: `Floor ${floors.length+1}`, rooms: [] }])
  const removeFloor = (idx) => { const next=[...floors]; next.splice(idx,1); setFloors(next) }
  const updateFloorName = (idx, name) => { const next=[...floors]; next[idx].name=name; setFloors(next) }
  return (<div className="card">
    <h2>Floors</h2><p className="muted">Add one or more floors before adding rooms.</p>
    {floors.map((f,i)=>(<div key={i} className="row" style={{alignItems:'center',marginBottom:8}}>
      <div className="col"><label>Floor Name</label><br/><input value={f.name} onChange={e=>updateFloorName(i,e.target.value)}/></div>
      <button className="btn danger" onClick={()=>removeFloor(i)}>Remove</button>
    </div>))}
    <button className="btn" onClick={addFloor}>+ Add Floor</button>
  </div>) }