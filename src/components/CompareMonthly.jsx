import React from 'react'
import { monthlySeasonalEnergy, monthlyFromDaily } from '../utils/calc'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function CompareMonthly({ floorsSummary, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff }) {
  const totalCoolingKW = floorsSummary.totalCoolingW / 1000
  const totalHeatingKW = floorsSummary.totalHeatingW / 1000

  const seasonal = monthlySeasonalEnergy(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff || 0)
  const mfd = monthlyFromDaily(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, tariff || 0)

  const data = seasonal.months.map((m, i) => ({
    month: m.month,
    'Daily Cooling': Number(mfd.months[i].coolingTotalKWh.toFixed(1)),
    'Daily Heating': Number(mfd.months[i].heatingTotalKWh.toFixed(1)),
    'Seasonal Cooling': Number(m.coolingTotalKWh.toFixed(1)),
    'Seasonal Heating': Number(m.heatingTotalKWh.toFixed(1))
  }))

  return (
    <div className="card">
      <details open>
        <summary><h2>Comparison — Daily vs Seasonal (kWh)</h2></summary>
        <div id="compare-bar" style={{width:'100%', height: 320, marginTop: 8}}>
          <ResponsiveContainer>
            <BarChart data={data}>
              <XAxis dataKey="month" />
              <YAxis label={{ value:'kWh', angle:-90, position:'insideLeft' }} />
              <Tooltip formatter={(v,name)=>[Number(v).toFixed(1)+' kWh', name]} />
              <Legend />
              <Bar dataKey="Daily Cooling" unit=" kWh" fill="#4da3ff" />
              <Bar dataKey="Daily Heating" unit=" kWh" fill="#ff6b6b" />
              <Bar dataKey="Seasonal Cooling" unit=" kWh" fill="#6cc18a" />
              <Bar dataKey="Seasonal Heating" unit=" kWh" fill="#d896ff" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Single-pair totals per month */}
        <div id="compare-pair-bar" style={{width:'100%', height: 320, marginTop: 16}}>
          <ResponsiveContainer>
            <BarChart data={data.map(d=>({
              month: d.month,
              'Daily Total': Number((d['Daily Cooling'] + d['Daily Heating']).toFixed(1)),
              'Seasonal Total': Number((d['Seasonal Cooling'] + d['Seasonal Heating']).toFixed(1))
            }))}>
              <XAxis dataKey="month" />
              <YAxis label={{ value:'kWh', angle:-90, position:'insideLeft' }} />
              <Tooltip formatter={(v,name)=>[Number(v).toFixed(1)+' kWh', name]} />
              <Legend />
              <Bar dataKey="Daily Total" unit=" kWh" fill="#4da3ff" />
              <Bar dataKey="Seasonal Total" unit=" kWh" fill="#6cc18a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </details>
    </div>
  )
}
