/** Holds chart instances for dashboard teardown without importing Chart.js in main. */

type Destroyable = { destroy: () => void }

const stack: Destroyable[] = []

export function registerDashboardChart(chart: Destroyable): void {
  stack.push(chart)
}

export function destroyDashboardCharts(): void {
  while (stack.length) {
    const c = stack.pop()
    try {
      c?.destroy()
    } catch {
      /* ignore */
    }
  }
}
