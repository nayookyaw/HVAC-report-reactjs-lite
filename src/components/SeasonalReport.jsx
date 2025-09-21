import React from 'react'
import { monthlySeasonalEnergy, monthlySeasonalEnergyPerFloor } from '../utils/calc'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function SeasonalReport({ floors, floorsSummary, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff }) {
  const { totalCoolingW, totalHeatingW } = floorsSummary
  const totalCoolingKW = totalCoolingW / 1000
  const totalHeatingKW = totalHeatingW / 1000

  const data = monthlySeasonalEnergy(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff || 0)
  const perFloor = monthlySeasonalEnergyPerFloor(floors, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff || 0)
  const perFloorTotals = perFloor.reduce((a,b)=> ({
    coolingKWh: a.coolingKWh + b.coolingKWh,
    heatingKWh: a.heatingKWh + b.heatingKWh,
    costCoolingNZD: (a.costCoolingNZD||0) + (b.costCoolingNZD||0),
    costHeatingNZD: (a.costHeatingNZD||0) + (b.costHeatingNZD||0)
  }), { coolingKWh:0, heatingKWh:0, costCoolingNZD:0, costHeatingNZD:0 })

  return (
    <div className="card">

          {/* <div className="note" style={{fontSize: '0.9rem', lineHeight: 1.3, marginBottom: 8}}>
            <strong>Formula:</strong> Monthly scaling uses <em>degree days</em> relative to your setpoints.
            Cooling factor = (T̄<sub>month</sub> − T<sub>cool set</sub>)⁺ ÷ Avg[(T̄ − T<sub>cool set</sub>)⁺] over cooling-active days.
            Heating factor = (T<sub>heat set</sub> − T̄<sub>month</sub>)⁺ ÷ Avg[(T<sub>heat set</sub> − T̄)⁺] over heating-active days.
            Then: kWh = (kW ÷ COP) × hours/day × days × factor.
          </div> */}

      <details open>
        <summary><h2>Seasonal Energy – Weather profile (monthly averages)</h2></summary>

        {/* Seasonal table */}
        <div style={{overflowX:'auto', marginTop: 8}}>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Avg °C</th>
                <th>CDD (°C·day)</th>
                <th>HDD (°C·day)</th>
                <th>Cooling kWh</th>
                <th>Heating kWh</th>
                <th>NZ$ Cooling</th>
                <th>NZ$ Heating</th>
              </tr>
            </thead>
            <tbody>
              {data.months.map((m,i)=>(
                <tr key={i}>
                  <td>{m.month}</td>
                  <td>{m.avgC.toFixed(1)}</td>
                  <td>{(Math.max(0, m.avgC - coolC)).toFixed(1)}</td>
                  <td>{(Math.max(0, heatC - m.avgC)).toFixed(1)}</td>
                  <td>{m.coolingTotalKWh.toFixed(1)}</td>
                  <td>{m.heatingTotalKWh.toFixed(1)}</td>
                  <td>{(m.costCoolingNZD||0).toFixed(2)}</td>
                  <td>{(m.costHeatingNZD||0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Totals</th>
                <th>—</th>
                <th>—</th>
                <th>—</th>
                <th>{data.annual.coolingKWh.toFixed(1)}</th>
                <th>{data.annual.heatingKWh.toFixed(1)}</th>
                <th>{(data.annual.costCoolingNZD||0).toFixed(2)}</th>
                <th>{(data.annual.costHeatingNZD||0).toFixed(2)}</th>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* charts under table: stacked vertically */}
        <div style={{marginTop: 12}}>
          <div className="card">

          {/* <div className="note" style={{fontSize: '0.9rem', lineHeight: 1.3, marginBottom: 8}}>
            <strong>Formula:</strong> Monthly scaling uses <em>degree days</em> relative to your setpoints.
            Cooling factor = (T̄<sub>month</sub> − T<sub>cool set</sub>)⁺ ÷ Avg[(T̄ − T<sub>cool set</sub>)⁺] over cooling-active days.
            Heating factor = (T<sub>heat set</sub> − T̄<sub>month</sub>)⁺ ÷ Avg[(T<sub>heat set</sub> − T̄)⁺] over heating-active days.
            Then: kWh = (kW ÷ COP) × hours/day × days × factor.
          </div> */}

            <h3>Seasonal Heating & Cooling (kWh) — from table</h3>
            <div id="seasonal-bar" style={{width:'100%', height: 280}}>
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

          <div className="card" style={{marginTop: 12}}>
            <h3>Seasonal Energy — Annual Split</h3>
            <div id="seasonal-pie" style={{width:'100%', height: 280}}>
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

        <h3 style={{marginTop: 12}}>Per-floor annual totals (seasonal)</h3>
        <div style={{overflowX:'auto'}}>
          <table>
            <thead>
              <tr>
                <th>Floor</th>
                <th>Cooling kWh</th>
                <th>Heating kWh</th>
                <th>NZ$ Cooling</th>
                <th>NZ$ Heating</th>
              </tr>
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
            <tfoot>
              <tr>
                <th>Totals</th>
                <th>{perFloorTotals.coolingKWh.toFixed(1)}</th>
                <th>{perFloorTotals.heatingKWh.toFixed(1)}</th>
                <th>{(perFloorTotals.costCoolingNZD||0).toFixed(2)}</th>
                <th>{(perFloorTotals.costHeatingNZD||0).toFixed(2)}</th>
              </tr>
            </tfoot>
          </table>
        </div>

      </details>
    </div>
  )
}
