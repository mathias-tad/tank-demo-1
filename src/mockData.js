// Deterministic SCADA telemetry mock data for TANK-04

function seededNoise(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

function formatDateLabel(month, day, year = 26) {
  return `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`
}

// 168 hourly points (7 days × 24 hrs): cycling sinusoidally between 35 and 52 ft
export const tankLevelData = Array.from({ length: 168 }, (_, i) => {
  const dayOffset = Math.floor(i / 24)
  const hour = i % 24
  const day = 11 + dayOffset // 11/11/26 .. 11/17/26
  const phase = ((hour - 4) / 24) * Math.PI * 2
  const drift = Math.sin((i / 168) * Math.PI * 2) * 1.4
  const jitter = (seededNoise(i + 1) - 0.5) * 0.9
  const raw = 43.5 + Math.sin(phase) * 7.2 + drift + jitter
  const value = Number(clamp(raw, 35.0, 52.0).toFixed(2))
  return {
    time: `11/${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:00`,
    value,
  }
})

// 17 days × 24 hourly readings (35–52 ft) for ridgeline plot
export const ridgelineData = Array.from({ length: 17 }, (_, dayIdx) => {
  const day = dayIdx + 1
  const date = formatDateLabel(11, day, 26)
  const shift = (seededNoise(dayIdx * 7 + 3) - 0.5) * 3.0
  const values = Array.from({ length: 24 }, (_, hour) => {
    const phase = ((hour - 4 + shift * 0.4) / 24) * Math.PI * 2
    const secondary = Math.cos((hour / 24) * Math.PI * 4) * 1.1
    const jitter = (seededNoise(dayIdx * 31 + hour + 11) - 0.5) * 1.0
    // Day 17 (latest) shows slightly slower fill slope in morning hours
    const slowFillBias = dayIdx === 16 && hour >= 5 && hour <= 10 ? -1.8 : 0
    const raw = 43.5 + Math.sin(phase) * 7.0 + secondary + jitter + slowFillBias
    return Number(clamp(raw, 35.0, 52.0).toFixed(2))
  })
  return { date, values }
})

// 30 daily dates for telemetry & alarm charts (10/19 .. 11/17)
export const thirtyDayDates = Array.from({ length: 30 }, (_, i) => {
  const dayNum = i + 19
  if (dayNum <= 31) {
    return `10/${String(dayNum).padStart(2, '0')}`
  }
  return `11/${String(dayNum - 31).padStart(2, '0')}`
})

// 30 daily RSSI readings (-65 to -85 dBm), ending around -72 dBm
export const rssiData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return -72
  const wave = Math.sin(i * 0.45) * 5.5
  const noise = (seededNoise(i + 101) - 0.5) * 6.0
  return Math.round(clamp(-73 + wave + noise, -85, -65))
})

// 30 daily latency readings (0.8 to 2.1 s), averaging ~1.2 s
export const latencyData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return 1.2
  const wave = Math.cos(i * 0.38) * 0.32
  const noise = (seededNoise(i + 211) - 0.5) * 0.42
  return Number(clamp(1.22 + wave + noise, 0.8, 2.1).toFixed(2))
})

// 30 daily uptime readings (95 to 100 %), averaging ~98.7%
export const uptimeData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return 99.4
  if (i === 18) return 95.8
  if (i === 9) return 96.9
  const base = 98.9 + Math.sin(i * 0.5) * 0.6 + (seededNoise(i + 307) - 0.5) * 1.1
  return Number(clamp(base, 95.0, 100.0).toFixed(1))
})

// 30 daily alarm counts (0 to 8), with occasional breaches above threshold y=5
export const alarmData = [
  1, 0, 2, 1, 0, 3, 2, 1, 6, 4,
  1, 0, 1, 2, 0, 1, 3, 7, 5, 2,
  1, 0, 1, 2, 4, 1, 0, 2, 3, 1,
]

export const dailyDateLabels = thirtyDayDates;
