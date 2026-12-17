import { useState, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { tankLevelData, ridgelineData, alarmData, thirtyDayDates } from '../mockData'
import { ACCENT } from '../theme'

const RIDGE_PALETTE = [
  '#0ea5e9','#38bdf8','#7dd3fc','#bae6fd','#0284c7','#0369a1','#075985'
]

function domainData(domain) {
  if (domain === '1D') return { data: tankLevelData.slice(-24), label: 'Last 24 Hours' }
  if (domain === '3D') return { data: tankLevelData.slice(-72), label: 'Last 3 Days' }
  if (domain === '7D') return { data: tankLevelData, label: 'Last 7 Days' }
  return { data: tankLevelData, label: 'Last 30 Days' }
}

export default function GraphSection({ tank }) {
  const [mode, setMode] = useState('level') // 'level' | 'ridge'
  const [domain, setDomain] = useState(() => localStorage.getItem('ee_saved_duration') || '7D')
  const [promptDuration, setPromptDuration] = useState(null)
  const { data: displayData, label } = useMemo(() => domainData(domain), [domain])

  const handleSelectDuration = (d) => {
    setDomain(d)
    setPromptDuration(d)
  }

  const saveDuration = () => {
    if (promptDuration) localStorage.setItem('ee_saved_duration', promptDuration)
    setPromptDuration(null)
  }

  const trendOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 54, right: 16, top: 18, bottom: 32 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e2e8f0',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    xAxis: {
      type: 'category',
      data: displayData.map(d => d.time),
      boundaryGap: false,
      axisLabel: { color: '#94a3b8', fontSize: 10, interval: 'auto', formatter: v => v.split(' ')[0] },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: tank.height + 2,
      axisLabel: { color: '#94a3b8', fontSize: 10, formatter: '{value} ft' },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
    },
    series: [{
      type: 'line',
      data: displayData.map(d => d.value),
      smooth: 0.35,
      symbol: 'none',
      lineStyle: { color: ACCENT, width: 2.5 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: ACCENT + '40' }, { offset: 1, color: ACCENT + '00' }]
        }
      },
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: '#f59e0b', type: 'dashed', width: 1.5 },
        label: { fontSize: 10, color: '#f59e0b', formatter: `Fill Stop ${(tank.height * 0.85).toFixed(1)} ft` },
        data: [{ yAxis: tank.height * 0.85 }]
      }
    }]
  }), [displayData, tank])

  const ridgeOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 54, right: 16, top: 12, bottom: 28 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e2e8f0',
      textStyle: { color: '#1e293b', fontSize: 11 }
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`),
      boundaryGap: false,
      axisLabel: { color: '#94a3b8', fontSize: 9, interval: 3 },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8', fontSize: 9, formatter: '{value}' },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f1f5f9' } }
    },
    series: ridgelineData.slice(0, 7).map((dayObj, i) => ({
      type: 'line',
      name: dayObj.date,
      data: dayObj.values,
      smooth: 0.38,
      symbol: 'none',
      lineStyle: { width: 1.5, color: RIDGE_PALETTE[i], opacity: 0.8 }
    }))
  }), [])

  const alarmOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 32, right: 8, top: 8, bottom: 28 },
    xAxis: {
      type: 'category',
      data: thirtyDayDates.slice(-14),
      axisLabel: { color: '#94a3b8', fontSize: 9, interval: 3 },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8', fontSize: 9 },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f1f5f9' } }
    },
    series: [{
      type: 'bar',
      data: alarmData.slice(-14).map(v => ({
        value: v,
        itemStyle: { color: v > 3 ? '#ef4444' : v > 1 ? '#f59e0b' : ACCENT, borderRadius: [3,3,0,0] }
      })),
      barMaxWidth: 20
    }]
  }), [])

  return (
    <div className="graph-section">
      <div className="graph-card">
        <div className="graph-card-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <span className="graph-card-title">
            {mode === 'level' ? `Water Level — ${label}` : 'Daily Fill Cycle Ridgeline (7-Day)'}
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="domain-toggle">
              <button type="button" className={`domain-btn${mode === 'level' ? ' active' : ''}`} onClick={() => setMode('level')}>Level Graph</button>
              <button type="button" className={`domain-btn${mode === 'ridge' ? ' active' : ''}`} onClick={() => setMode('ridge')}>Ridgeline</button>
            </div>
            {mode === 'level' && (
              <div className="domain-toggle">
                {['1D', '3D', '7D', '30D'].map(d => (
                  <button key={d} type="button" className={`domain-btn${domain === d ? ' active' : ''}`} onClick={() => handleSelectDuration(d)}>{d}</button>
                ))}
              </div>
            )}
          </div>
        </div>
        {promptDuration && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '6px 12px', margin: '8px 0', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', fontSize: 12, color: '#1e3a8a' }}>
            <span>Set <strong>{promptDuration}</strong> duration for the next time you open the program?</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={saveDuration} style={{ background: '#0284c7', color: '#fff', border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>Yes</button>
              <button type="button" onClick={() => setPromptDuration(null)} style={{ background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: 6, padding: '3px 9px', fontSize: 11, cursor: 'pointer' }}>No</button>
            </div>
          </div>
        )}
        <ReactECharts
          option={mode === 'level' ? trendOption : ridgeOption}
          notMerge
          style={{ height: '300px', width: '100%' }}
        />
      </div>
    </div>
  )
}
