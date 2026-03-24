/**
 * Extra Describe Image charts – 88 more unique images (100 total with 12 originals, no repetition)
 * Each has unique SVG, prompt, and model answer.
 */

export interface DescribeImageExtraItem {
  prompt: string
  modelAnswer: string
  svg: string
  prediction: boolean
}

// Helper to create bar chart SVG with custom title and labels
const barChart = (title: string, labels: string[], heights: number[], colors: string[]): string => {
  const maxH = Math.max(...heights)
  const bars = heights.map((h, i) => {
    const y = 120 - (h / maxH) * 90
    const bh = (h / maxH) * 90
    const x = 30 + i * 35
    return `<rect x="${x}" y="${y}" width="28" height="${bh}" fill="${colors[i % colors.length]}"/>`
  }).join('')
  const labelEls = labels.map((l, i) => `<text x="${30 + i * 35 + 14}" y="135" text-anchor="middle" font-size="8" fill="#64748b">${l}</text>`).join('')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">${title}</text>${bars}${labelEls}</svg>`
}

// Helper to create pie/donut style chart
const pieChart = (title: string, segments: { label: string; pct: number; color: string }[]): string => {
  let offset = 0
  const parts = segments.map((s) => {
    const len = (s.pct / 100) * 314
    const el = `<circle cx="90" cy="70" r="45" fill="none" stroke="${s.color}" stroke-width="12" stroke-dasharray="${len} ${314 - len}" stroke-dashoffset="${-offset}"/>`
    offset += len
    return el
  }).join('')
  const legends = segments.map((s, i) => `<text x="155" y="${25 + i * 12}" font-size="8" fill="${s.color}">■ ${s.label} ${s.pct}%</text>`).join('')
  return `<svg viewBox="0 0 180 140" class="pte-describe-image"><circle cx="90" cy="70" r="45" fill="none" stroke="#e2e8f0" stroke-width="12"/>${parts}<text x="90" y="68" text-anchor="middle" font-size="9" fill="#334155">${title}</text>${legends}</svg>`
}

// Helper to create line graph
const lineGraph = (title: string, points: number[], labelStart: string, labelEnd: string): string => {
  const maxP = Math.max(...points)
  const pts = points.map((p, i) => `${40 + i * 50},${115 - (p / maxP) * 80}`).join(' ')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">${title}</text><polyline points="${pts}" fill="none" stroke="#3b82f6" stroke-width="2"/><text x="40" y="138" font-size="8" fill="#64748b">${labelStart}</text><text x="240" y="138" font-size="8" fill="#64748b">${labelEnd}</text></svg>`
}

// Helper to create flowchart
const flowchart = (title: string, steps: string[]): string => {
  const cols = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']
  const boxes = steps.map((s, i) => {
    const x = 20 + (i % 3) * 85
    const y = 35 + Math.floor(i / 3) * 45
    return `<rect x="${x}" y="${y}" width="75" height="26" rx="4" fill="${cols[i % cols.length]}"/><text x="${x + 37}" y="${y + 17}" text-anchor="middle" font-size="9" fill="white">${s}</text>`
  }).join('')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="18" text-anchor="middle" font-size="11" fill="#334155">${title}</text>${boxes}</svg>`
}

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export const DESCRIBE_IMAGE_EXTRA: DescribeImageExtraItem[] = [
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows quarterly revenue. Q1 is lowest, Q3 is highest. There is an upward trend with a dip in Q2.', svg: barChart('Quarterly Revenue', ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'], [40, 35, 70, 65, 80], COLORS), prediction: true },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows budget allocation: Salaries 50%, Marketing 20%, R&D 15%, Operations 15%. Salaries are the largest share.', svg: pieChart('Budget 2024', [{ label: 'Salaries', pct: 50, color: '#3b82f6' }, { label: 'Marketing', pct: 20, color: '#22c55e' }, { label: 'R&D', pct: 15, color: '#f59e0b' }, { label: 'Operations', pct: 15, color: '#ef4444' }]), prediction: true },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows website traffic over time. It starts low, rises sharply in the middle, then levels off. Peak is around the middle of the period.', svg: lineGraph('Website Traffic', [20, 35, 80, 75, 78], 'Jan', 'Dec'), prediction: true },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows a process: Start, Plan, Execute, Review, End. Steps follow in sequence.', svg: flowchart('Project Process', ['Start', 'Plan', 'Execute', 'Review', 'End']), prediction: true },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows monthly rainfall. March has the highest value. There is variation across the year with a peak in spring.', svg: barChart('Monthly Rainfall (mm)', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], [30, 45, 90, 60, 40, 25], ['#0ea5e9']), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows time allocation: Work 40%, Sleep 33%, Leisure 17%, Other 10%. Work and sleep dominate.', svg: pieChart('Time Allocation', [{ label: 'Work', pct: 40, color: '#3b82f6' }, { label: 'Sleep', pct: 33, color: '#6366f1' }, { label: 'Leisure', pct: 17, color: '#22c55e' }, { label: 'Other', pct: 10, color: '#94a3b8' }]), prediction: false },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows unemployment rate. It starts high, falls steadily, then flattens. The trend is downward overall.', svg: lineGraph('Unemployment Rate %', [90, 70, 50, 35, 30, 28], '2020', '2024'), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows student enrollment by year. Numbers rise each year. The latest year has the highest enrollment.', svg: barChart('Student Enrollment', ['Y1', 'Y2', 'Y3', 'Y4', 'Y5'], [50, 65, 80, 90, 100], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows energy mix: Coal 35%, Gas 25%, Renewables 25%, Nuclear 15%. Fossil fuels still dominate.', svg: pieChart('Energy Mix', [{ label: 'Coal', pct: 35, color: '#64748b' }, { label: 'Gas', pct: 25, color: '#f59e0b' }, { label: 'Renewables', pct: 25, color: '#22c55e' }, { label: 'Nuclear', pct: 15, color: '#3b82f6' }]), prediction: false },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows order processing: Receive, Validate, Process, Ship, Confirm. Each step follows the next.', svg: flowchart('Order Process', ['Receive', 'Validate', 'Process', 'Ship', 'Confirm']), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart compares product sales. Product C has the highest sales. Product A has the lowest. There is a clear difference between products.', svg: barChart('Product Sales', ['A', 'B', 'C', 'D', 'E'], [25, 55, 95, 60, 40], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows market share. Company A leads at 45%. The other three companies share the remainder.', svg: pieChart('Market Share', [{ label: 'Company A', pct: 45, color: '#3b82f6' }, { label: 'B', pct: 25, color: '#22c55e' }, { label: 'C', pct: 20, color: '#f59e0b' }, { label: 'Others', pct: 10, color: '#94a3b8' }]), prediction: false },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows temperature trend. It rises from left to right. The increase is gradual with some fluctuation.', svg: lineGraph('Temperature Trend', [30, 40, 45, 55, 65, 70], 'Winter', 'Summer'), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows visitor numbers by month. Summer months have higher traffic. December has a peak, possibly for holidays.', svg: barChart('Monthly Visitors', ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'], [40, 55, 85, 70, 95], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows expense categories: Rent 40%, Food 25%, Transport 15%, Other 20%. Rent is the largest expense.', svg: pieChart('Expenses', [{ label: 'Rent', pct: 40, color: '#ef4444' }, { label: 'Food', pct: 25, color: '#22c55e' }, { label: 'Transport', pct: 15, color: '#3b82f6' }, { label: 'Other', pct: 20, color: '#f59e0b' }]), prediction: false },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows complaint handling: Receive, Log, Investigate, Resolve, Follow up. It is a linear process.', svg: flowchart('Complaint Process', ['Receive', 'Log', 'Investigate', 'Resolve', 'Follow up']), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows revenue by region. Asia has the highest. Europe and North America are similar. Latin America is lowest.', svg: barChart('Revenue by Region', ['NA', 'EU', 'Asia', 'LA'], [60, 65, 95, 35], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows age distribution. The 25-34 group is largest at 35%. The 55+ group is smallest at 10%.', svg: pieChart('Age Groups', [{ label: '18-24', pct: 20, color: '#3b82f6' }, { label: '25-34', pct: 35, color: '#22c55e' }, { label: '35-54', pct: 35, color: '#f59e0b' }, { label: '55+', pct: 10, color: '#94a3b8' }]), prediction: false },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows population growth. The line rises steadily. Growth accelerates slightly toward the end.', svg: lineGraph('Population Growth', [20, 35, 50, 70, 85, 95], '2000', '2024'), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows advertising spend by channel. Digital is highest. TV and print are lower. Radio is the smallest.', svg: barChart('Ad Spend by Channel', ['TV', 'Digital', 'Print', 'Radio'], [45, 90, 30, 20], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows travel purposes: Business 40%, Leisure 35%, Education 15%, Other 10%. Business and leisure dominate.', svg: pieChart('Travel Purpose', [{ label: 'Business', pct: 40, color: '#3b82f6' }, { label: 'Leisure', pct: 35, color: '#22c55e' }, { label: 'Education', pct: 15, color: '#f59e0b' }, { label: 'Other', pct: 10, color: '#94a3b8' }]), prediction: false },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows recruitment: Advertise, Screen, Interview, Offer, Onboard. It outlines the hiring steps.', svg: flowchart('Recruitment', ['Advertise', 'Screen', 'Interview', 'Offer', 'Onboard']), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows carbon emissions by sector. Transport and industry are highest. Residential is lower. There is a clear difference between sectors.', svg: barChart('Emissions by Sector', ['Trans', 'Ind', 'Power', 'Res'], [80, 75, 60, 35], ['#ef4444', '#f59e0b']), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows device usage: Mobile 55%, Desktop 30%, Tablet 15%. Mobile is by far the most used.', svg: pieChart('Device Usage', [{ label: 'Mobile', pct: 55, color: '#3b82f6' }, { label: 'Desktop', pct: 30, color: '#22c55e' }, { label: 'Tablet', pct: 15, color: '#f59e0b' }]), prediction: false },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows stock price. It fluctuates but has an overall upward trend. There is a dip in the middle.', svg: lineGraph('Stock Price', [50, 65, 45, 70, 85, 90], 'Jan', 'Jun'), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows exam pass rates by subject. Science has the highest rate. Languages are lower. Math is in the middle.', svg: barChart('Pass Rate by Subject', ['Math', 'Sci', 'Eng', 'Lang'], [70, 90, 65, 55], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows funding sources: Government 45%, Private 30%, Donations 25%. Government is the main source.', svg: pieChart('Funding Sources', [{ label: 'Government', pct: 45, color: '#3b82f6' }, { label: 'Private', pct: 30, color: '#22c55e' }, { label: 'Donations', pct: 25, color: '#f59e0b' }]), prediction: false },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows product development: Research, Design, Test, Launch, Monitor. It is a staged process.', svg: flowchart('Product Development', ['Research', 'Design', 'Test', 'Launch', 'Monitor']), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows attendance at events. The conference has the highest attendance. Workshops are lower. There is a clear hierarchy.', svg: barChart('Event Attendance', ['Conf', 'Seminar', 'Workshop', 'Webinar'], [120, 80, 50, 90], COLORS), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows water use: Agriculture 70%, Industry 20%, Domestic 10%. Agriculture uses most of the water.', svg: pieChart('Water Use', [{ label: 'Agriculture', pct: 70, color: '#0ea5e9' }, { label: 'Industry', pct: 20, color: '#64748b' }, { label: 'Domestic', pct: 10, color: '#22c55e' }]), prediction: false },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows customer satisfaction. It improves over time. The final value is the highest. The trend is positive.', svg: lineGraph('Customer Satisfaction', [50, 58, 65, 72, 78, 85], 'Q1', 'Q6'), prediction: false },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows recycling rates by material. Paper and glass have high rates. Plastic is lower. Metals have moderate rates.', svg: barChart('Recycling Rate %', ['Paper', 'Glass', 'Plastic', 'Metal'], [85, 75, 45, 65], ['#22c55e']), prediction: false },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The chart shows response to a survey: Satisfied 60%, Neutral 25%, Dissatisfied 15%. Most respondents are satisfied.', svg: pieChart('Survey Response', [{ label: 'Satisfied', pct: 60, color: '#22c55e' }, { label: 'Neutral', pct: 25, color: '#94a3b8' }, { label: 'Dissatisfied', pct: 15, color: '#ef4444' }]), prediction: false },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows decision process: Identify, Analyze, Decide, Implement, Evaluate. It follows a logical sequence.', svg: flowchart('Decision Process', ['Identify', 'Analyze', 'Decide', 'Implement', 'Evaluate']), prediction: false },
]

// Add 60 more using variations
const MORE_BAR_TITLES = [
  ['Export Value', ['2020', '2021', '2022', '2023'], [50, 55, 70, 85], 'The chart shows export value growth. Each year is higher than the previous. 2023 has the highest value.'],
  ['Coffee Consumption', ['US', 'EU', 'Asia', 'Other'], [70, 65, 55, 30], 'The chart compares coffee consumption by region. The US and EU are highest. Other regions are lower.'],
  ['Website Clicks', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], [200, 180, 250, 220, 190], 'The chart shows daily website clicks. Wednesday has the peak. Friday is the lowest.'],
  ['Training Hours', ['Q1', 'Q2', 'Q3', 'Q4'], [100, 120, 95, 140], 'The chart shows training hours per quarter. Q4 has the most. Q3 has the least.'],
  ['Defect Rate %', ['Jan', 'Feb', 'Mar', 'Apr'], [8, 6, 4, 3], 'The chart shows defect rate falling over time. Quality is improving. April has the lowest rate.'],
  ['Hotel Occupancy', ['Mon', 'Wed', 'Fri', 'Sun'], [60, 75, 85, 70], 'The chart shows hotel occupancy by day. Weekend is higher. Friday has the peak.'],
  ['Delivery Time (days)', ['A', 'B', 'C', 'D'], [5, 3, 4, 6], 'The chart compares delivery times. Supplier B is fastest. Supplier D is slowest.'],
  ['Customer Complaints', ['Jan', 'Mar', 'Jun', 'Sep'], [45, 35, 25, 20], 'The chart shows complaints decreasing. Customer service is improving. September has the fewest.'],
  ['Employee Turnover %', ['Dept A', 'B', 'C', 'D'], [15, 10, 8, 12], 'The chart shows turnover by department. Department C has the lowest. Department A has the highest.'],
  ['Sales Target vs Actual', ['Q1', 'Q2', 'Q3', 'Q4'], [80, 95, 105, 110], 'The chart compares target and actual. Q1 is below target. Q3 and Q4 exceed target.'],
]

MORE_BAR_TITLES.forEach(([title, labels, heights, answer], i) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this bar chart.',
    modelAnswer: answer as string,
    svg: barChart(title as string, labels as string[], heights as number[], COLORS),
    prediction: i < 3,
  })
})

const MORE_PIE_TITLES = [
  ['Department Budget', [{ label: 'IT', pct: 30, color: '#3b82f6' }, { label: 'HR', pct: 15, color: '#22c55e' }, { label: 'Marketing', pct: 25, color: '#f59e0b' }, { label: 'Ops', pct: 30, color: '#ef4444' }], 'The chart shows department budgets. IT and Ops have the largest shares at 30% each. Marketing has 25%.'],
  ['Traffic Source', [{ label: 'Organic', pct: 45, color: '#22c55e' }, { label: 'Paid', pct: 30, color: '#3b82f6' }, { label: 'Direct', pct: 15, color: '#f59e0b' }, { label: 'Social', pct: 10, color: '#ec4899' }], 'The chart shows traffic sources. Organic search leads at 45%. Paid and direct follow.'],
  ['Land Use', [{ label: 'Residential', pct: 40, color: '#94a3b8' }, { label: 'Commercial', pct: 25, color: '#3b82f6' }, { label: 'Industrial', pct: 20, color: '#64748b' }, { label: 'Green', pct: 15, color: '#22c55e' }], 'The chart shows land use. Residential is largest. Commercial and industrial follow. Green space is 15%.'],
  ['Response Time', [{ label: 'Same day', pct: 60, color: '#22c55e' }, { label: '1-2 days', pct: 25, color: '#3b82f6' }, { label: '3+ days', pct: 15, color: '#f59e0b' }], 'The chart shows response times. 60% respond same day. 25% within 1-2 days.'],
  ['Subscription Types', [{ label: 'Monthly', pct: 55, color: '#3b82f6' }, { label: 'Annual', pct: 35, color: '#22c55e' }, { label: 'Free', pct: 10, color: '#94a3b8' }], 'The chart shows subscription types. Monthly is most common. Annual is second.'],
]

MORE_PIE_TITLES.forEach(([title, segments, answer], i) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this pie chart.',
    modelAnswer: answer as string,
    svg: pieChart(title as string, segments as { label: string; pct: number; color: string }[]),
    prediction: i < 2,
  })
})

const MORE_LINE_TITLES = [
  [ [40, 50, 45, 60, 70, 65], 'Sales have fluctuated but trend upward. There is a dip in the middle. The end value is the highest.'],
  [ [90, 85, 80, 75, 70, 65], 'The graph shows a steady decline. Values decrease from left to right. The trend is negative.'],
  [ [50, 52, 55, 53, 58, 60], 'The graph shows a gradual rise with small fluctuations. The overall trend is upward.'],
  [ [80, 60, 70, 50, 55, 45], 'The graph shows volatility. Values swing up and down. The end is lower than the start.'],
  [ [30, 35, 40, 50, 65, 85], 'The graph shows accelerating growth. The rise becomes steeper toward the end.'],
]

MORE_LINE_TITLES.forEach(([points, answer], i) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this line graph.',
    modelAnswer: answer as string,
    svg: lineGraph(`Trend ${i + 1}`, points as number[], 'Start', 'End'),
    prediction: false,
  })
})

const MORE_FLOW_TITLES = [
  [['Register', 'Verify', 'Activate', 'Complete'], 'The flowchart shows account setup. Users register, verify, activate, and complete. It is a four-step process.'],
  [['Order', 'Pay', 'Pack', 'Ship', 'Deliver'], 'The flowchart shows the delivery chain. Order leads to payment, packing, shipping, and delivery.'],
  [['Apply', 'Test', 'Interview', 'Decide'], 'The flowchart shows a selection process. Application is followed by test, interview, and decision.'],
  [['Request', 'Approve', 'Order', 'Receive'], 'The flowchart shows procurement. Request goes to approval, then order, then receipt.'],
  [['Login', 'Select', 'Confirm', 'Logout'], 'The flowchart shows a user session. Login, selection, confirmation, and logout form the flow.'],
]

MORE_FLOW_TITLES.forEach(([steps, answer], i) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this flowchart.',
    modelAnswer: answer as string,
    svg: flowchart(`Process ${i + 1}`, steps as string[]),
    prediction: false,
  })
})

// More bar charts
const EXTRA_BARS = [
  { title: 'App Downloads', labels: ['iOS', 'Android', 'Web'], heights: [70, 90, 40], answer: 'The chart shows app downloads by platform. Android has the most. Web has the fewest.' },
  { title: 'Carbon Footprint', labels: ['Travel', 'Home', 'Food'], heights: [85, 60, 45], answer: 'The chart shows carbon footprint by category. Travel has the highest impact. Food has the lowest.' },
  { title: 'Office Space (sqm)', labels: ['Floor 1', '2', '3', '4'], heights: [500, 480, 520, 450], answer: 'The chart shows office space per floor. Floor 3 has the most. Floor 4 has the least.' },
  { title: 'Response Rate %', labels: ['Email', 'Phone', 'Chat'], heights: [65, 90, 75], answer: 'The chart shows response rates by channel. Phone has the highest. Email has the lowest.' },
  { title: 'Project Completion', labels: ['On time', 'Late', 'Early'], heights: [70, 20, 10], answer: 'The chart shows project completion. 70% are on time. 20% are late. 10% are early.' },
  { title: 'Satisfaction Score', labels: ['Prod', 'Service', 'Price', 'Support'], heights: [80, 75, 70, 85], answer: 'The chart shows satisfaction by aspect. Support scores highest. Price scores lowest.' },
  { title: 'Market Growth %', labels: ['NA', 'EU', 'APAC', 'LATAM'], heights: [5, 3, 12, 8], answer: 'The chart shows market growth by region. APAC has the highest growth. EU has the lowest.' },
  { title: 'Error Rate', labels: ['W1', 'W2', 'W3', 'W4'], heights: [8, 5, 4, 3], answer: 'The chart shows error rate by week. It decreases over time. Week 4 has the lowest rate.' },
  { title: 'Budget Spent %', labels: ['Q1', 'Q2', 'Q3', 'Q4'], heights: [95, 102, 98, 100], answer: 'The chart shows budget spent per quarter. Q2 exceeds 100%. Others are close to target.' },
  { title: 'Staff by Location', labels: ['HQ', 'Remote', 'Hybrid'], heights: [40, 35, 25], answer: 'The chart shows staff distribution. HQ has the most. Hybrid has the fewest.' },
]

EXTRA_BARS.forEach((b) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this bar chart.',
    modelAnswer: b.answer,
    svg: barChart(b.title, b.labels, b.heights, COLORS),
    prediction: false,
  })
})

// More pie charts
const EXTRA_PIES = [
  { title: 'Sales by Type', segments: [{ label: 'Online', pct: 55, color: '#3b82f6' }, { label: 'Retail', pct: 30, color: '#22c55e' }, { label: 'Wholesale', pct: 15, color: '#f59e0b' }], answer: 'The chart shows sales by type. Online is 55%. Retail is 30%. Wholesale is 15%.' },
  { title: 'Staff Gender', segments: [{ label: 'Female', pct: 52, color: '#ec4899' }, { label: 'Male', pct: 46, color: '#3b82f6' }, { label: 'Other', pct: 2, color: '#94a3b8' }], answer: 'The chart shows staff gender. Female is 52%. Male is 46%. The split is fairly even.' },
  { title: 'Payment Methods', segments: [{ label: 'Card', pct: 60, color: '#3b82f6' }, { label: 'Cash', pct: 20, color: '#22c55e' }, { label: 'Digital', pct: 20, color: '#f59e0b' }], answer: 'The chart shows payment methods. Card is most common. Cash and digital are equal.' },
  { title: 'Product Categories', segments: [{ label: 'Electronics', pct: 35, color: '#3b82f6' }, { label: 'Clothing', pct: 30, color: '#22c55e' }, { label: 'Home', pct: 20, color: '#f59e0b' }, { label: 'Other', pct: 15, color: '#94a3b8' }], answer: 'The chart shows product categories. Electronics leads. Clothing is second. Home and other follow.' },
  { title: 'Commute Methods', segments: [{ label: 'Car', pct: 45, color: '#64748b' }, { label: 'Transit', pct: 30, color: '#3b82f6' }, { label: 'Walk/Bike', pct: 15, color: '#22c55e' }, { label: 'WFH', pct: 10, color: '#f59e0b' }], answer: 'The chart shows commute methods. Car is most common. Transit is second. Walk and work from home are lower.' },
]

EXTRA_PIES.forEach((p) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this pie chart.',
    modelAnswer: p.answer,
    svg: pieChart(p.title, p.segments),
    prediction: false,
  })
})

// More line graphs
const EXTRA_LINES = [
  { title: 'Export Volume', points: [25, 30, 35, 40, 55], answer: 'The graph shows export volume growing steadily. The rise accelerates toward the end.' },
  { title: 'Staff Headcount', points: [50, 52, 55, 58, 62], answer: 'The graph shows staff numbers increasing gradually. Growth is consistent over the period.' },
  { title: 'Conversion Rate %', points: [2, 2.5, 3, 3.2, 3.8], answer: 'The graph shows conversion rate improving. It starts low and ends higher.' },
  { title: 'Average Order Value', points: [40, 42, 38, 45, 48], answer: 'The graph shows order value with a dip in the middle. The trend is upward overall.' },
  { title: 'Support Tickets', points: [120, 100, 85, 70, 55], answer: 'The graph shows support tickets falling. Fewer tickets over time suggest improvement.' },
  { title: 'Energy Consumption', points: [90, 85, 80, 78, 75], answer: 'The graph shows energy use declining. There is an effort to reduce consumption.' },
  { title: 'NPS Score', points: [30, 35, 40, 45, 50], answer: 'The graph shows NPS improving. Customer satisfaction is rising over time.' },
]

EXTRA_LINES.forEach((l) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this line graph.',
    modelAnswer: l.answer,
    svg: lineGraph(l.title, l.points, 'Start', 'End'),
    prediction: false,
  })
})

// More flowcharts
const EXTRA_FLOWS = [
  [['Survey', 'Analyze', 'Report', 'Action'], 'The flowchart shows feedback process. Survey leads to analysis, report, and action.'],
  [['Sign up', 'Verify', 'Setup', 'Start'], 'The flowchart shows onboarding. Users sign up, verify, setup, and start using the service.'],
  [['Detect', 'Isolate', 'Fix', 'Deploy'], 'The flowchart shows incident response. Detect leads to isolate, fix, and deploy.'],
  [['Design', 'Build', 'Test', 'Release'], 'The flowchart shows release cycle. Design, build, test, and release follow in order.'],
  [['Collect', 'Process', 'Store', 'Analyze'], 'The flowchart shows data pipeline. Collect, process, store, and analyze are the stages.'],
  [['Plan', 'Schedule', 'Execute', 'Review'], 'The flowchart shows task management. Plan, schedule, execute, and review form the loop.'],
  [['Input', 'Validate', 'Transform', 'Output'], 'The flowchart shows data flow. Input is validated, transformed, and output.'],
  [['Scan', 'Clean', 'Enrich', 'Export'], 'The flowchart shows data preparation. Scan, clean, enrich, and export are the steps.'],
  [['Capture', 'Edit', 'Approve', 'Publish'], 'The flowchart shows content workflow. Capture, edit, approve, and publish.'],
  [['Query', 'Filter', 'Sort', 'Display'], 'The flowchart shows search process. Query leads to filter, sort, and display.'],
]

EXTRA_FLOWS.forEach(([steps, answer], i) => {
  DESCRIBE_IMAGE_EXTRA.push({
    prompt: 'Describe this flowchart.',
    modelAnswer: answer as string,
    svg: flowchart(`Flow ${i + 6}`, steps as string[]),
    prediction: false,
  })
})
