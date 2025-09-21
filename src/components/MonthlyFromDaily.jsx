import React from 'react'
import { monthlyFromDaily, monthlyFromDailyPerFloor } from '../utils/calc'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
export default function MonthlyFromDaily({ floors, floorsSummary, scenarios, coolingCOP, heatingCOP, tariff }) {
  const { totalCoolingW, totalHeatingW } = floorsSummary
  const totalCoolingKW = totalCoolingW / 1000
  const totalHeatingKW = totalHeatingW / 1000
  const data = monthlyFromDaily(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, tariff || 0)
  const perFloor = monthlyFromDailyPerFloor(floors, scenarios, coolingCOP, heatingCOP, tariff || 0)
  const perFloorTotals = perFloor.reduce((a,b)=>({
    coolingKWh: a.coolingKWh + b.coolingKWh,
    heatingKWh: a.heatingKWh + b.heatingKWh,
    costCoolingNZD: (a.costCoolingNZD||0) + (b.costCoolingNZD||0),
    costHeatingNZD: (a.costHeatingNZD||0) + (b.costHeatingNZD||0)
  }), { coolingKWh:0, heatingKWh:0, costCoolingNZD:0, costHeatingNZD:0 })

  return (<div className="card">
  <details open>
    <summary></summary>
    
    <div className="muted">Computed as: daily kWh × days in month, using your scenarios and COP.</div>
    <div style={{overflowX:'auto', marginTop: 8}}>
      <table>
        <thead>
          <tr>
            <th>Month</th><th>Days</th><th>Cooling kWh</th><th>Heating kWh</th><th>NZ$ Cooling</th><th>NZ$ Heating</th>
          </tr>
        </thead>
        <tbody>
          {data.months.map((m,i)=>(
            <tr key={i}>
              <td>{m.month}</td>
              <td>{m.days}</td>
              <td>{m.coolingTotalKWh.toFixed(1)}</td>
              <td>{m.heatingTotalKWh.toFixed(1)}</td>
              <td>{(m.costCoolingNZD||0).toFixed(2)}</td>
              <td>{(m.costHeatingNZD||0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Totals</th><th>—</th>
            <th>{data.annual.coolingKWh.toFixed(1)}</th>
            <th>{data.annual.heatingKWh.toFixed(1)}</th>
            <th>{(data.annual.costCoolingNZD||0).toFixed(2)}</th>
            <th>{(data.annual.costHeatingNZD||0).toFixed(2)}</th>
          </tr>
        </tfoot>
      </table>
    </div>

    <div className="grid" style={{marginTop: 12}}>
      <div className="span-6 card">
        <h3>Monthly-from-Daily — Monthly Bar</h3>
        <div id="monthly-bar" style={{width:'100%', height: 280}}>
          <ResponsiveContainer>
            <BarChart data={data.months.map(m=>({ month: m.month, Cooling: Number(m.coolingTotalKWh.toFixed(1)), Heating: Number(m.heatingTotalKWh.toFixed(1)) }))}>
              <XAxis dataKey="month" />
              <YAxis label={{ value:'kWh', angle:-90, position:'insideLeft' }} />
              <Tooltip formatter={(v,name)=>[Number(v).toFixed(1)+' kWh', name]} />
              <Legend />
              <Bar dataKey="Cooling" unit=" kWh" fill="#4da3ff" />
              <Bar dataKey="Heating" unit=" kWh" fill="#ff6b6b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="span-6 card">
        <h3>Monthly-from-Daily — Annual Split</h3>
        <div id="monthly-bar" style={{width:'100%', height: 280}}>
          <ResponsiveContainer>
            <PieChart>
              <Pie dataKey="value" nameKey="name" data={[
                { name:'Cooling', value: Number(data.annual.coolingKWh.toFixed(1)) },
                { name:'Heating', value: Number(data.annual.heatingKWh.toFixed(1)) },
              ]} innerRadius={60} outerRadius={100} label>
                <Cell fill="#4da3ff" />
                <Cell fill="#ff6b6b" />
              </Pie>
              <Tooltip formatter={(v,name)=>[Number(v).toFixed(1)+' kWh', name]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

    <h3 style={{marginTop: 12}}>Per-floor annual totals (from daily schedule)</h3>
    <div style={{overflowX:'auto'}}>
      <table>
        <thead>
          <tr><th>Floor</th><th>Cooling kWh</th><th>Heating kWh</th><th>NZ$ Cooling</th><th>NZ$ Heating</th></tr>
        </thead>
        <tbody>
          {perFloor.map((row,i)=>(
            <tr key={i}>
              <td>{row.floor}</td>
              <td>{row.coolingKWh.toFixed(1)}</td>
              <td>{row.heatingKWh.toFixed(1)}</td>
              <td>{(row.costCoolingNZD||0).toFixed(2)}</td>
              <td>{(row.costHeatingNZD||0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
</div>)
}