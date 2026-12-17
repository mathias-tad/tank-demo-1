import { useState, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { tankLevelData, ridgelineData } from '../mockData'
import { ACCENT } from '../theme'

const RIDGE_COLORS = [
  '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7', '#0369a1', '#075985',
]

function domainData(domain) {
  if (domain === '1D') return { data: tankLevelData.slice(-24), label: 'Last 24 Hours' }
  if (domain === '3D') return { data: tankLevelData.slice(-72), label: 'Last 3 Days' }
  if (domain === '7D') return { data: tankLevelData, label: 'Last 7 Days' }
  const ext = [...tankLevelData, ...tankLevelData, ...tankLevelData, ...tankLevelData].slice(0, 720)
  return { data: ext, label: 'Last 30 Days' }
}

export default function GraphSection({ tank }) {
  const [mode, setMode] = useState('level') // 'level' | 'ridge'
  const [domain, setDomain] = useState(() => localStorage.getItem('ee_saved_duration') || '7D')
  const [promptDuration, setPromptDuration] = useState(null)

  const height = tank?.height || 57
  const scale = height / 57
  const highSet = Number((height * 0.85).toFixed(1))
  const lowSet = Number((height * 0.65).toFixed(1))

  const { data: displayData, label } = useMemo(() => domainData(domain), [domain])

  const handleSelectDuration = (d) => {
    setDomain(d)
    setPromptDuration(d)
  }

  const saveDuration = () => {
    if (promptDuration) localStorage.setItem('ee_saved_duration', promptDuration)
    setPromptDuration(null)
  }

  const trendOption = useMemo(() => {
    const scaledValues = displayData.map((d) => Number((d.value * scale).toFixed(2)))
    return {
      backgroundColor: 'transparent',
      grid: { left: 54, right: 18, top: 26, bottom: 32 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: ACCENT,
        borderWidth: 1,
        textStyle: { color: '#0f172a', fontSize: 12 },
        formatter: (params) => {
          const p = params?.[0]
          if (!p) return ''
          return `<div><strong>${p.axisValue}</strong><br/>Level: <strong style="color:${ACCENT}">${p.value} ft</strong></div>`
        },
      },
      xAxis: {
        type: 'category',
        data: displayData.map((d) => d.time),
        boundaryGap: false,
        axisLabel: { color: '#64748b', fontSize: 10, interval: Math.max(1, Math.floor(displayData.length / 7)), formatter: (v) => v.split(' ')[0] },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisTick: { show: false },
        splitLine: { show: true, lineStyle: { color: '#f1f5f9', type: 'dashed' } },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: Math.ceil(height * 1.05),
        axisLabel: { color: '#64748b', fontSize: 10, formatter: '{value} ft' },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
      },
      series: [{
        name: 'Water Level',
        type: 'line',
        data: scaledValues,
        smooth: 0.25,
        symbol: 'none',
        lineStyle: { color: ACCENT, width: 2.6 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(2, 132, 199, 0.36)' },
              { offset: 1, color: 'rgba(2, 132, 199, 0.03)' },
            ],
          },
        },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(56, 189, 248, 0.10)' },
          data: [[{ yAxis: lowSet }, { yAxis: highSet }]],
        },
        markPoint: {
          symbolSize: 38,
          label: { fontSize: 9, color: '#fff', formatter: '{c}' },
          itemStyle: { color: '#0369a1' },
          data: [
            { type: 'max', name: 'Peak' },
            { type: 'min', name: 'Low' },
          ],
        },
        markLine: {
          silent: true,
          symbol: 'none',
          label: { fontSize: 10, position: 'insideEndTop' },
          data: [
            { yAxis: highSet, lineStyle: { color: '#0284c7', type: 'dashed', width: 1.4 }, label: { color: '#0369a1', formatter: `Stop Fill ${highSet} ft` } },
            { yAxis: lowSet, lineStyle: { color: '#f59e0b', type: 'dashed', width: 1.4 }, label: { color: '#b45309', formatter: `Start Fill ${lowSet} ft` } },
          ],
        },
      }],
    }
  }, [displayData, height, scale, highSet, lowSet])

  const ridgeOption = useMemo(() => {
    const days = ridgelineData.slice(-17)
    const total = days.length
    return {
      backgroundColor: 'transparent',
      grid: { left: 72, right: 18, top: 14, bottom: 28 },
      tooltip: {
        trigger: 'item',
        backgroundColor: '#fff',
        borderColor: ACCENT,
        borderWidth: 1,
        textStyle: { color: '#0f172a', fontSize: 11 },
        formatter: (p) => {
          const [hr, , rawFt, date] = p.data
          return `<div><strong>${date} @ ${String(hr).padStart(2, '0')}:00</strong><br/>Level: <strong style="color:${ACCENT}">${Number(rawFt * scale).toFixed(1)} ft</strong></div>`
        },
      },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`),
        boundaryGap: false,
        axisLabel: { color: '#64748b', fontSize: 9, interval: 3 },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: total + 0.6,
        interval: 1,
        axisLabel: {
          color: '#64748b',
          fontSize: 9,
          formatter: (val) => {
            const idx = total - 1 - val
            return days[idx] ? days[idx].date : ''
          },
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#f1f5f9' } },
      },
      series: days.map((dayObj, idx) => {
        const yOffset = total - 1 - idx
        const color = RIDGE_COLORS[idx % RIDGE_COLORS.length]
        const data = dayObj.values.map((val, hr) => {
          const norm = ((val - 35) / 17) * 1.35
          return [hr, Number((yOffset + norm).toFixed(3)), val, dayObj.date]
        })
        return {
          type: 'line',
          name: dayObj.date,
          z: idx + 2,
          encode: { x: 0, y: 1 },
          data,
          smooth: 0.38,
          symbol: 'none',
          lineStyle: { width: idx === total - 1 ? 2 : 1.3, color },
          areaStyle: { color, opacity: 0.55 },
        }
      }),
    }
  }, [scale])

  return (
    <div className="graph-section">
      <div className="graph-card">
        <div className="graph-card-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <span className="graph-card-title">
            {mode === 'level' ? `Water Level — ${label}` : 'Daily Fill Cycle Ridgeline (17-Day)'}
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="domain-toggle">
              <button type="button" className={`domain-btn${mode === 'level' ? ' active' : ''}`} onClick={() => setMode('level')}>Level Graph</button>
              <button type="button" className={`domain-btn${mode === 'ridge' ? ' active' : ''}`} onClick={() => setMode('ridge')}>Ridgeline</button>
            </div>
            {mode === 'level' && (
              <div className="domain-toggle">
                {['1D', '3D', '7D', '30D'].map((d) => (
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
          key={`${mode}-${domain}-${tank?.id || 't'}`}
          option={mode === 'level' ? trendOption : ridgeOption}
          notMerge
          style={{ height: '300px', width: '100%' }}
        />
      </div>
    </div>
  )
}
