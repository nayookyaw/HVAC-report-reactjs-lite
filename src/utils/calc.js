import { AUCKLAND_MONTHS } from './climate'

function avgActiveDelta(months, predicate, deltaFn) {
  const active = months.filter(predicate);
  const totalDays = active.reduce((a,m)=>a + (m.days||0), 0);
  if (totalDays <= 0) return 0;
  const totalDegDays = active.reduce((a,m)=>a + deltaFn(m)*(m.days||0), 0);
  return totalDegDays / totalDays; // average degree delta per active day
}

const COOLING_W_PER_M2 = 70
const HEATING_W_PER_M2 = 50

export const infiltrationFactor = (level) => {
  switch (level) {
    case 'Tight': return 0.9
    case 'Loose': return 1.1
    default: return 1.0
  }
}

export function totalWindowArea(room) {
  if (!room.windows || !Array.isArray(room.windows)) return 0
  return room.windows.reduce((sum, w) => sum + (Number(w.area) || 0), 0)
}

export function windowSolarFactor(room) {
  const area = Number(room.area) || 0
  const tw = totalWindowArea(room)
  if (area <= 0) return { wfr: 0, coolingMult: 1.0, heatingMult: 1.0 }
  const wfr = tw / area
  let mult = 1.0
  if (wfr > 0.25) mult = 1.2
  else if (wfr > 0.15) mult = 1.1
  let avgShade = 1.0
  if (room.windows && room.windows.length) {
    const vals = room.windows.map(w => (w.shadingFactor !== undefined ? Number(w.shadingFactor) : 1.0))
    avgShade = vals.reduce((a,b)=>a+b,0) / vals.length
  }
  return { wfr, coolingMult: mult * avgShade, heatingMult: Math.max(0.9, 1.0 - (avgShade-1.0)*0.2) }
}

export function ductLossMultiplier(room) {
  if (!room.ducts) return 1.0
  const lossPct = Math.max(0, Number(room.ducts.lossPct) || 0) / 100
  const outside = room.ducts.location === 'Unconditioned'
  return outside ? (1 + lossPct) : 1.0
}

export const infiltrationFactorFromRoom = (room) => infiltrationFactor(room.infiltration || 'Average')

export function occupancyLoadW(occupants, mode='cooling') {
  const n = Math.max(0, Number(occupants) || 0)
  if (mode === 'cooling') return 75 * n
  return -50 * n
}

export function roomLoadsW(room) {
  const area = Number(room.area) || 0
  const infilF = infiltrationFactorFromRoom(room)
  const ductsMult = ductLossMultiplier(room)
  const { coolingMult, heatingMult, wfr } = windowSolarFactor(room)

  const coolBase = area * COOLING_W_PER_M2
  const heatBase = area * HEATING_W_PER_M2

  const cool = (coolBase * coolingMult * infilF + occupancyLoadW(room.occupants, 'cooling')) * ductsMult
  const heat = (heatBase * heatingMult * infilF + occupancyLoadW(room.occupants, 'heating')) * ductsMult

  return { coolingW: Math.max(0, cool), heatingW: Math.max(0, heat), wfr, infilF, ductsMult }
}

export function sumHouseLoads(floors) {
  let totalCoolingW = 0, totalHeatingW = 0
  const roomBreakdown = []
  floors.forEach((f, fi) => {
    ;(f.rooms||[]).forEach((r, ri) => {
      const loads = roomLoadsW(r)
      totalCoolingW += loads.coolingW
      totalHeatingW += loads.heatingW
      roomBreakdown.push({ floor: f.name, room: r.name || `Room ${ri+1}`, ...loads })
    })
  })
  return { totalCoolingW, totalHeatingW, roomBreakdown }
}

// --- Time helpers (no plugin) ---
function parseHHMM(str) {
  if (typeof str !== 'string') return null
  const m = str.match(/^\s*(\d{1,2}):(\d{2})\s*$/)
  if (!m) return null
  const h = Number(m[1]), min = Number(m[2])
  if (!Number.isFinite(h) || !Number.isFinite(min) || h<0 || h>23 || min<0 || min>59) return null
  return h*60 + min
}
function hoursBetween(startStr, endStr) {
  const s = parseHHMM(startStr)
  const e = parseHHMM(endStr)
  if (s == null || e == null) return 0
  let minutes = e - s
  if (minutes < 0) minutes += 24*60
  return minutes / 60
}

export function energyForSchedule(loadkW, startTime, endTime, cop=3.0) {
  const hours = hoursBetween(startTime, endTime)
  const avgPowerkW = loadkW / Math.max(0.1, cop)
  return Math.max(0, hours) * avgPowerkW
}

export function scenarioEnergy(loadkW, scenarios, cop=3.0, tariffPerKWh=0) {
  return scenarios.map(s => {
    const kWh = energyForSchedule(loadkW, s.start, s.end, cop)
    const cost = kWh * Math.max(0, Number(tariffPerKWh) || 0)
    return { name: s.name, kWh, cost }
  })
}

export function monthlySeasonalEnergy(totalCoolingKW, totalHeatingKW, scenarios, copCooling, copHeating, setCoolC, setHeatC, tariffPerKWh=0) {
  const months = AUCKLAND_MONTHS
  const avgCDDperActiveDay = avgActiveDelta(months, m=> (m.avgC - setCoolC) > 0, m=> Math.max(0, m.avgC - setCoolC));
  const avgHDDperActiveDay = avgActiveDelta(months, m=> (setHeatC - m.avgC) > 0, m=> Math.max(0, setHeatC - m.avgC));
  const results = months.map(m => {
        const degDiffCool = Math.max(0, m.avgC - setCoolC)
    const degDiffHeat = Math.max(0, setHeatC - m.avgC)
    const coolScale = avgCDDperActiveDay>0 ? (degDiffCool/avgCDDperActiveDay) : 0
    const heatScale = avgHDDperActiveDay>0 ? (degDiffHeat/avgHDDperActiveDay) : 0
    let cooling = []; let heating = []
    scenarios.forEach(s => {
      const hoursPerDay = hoursBetween(s.start, s.end)
      const coolKWh = (totalCoolingKW/Math.max(0.1, copCooling)) * coolScale * hoursPerDay * m.days
      const heatKWh = (totalHeatingKW/Math.max(0.1, copHeating)) * heatScale * hoursPerDay * m.days
      cooling.push({ name: s.name, kWh: coolKWh, cost: coolKWh * (tariffPerKWh||0) })
      heating.push({ name: s.name, kWh: heatKWh, cost: heatKWh * (tariffPerKWh||0) })
    })
    const coolingTotalKWh = cooling.reduce((a,b)=>a+b.kWh,0)
    const heatingTotalKWh = heating.reduce((a,b)=>a+b.kWh,0)
    return {
      month: m.name, avgC: m.avgC, days: m.days,
      cddPerDay: degDiffCool, hddPerDay: degDiffHeat,
      cddMonth: degDiffCool * m.days, hddMonth: degDiffHeat * m.days,
      cooling, heating, coolingTotalKWh, heatingTotalKWh,
      costCoolingNZD: coolingTotalKWh*(tariffPerKWh||0),
      costHeatingNZD: heatingTotalKWh*(tariffPerKWh||0)
    }
  })
  const annual = {
    coolingKWh: results.reduce((a,b)=>a+b.coolingTotalKWh,0),
    heatingKWh: results.reduce((a,b)=>a+b.heatingTotalKWh,0),
    cddMonth: results.reduce((a,b)=>a+(b.cddMonth||0),0),
    hddMonth: results.reduce((a,b)=>a+(b.hddMonth||0),0)
  }
  annual.costCoolingNZD = annual.coolingKWh*(tariffPerKWh||0)
  annual.costHeatingNZD = annual.heatingKWh*(tariffPerKWh||0)
  return { months: results, annual }
}

// Monthly from Daily (no climate scaling)
const MONTHS_META = [
  { name:'Jan', days:31 },{ name:'Feb', days:28 },{ name:'Mar', days:31 },
  { name:'Apr', days:30 },{ name:'May', days:31 },{ name:'Jun', days:30 },
  { name:'Jul', days:31 },{ name:'Aug', days:31 },{ name:'Sep', days:30 },
  { name:'Oct', days:31 },{ name:'Nov', days:30 },{ name:'Dec', days:31 }
]
export function monthlyFromDaily(totalCoolingKW, totalHeatingKW, scenarios, copCooling, copHeating, tariffPerKWh=0, year=null) {
  const months = MONTHS_META.map(m=>({...m}))
  if (year && ((year%4===0 && year%100!==0) || (year%400===0))) months[1].days = 29
  const dailyCool = scenarioEnergy(totalCoolingKW, scenarios, copCooling, tariffPerKWh)
  const dailyHeat = scenarioEnergy(totalHeatingKW, scenarios, copHeating, tariffPerKWh)
  const out = months.map(m=>{
    const cooling = dailyCool.map(s=>({ name:s.name, kWh:s.kWh*m.days, cost:(s.cost||0)*m.days }))
    const heating = dailyHeat.map(s=>({ name:s.name, kWh:s.kWh*m.days, cost:(s.cost||0)*m.days }))
    const coolingTotalKWh = cooling.reduce((a,b)=>a+b.kWh,0)
    const heatingTotalKWh = heating.reduce((a,b)=>a+b.kWh,0)
    return {
      month:m.name, days:m.days, cooling, heating, coolingTotalKWh, heatingTotalKWh,
      costCoolingNZD: cooling.reduce((a,b)=>a+(b.cost||0),0),
      costHeatingNZD: heating.reduce((a,b)=>a+(b.cost||0),0)
    }
  })
  const annual = {
    coolingKWh: out.reduce((a,b)=>a+b.coolingTotalKWh,0),
    heatingKWh: out.reduce((a,b)=>a+b.heatingTotalKWh,0)
  }
  annual.costCoolingNZD = out.reduce((a,b)=>a+(b.costCoolingNZD||0),0)
  annual.costHeatingNZD = out.reduce((a,b)=>a+(b.costHeatingNZD||0),0)
  return { months: out, annual }
}

// Loads by floor & per-floor annual totals
export function loadsByFloor(floors) {
  return floors.map(f=>{
    let coolW=0, heatW=0
    ;(f.rooms||[]).forEach(r=>{ const L=roomLoadsW(r); coolW+=L.coolingW; heatW+=L.heatingW })
    return { name:f.name||'Floor', coolingKW: coolW/1000, heatingKW: heatW/1000 }
  })
}
export function monthlySeasonalEnergyPerFloor(floors, scenarios, copCooling, copHeating, setCoolC, setHeatC, tariffPerKWh=0) {
  const avgCDDperActiveDay = avgActiveDelta(AUCKLAND_MONTHS, m=> (m.avgC - setCoolC)>0, m=> Math.max(0, m.avgC - setCoolC));
  const avgHDDperActiveDay = avgActiveDelta(AUCKLAND_MONTHS, m=> (setHeatC - m.avgC)>0, m=> Math.max(0, setHeatC - m.avgC));
  const hoursPerDay = scenarios.map(s=>hoursBetween(s.start,s.end)).reduce((a,b)=>a+b,0)
  return loadsByFloor(floors).map(fl=>{
    let cool=0, heat=0
    AUCKLAND_MONTHS.forEach(m=>{
          const degDiffCool = Math.max(0, m.avgC - setCoolC)
    const degDiffHeat = Math.max(0, setHeatC - m.avgC)
    const coolScale = avgCDDperActiveDay>0 ? (degDiffCool/avgCDDperActiveDay) : 0
    const heatScale = avgHDDperActiveDay>0 ? (degDiffHeat/avgHDDperActiveDay) : 0
      cool += (fl.coolingKW/Math.max(0.1,copCooling))*coolScale*hoursPerDay*m.days
      heat += (fl.heatingKW/Math.max(0.1,copHeating))*heatScale*hoursPerDay*m.days
    })
    return { floor:fl.name, coolingKWh:cool, heatingKWh:heat, costCoolingNZD: cool*(tariffPerKWh||0), costHeatingNZD: heat*(tariffPerKWh||0) }
  })
}
export function monthlyFromDailyPerFloor(floors, scenarios, copCooling, copHeating, tariffPerKWh=0, year=null) {
  const months = MONTHS_META.map(m=>({...m})); if (year && ((year%4===0 && year%100!==0)||(year%400===0))) months[1].days=29
  const totalDays = months.reduce((a,b)=>a+b.days,0)
  const hoursPerDay = scenarios.map(s=>hoursBetween(s.start,s.end)).reduce((a,b)=>a+b,0)
  return loadsByFloor(floors).map(fl=>{
    const cool = (fl.coolingKW/Math.max(0.1,copCooling))*hoursPerDay*totalDays
    const heat = (fl.heatingKW/Math.max(0.1,copHeating))*hoursPerDay*totalDays
    return { floor:fl.name, coolingKWh:cool, heatingKWh:heat, costCoolingNZD: cool*(tariffPerKWh||0), costHeatingNZD: heat*(tariffPerKWh||0) }
  })
}
