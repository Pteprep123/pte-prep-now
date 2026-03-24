import type { DashboardMetrics } from './dashboardMetrics.ts'

function starsHtml(n: number): string {
  const full = '★'
  const empty = '☆'
  return Array.from({ length: 5 }, (_, i) => `<span class="pte-dash-star ${i < n ? 'is-on' : ''}">${i < n ? full : empty}</span>`).join('')
}

function trendBadge(k: keyof DashboardMetrics['trendDeltaPct'], m: DashboardMetrics): string {
  const pct = m.trendDeltaPct[k]
  const up = m.trendDeltaUp[k]
  if (pct === 0 && m.trend[k].every((v) => v === 0)) {
    return `<span class="pte-dash-trend pte-dash-trend--flat">—</span>`
  }
  const arrow = up ? '↑' : '↓'
  const cls = up ? 'pte-dash-trend--up' : 'pte-dash-trend--down'
  return `<span class="pte-dash-trend ${cls}">${pct}% ${arrow}</span>`
}

function taskBars(tasks: DashboardMetrics['speakingTasks']): string {
  return tasks
    .map(
      (t) => `
    <div class="pte-dash-task-row">
      <span class="pte-dash-task-icon" aria-hidden="true">${t.icon}</span>
      <div class="pte-dash-task-meta">
        <span class="pte-dash-task-name">${t.label}</span>
        <div class="pte-dash-task-track" role="progressbar" aria-valuenow="${t.pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="pte-dash-task-fill" style="width:${t.pct}%"></div>
        </div>
      </div>
      <span class="pte-dash-task-pct">${t.pct}%</span>
    </div>`,
    )
    .join('')
}

/** Dashboard charts + stats embedded on the Home page (single-page layout). */
export function renderHomeDashboardSection(m: DashboardMetrics): string {
  const enablingHtml = m.enabling
    .map(
      (e) => `
      <div class="pte-dash-enabling-row">
        <span class="pte-dash-enabling-label">${e.label}</span>
        <div class="pte-dash-enabling-stars">${starsHtml(e.stars)}</div>
        <span class="pte-dash-enabling-score muted">${e.scoreLabel}</span>
      </div>`,
    )
    .join('')

  const mini = (key: keyof DashboardMetrics['trend'], title: string) => `
    <div class="pte-dash-mini-chart">
      <div class="pte-dash-mini-head">
        <span class="pte-dash-mini-title">${title}</span>
        ${trendBadge(key, m)}
      </div>
      <div class="pte-dash-canvas-wrap">
        <canvas id="pte-dash-chart-${key}" aria-label="${title} trend"></canvas>
      </div>
    </div>`

  return `
  <div id="prep-overview" class="pte-home-dashboard" tabindex="-1">
    <div class="pte-home-dashboard__head">
      <h2 class="pte-home-dashboard__title">Your prep overview</h2>
      <p class="pte-home-dashboard__sub">Track practice activity and task completion. <strong>Not</strong> official PTE scores — keep practicing to move the trends up.</p>
      <div class="pte-home-dashboard__meta">
        <span class="pte-home-dashboard__pill">${m.programLabel}</span>
        <span class="pte-home-dashboard__attempts muted">${m.totalAttempts} saved attempts</span>
      </div>
    </div>
    <section class="pte-dash-row pte-dash-row--charts pte-home-dashboard__charts">
      ${mini('speaking', 'Speaking')}
      ${mini('writing', 'Writing')}
      ${mini('reading', 'Reading')}
      ${mini('listening', 'Listening')}
    </section>
    <section class="pte-dash-row pte-dash-row--mid">
      <div class="pte-dash-card pte-dash-card--skills">
        <h3 class="pte-dash-card__title">Enabling skills <span class="muted" style="font-weight:500;font-size:14px">(illustrative)</span></h3>
        <p class="muted pte-dash-card__sub">Rough guide from your practice mix.</p>
        <div class="pte-dash-enabling-list">${enablingHtml}</div>
      </div>
      <div class="pte-dash-card pte-dash-card--gauge">
        <h3 class="pte-dash-card__title">Overall prep score</h3>
        <div class="pte-dash-gauge-wrap">
          <div class="pte-dash-gauge-canvas">
            <canvas id="pte-dash-chart-gauge" aria-label="Overall score gauge"></canvas>
          </div>
          <div class="pte-dash-gauge-score">${m.overallScore}</div>
          <div class="pte-dash-gauge-legend">
            <span><i class="pte-dash-legend-dot" style="background:#ef4444"></i> Building</span>
            <span><i class="pte-dash-legend-dot" style="background:#f97316"></i> Growing</span>
            <span><i class="pte-dash-legend-dot" style="background:#22c55e"></i> Strong</span>
          </div>
        </div>
      </div>
    </section>
    <section class="pte-dash-card pte-dash-card--wide">
      <h3 class="pte-dash-card__title">Practice by period</h3>
      <p class="muted pte-dash-card__sub">Speaking, writing, reading & listening across chunks of your saved attempts.</p>
      <div class="pte-dash-mock-canvas">
        <canvas id="pte-dash-chart-mock" height="220" aria-label="Section comparison chart"></canvas>
      </div>
    </section>
    <section class="pte-dash-row pte-dash-row--tasks">
      <div class="pte-dash-card pte-dash-card--tasks">
        <h3 class="pte-dash-card__title">Speaking tasks</h3>
        <p class="muted pte-dash-card__sub">Completed items from Practice</p>
        ${taskBars(m.speakingTasks)}
      </div>
      <div class="pte-dash-card pte-dash-card--profile">
        <div class="pte-dash-profile-header">
          <div class="pte-dash-profile-avatar" aria-hidden="true">👤</div>
          <div>
            <div class="pte-dash-profile-name">Your profile</div>
            <div class="muted small">Stored on this device</div>
          </div>
        </div>
        <dl class="pte-dash-profile-dl">
          <div><dt>Program</dt><dd>${m.programLabel}</dd></div>
          <div><dt>Attempts</dt><dd>${m.totalAttempts}</dd></div>
          <div><dt>Exam mode</dt><dd>PTE Core</dd></div>
        </dl>
        <h3 class="pte-dash-subhead">Writing tasks</h3>
        ${taskBars(m.writingTasks)}
        <a href="#/practice" class="pte-dash-cta">Open practice →</a>
      </div>
    </section>
  </div>`
}
