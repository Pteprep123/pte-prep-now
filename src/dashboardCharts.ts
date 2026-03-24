import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarController,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import type { DashboardMetrics } from './dashboardMetrics.ts'
import { registerDashboardChart } from './chartRegistry.ts'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarController,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
)

const colors = {
  speaking: '#4A76A8',
  writing: '#7CB342',
  reading: '#4A76A8',
  listening: '#7CB342',
}

function commonChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
  }
}

export function initDashboardCharts(m: DashboardMetrics): void {
  if (!document.getElementById('pte-dash-chart-speaking')) {
    return
  }
  const kinds = ['speaking', 'writing', 'reading', 'listening'] as const
  const kindLabels = { speaking: 'Speaking', writing: 'Writing', reading: 'Reading', listening: 'Listening' }

  for (const k of kinds) {
    const el = document.getElementById(`pte-dash-chart-${k}`) as HTMLCanvasElement | null
    if (!el) continue
    const c = new Chart(el, {
      type: 'line',
      data: {
        labels: m.labels7d,
        datasets: [
          {
            data: m.trend[k],
            borderColor: colors[k],
            backgroundColor: `${colors[k]}22`,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: colors[k],
          },
        ],
      },
      options: {
        ...commonChartOptions(),
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 } } },
          y: { min: 0, max: 90, ticks: { stepSize: 30, font: { size: 10 } }, grid: { color: '#e5e7eb' } },
        },
        plugins: {
          ...commonChartOptions().plugins,
          tooltip: {
            callbacks: {
              title: () => kindLabels[k],
              label: (ctx) => ` ${ctx.parsed.y} pts (practice trend)`,
            },
          },
        },
      },
    })
    registerDashboardChart(c)
  }

  const gaugeEl = document.getElementById('pte-dash-chart-gauge') as HTMLCanvasElement | null
  if (gaugeEl) {
    const score = Math.min(90, Math.max(0, m.overallScore))
    const rest = 90 - score
    const g = new Chart(gaugeEl, {
      type: 'doughnut',
      data: {
        labels: ['Score', ''],
        datasets: [
          {
            data: [score, rest],
            backgroundColor: ['#0d9488', '#e5e7eb'],
            borderWidth: 0,
            circumference: 180,
            rotation: 270,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
    })
    registerDashboardChart(g)
  }

  const mockEl = document.getElementById('pte-dash-chart-mock') as HTMLCanvasElement | null
  if (mockEl) {
    const labels = m.mockBars.map((r) => r.label)
    const b = new Chart(mockEl, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Speaking', data: m.mockBars.map((r) => r.speaking), backgroundColor: colors.speaking },
          { label: 'Writing', data: m.mockBars.map((r) => r.writing), backgroundColor: colors.writing },
          { label: 'Reading', data: m.mockBars.map((r) => r.reading), backgroundColor: colors.reading },
          { label: 'Listening', data: m.mockBars.map((r) => r.listening), backgroundColor: colors.listening },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}`,
            },
          },
        },
        scales: {
          x: { stacked: false, grid: { display: false } },
          y: { min: 0, max: 90, ticks: { stepSize: 30 } },
        },
      },
    })
    registerDashboardChart(b)
  }
}
