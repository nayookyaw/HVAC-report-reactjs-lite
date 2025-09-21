import React from 'react'
import { sumHouseLoads, scenarioEnergy, monthlySeasonalEnergy, monthlyFromDaily, monthlySeasonalEnergyPerFloor, monthlyFromDailyPerFloor } from '../utils/calc'
import { exportPDF, exportExcel } from '../utils/export'
import { captureSvgAsPngById } from '../utils/capture'
import SeasonalReport from './SeasonalReport'
import CompareMonthly from './CompareMonthly'
import MonthlyFromDaily from './MonthlyFromDaily'

export default function Report({ floors, scenarios, coolingCOP, heatingCOP, tariff, coolC, heatC, address }) {
  const results = sumHouseLoads(floors)
  const totalCoolingKW = results.totalCoolingW / 1000
  const totalHeatingKW = results.totalHeatingW / 1000

  const scenCool = scenarioEnergy(totalCoolingKW, scenarios, coolingCOP, tariff)
  const scenHeat = scenarioEnergy(totalHeatingKW, scenarios, heatingCOP, tariff)

  // For exports
  const seasonal = monthlySeasonalEnergy(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff || 0)
  const monthlyDaily = monthlyFromDaily(totalCoolingKW, totalHeatingKW, scenarios, coolingCOP, heatingCOP, tariff || 0)
  const perFloorSeasonal = monthlySeasonalEnergyPerFloor(floors, scenarios, coolingCOP, heatingCOP, coolC, heatC, tariff || 0)
  const perFloorMonthlyDaily = monthlyFromDailyPerFloor(floors, scenarios, coolingCOP, heatingCOP, tariff || 0)

  const summary = { totalCoolingKW, totalHeatingKW }


  async function handleExport(which='pdf') {
    const images = {}
    try { images.seasonalBar = await captureSvgAsPngById('seasonal-bar', 1000, 500, 'white', 3) } catch(e) {}
    try { images.seasonalPie = await captureSvgAsPngById('seasonal-pie', 800, 600, 'white', 3) } catch(e) {}
    try { images.monthlyBar = await captureSvgAsPngById('monthly-bar', 1200, 600, 'white', 3) } catch(e) {}
    try { images.monthlyPie = await captureSvgAsPngById('monthly-pie', 800, 600, 'white', 3) } catch(e) {}
    try { images.compareBar = await captureSvgAsPngById('compare-bar', 1100, 520, 'white', 3) } catch(e) {}
    if (which==='pdf') {
      exportPDF(summary, results.roomBreakdown, scenCool, scenHeat, tariff || 0, seasonal, monthlyDaily, perFloorSeasonal, perFloorMonthlyDaily, images, address||'')
    } else {
      exportExcel(summary, results.roomBreakdown, scenCool, scenHeat, tariff || 0, seasonal, monthlyDaily, perFloorSeasonal, perFloorMonthlyDaily, images, address||'')
    }
  }

  return (
    <div className="card">
      <h2>Report (NZ Units) — Daily</h2>
      <div className="row">
        <div className="col">
          <div className="badge">Totals</div>
          <div className="muted">Cooling Load</div>
          <div style={{fontSize:24, fontWeight:700}}>{totalCoolingKW.toFixed(2)} kW</div>
        </div>
        <div className="col">
          <div className="badge">Totals</div>
          <div className="muted">Heating Load</div>
          <div style={{fontSize:24, fontWeight:700}}>{totalHeatingKW.toFixed(2)} kW</div>
        </div>
        <div className="col">
          <div className="badge">Rate</div>
          <div className="muted">NZD/kWh</div>
          <div style={{fontSize:24, fontWeight:700}}>{tariff ? tariff.toFixed(2) : '—'}</div>
        </div>
      </div>

      <details open>
        <summary><h3 style={{marginTop: 12}}>Room Breakdown</h3></summary>
      <div style={{overflowX:'auto'}}>
        <table>
          <thead>
            <tr>
              <th>Floor</th><th>Room</th><th>Cooling (W)</th><th>Heating (W)</th><th>WFR</th><th>Infil</th><th>Ducts</th>
            </tr>
          </thead>
          <tbody>
            {results.roomBreakdown.map((r,i)=>(
              <tr key={i}>
                <td>{r.floor}</td>
                <td>{r.room}</td>
                <td>{Math.round(r.coolingW)}</td>
                <td>{Math.round(r.heatingW)}</td>
                <td>{(r.wfr*100).toFixed(1)}%</td>
                <td>{r.infilF.toFixed(2)}</td>
                <td>{r.ductsMult.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </details>

      <h3 style={{marginTop: 12}}>Energy Scenarios (Daily)</h3>
      <div className="grid">
        <div className="span-6">
          <div className="badge">Cooling (COP {coolingCOP})</div>
          <table>
            <thead><tr><th>Scenario</th><th>kWh</th><th>NZ$</th></tr></thead>
            <tbody>
              {scenCool.map((s,i)=>(<tr key={i}><td>{s.name}</td><td>{s.kWh.toFixed(2)}</td><td>{tariff? (s.cost.toFixed(2)) : '—'}</td></tr>))}
            </tbody>
          </table>
        </div>
        <div className="span-6">
          <div className="badge">Heating (COP {heatingCOP})</div>
          <table>
            <thead><tr><th>Scenario</th><th>kWh</th><th>NZ$</th></tr></thead>
            <tbody>
              {scenHeat.map((s,i)=>(<tr key={i}><td>{s.name}</td><td>{s.kWh.toFixed(2)}</td><td>{tariff? (s.cost.toFixed(2)) : '—'}</td></tr>))}
            </tbody>
          </table>
        </div>
      </div>

      <MonthlyFromDaily
        floors={floors}
        floorsSummary={results}
        scenarios={scenarios}
        coolingCOP={coolingCOP}
        heatingCOP={heatingCOP}
        tariff={tariff}
      />

      <CompareMonthly floorsSummary={results} scenarios={scenarios} coolingCOP={coolingCOP} heatingCOP={heatingCOP} coolC={coolC} heatC={heatC} tariff={tariff} />

      <SeasonalReport
        floors={floors}
        floorsSummary={results}
        scenarios={scenarios}
        coolingCOP={coolingCOP}
        heatingCOP={heatingCOP}
        coolC={coolC}
        heatC={heatC}
        tariff={tariff}
      />

      <div style={{display:'flex', gap:8, marginTop: 12}}>
        <button className="btn" onClick={()=>handleExport('pdf')}>Export PDF</button>
        <button className="btn secondary" onClick={()=>handleExport('xlsx')}>Export Excel</button>
      </div>

      <p className="muted" style={{marginTop:12}}>
        Simplified estimator using rule-of-thumb loads. Occupants are included in loads; seasonal energy uses Auckland monthly averages; monthly-from-daily multiplies by calendar days with no climate scaling.
      </p>
    </div>
  )
}
