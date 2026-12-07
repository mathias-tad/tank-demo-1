import { useState, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { tankLevelData, ridgelineData, alarmData, thirtyDayDates } from '../mockData'
import { ACCENT } from '../theme'

const RIDGE_PALETTE = [
  '#0ea5e9','#38bdf8','#7dd3fc','#bae6fd','#0284c7','#0369a1','#075985'
]

function domainData(domain) {
  if (domain === '1D') return { data: tankLevelData.slice(-24), label: 'Last 24 Hours' }
  if (domain === '7D') return { data: tankLevelData, label: 'Last 7 Days' }
  return { data: tankLevelData, label: 'Last 30 Days' }
}

export default function GraphSection({ tank }) {
  const [domain, setDomain] = useState('7D')
  const { data: displayData, label } = useMemo(() => domainData(domain), [domain])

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
        <div className="graph-card-header">
          <span className="graph-card-title">Level Trend — {label}</span>
          <div className="domain-toggle">
            {['1D','7D','30D'].map(d => (
              <button key={d} type="button" className={`domain-btn${domain === d ? ' active' : ''}`} onClick={() => setDomain(d)}>{d}</button>
            ))}
          </div>
        </div>
        <ReactECharts option={trendOption} notMerge style={{ height: '180px' }} />
      </div>

      <div className="graph-card" style={{ marginTop: 10 }}>
        <div className="graph-card-header">
          <span className="graph-card-title">7-Day Daily Patterns</span>
          <span className="graph-card-sub">Hourly overlay — each line = 1 day</span>
        </div>
        <ReactECharts option={ridgeOption} style={{ height: '130px' }} />
      </div>

      <div className="graph-card" style={{ marginTop: 10 }}>
        <div className="graph-card-header">
          <span className="graph-card-title">Alarm Counts — 14 Days</span>
        </div>
        <ReactECharts option={alarmOption} style={{ height: '100px' }} />
      </div>
    </div>
  )
}
