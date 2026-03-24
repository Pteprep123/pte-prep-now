/**
 * Bulk generators to reach 1000 items per speaking task type (PTE Core / Academic formats).
 * Task types match common PTE prep apps (Read aloud, RS, Describe image, Respond to situation / Re-tell, ASQ).
 * All text is original practice material—not copied from third-party question banks.
 */

/** First N items in each 1000 list are marked as prediction / high-frequency style practice */
export const SPEAKING_PREDICTION_FIRST = 450

type PartialItem =
  | {
      type: 'read_aloud'
      prompt: string
      modelAnswer: string
    }
  | {
      type: 'repeat_sentence'
      prompt: string
      modelAnswer: string
    }
  | {
      type: 'describe_image'
      prompt: string
      modelAnswer: string
      imageSvg: string
    }
  | {
      type: 'respond_to_situation'
      prompt: string
      modelAnswer: string
      audioText: string
    }
  | {
      type: 'answer_short_question'
      prompt: string
      modelAnswer: string
    }
  | {
      type: 'retell_lecture'
      prompt: string
      modelAnswer: string
      audioText: string
    }

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

const barChart = (title: string, labels: string[], heights: number[]): string => {
  const maxH = Math.max(...heights, 1)
  const bars = heights
    .map((h, i) => {
      const bh = (h / maxH) * 90
      const y = 120 - bh
      const x = 25 + i * 42
      return `<rect x="${x}" y="${y}" width="32" height="${bh}" fill="${COLORS[i % COLORS.length]}"/>`
    })
    .join('')
  const labelEls = labels
    .map((l, i) => `<text x="${41 + i * 42}" y="135" text-anchor="middle" font-size="8" fill="#64748b">${l}</text>`)
    .join('')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">${title}</text>${bars}${labelEls}</svg>`
}

const pieChart = (title: string, segments: { label: string; pct: number; color: string }[]): string => {
  let offset = 0
  const parts = segments.map((s) => {
    const len = (s.pct / 100) * 314
    const el = `<circle cx="90" cy="70" r="45" fill="none" stroke="${s.color}" stroke-width="12" stroke-dasharray="${len} ${314 - len}" stroke-dashoffset="${-offset}"/>`
    offset += len
    return el
  }).join('')
  const legends = segments
    .map((s, i) => `<text x="155" y="${22 + i * 11}" font-size="7" fill="${s.color}">■ ${s.label} ${s.pct}%</text>`)
    .join('')
  return `<svg viewBox="0 0 180 140" class="pte-describe-image"><circle cx="90" cy="70" r="45" fill="none" stroke="#e2e8f0" stroke-width="12"/>${parts}<text x="90" y="68" text-anchor="middle" font-size="9" fill="#334155">${title}</text>${legends}</svg>`
}

const lineGraph = (title: string, points: number[]): string => {
  const maxP = Math.max(...points, 1)
  const pts = points.map((p, i) => `${35 + i * 45},${115 - (p / maxP) * 80}`).join(' ')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">${title}</text><polyline points="${pts}" fill="none" stroke="#3b82f6" stroke-width="2"/><text x="35" y="138" font-size="8" fill="#64748b">Start</text><text x="220" y="138" font-size="8" fill="#64748b">End</text></svg>`
}

const flowchart = (title: string, steps: string[]): string => {
  const cols = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']
  const boxes = steps
    .map((s, i) => {
      const x = 15 + (i % 3) * 88
      const y = 32 + Math.floor(i / 3) * 48
      return `<rect x="${x}" y="${y}" width="78" height="26" rx="4" fill="${cols[i % cols.length]}"/><text x="${x + 39}" y="${y + 17}" text-anchor="middle" font-size="8" fill="white">${s}</text>`
    })
    .join('')
  return `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="20" text-anchor="middle" font-size="11" fill="#334155">${title}</text>${boxes}</svg>`
}

// ----- Read aloud: 4-sentence paragraphs from rotating banks (expanded for less repetition) -----
const RA_S1 = [
  'Public services play a vital role in community wellbeing.',
  'Digital tools are transforming how teams collaborate daily.',
  'Environmental goals require commitment from every sector.',
  'Professional development helps staff adapt to new challenges.',
  'Clear communication reduces errors and improves trust.',
  'Local governments invest in infrastructure to support growth.',
  'Healthcare providers focus on prevention as well as treatment.',
  'Education prepares learners for a rapidly changing economy.',
  'Modern workplaces increasingly value flexible arrangements.',
  'Sustainable practices can reduce costs while protecting the environment.',
  'Effective leadership involves listening and adapting to feedback.',
  'International trade has connected economies across the globe.',
  'Mental health support at work improves productivity and retention.',
  'Data privacy regulations affect how organisations handle information.',
  'Creative industries contribute significantly to economic growth.',
  'Safety standards help protect workers in high-risk environments.',
]
const RA_S2 = [
  'Stakeholders expect transparency and measurable outcomes.',
  'Training and feedback loops support continuous improvement.',
  'Budget decisions must balance short-term needs with long-term plans.',
  'Citizens benefit when policies are explained in plain language.',
  'Technology can streamline processes when implemented thoughtfully.',
  'Partnerships between sectors often produce stronger results.',
  'Research continues to inform best practice across industries.',
  'Volunteers and staff together strengthen community programmes.',
  'Regular audits help ensure compliance and identify gaps.',
  'Customer needs should drive product and service design.',
  'Flexible schedules can improve work-life balance for many.',
  'Diverse teams often generate more innovative solutions.',
  'Supply chain disruptions have highlighted the need for resilience.',
  'Mentoring programmes support career growth and knowledge transfer.',
  'Local communities benefit from investment in public spaces.',
  'Skills development remains critical in a changing job market.',
]
const RA_S3 = [
  'Implementation timelines should be realistic and well communicated.',
  'Regular monitoring helps identify issues before they escalate.',
  'Success depends on coordination across departments and teams.',
  'Resources must be allocated fairly and tracked responsibly.',
  'Open forums allow residents to share concerns and suggestions.',
  'Quality assurance checks maintain consistent service standards.',
  'Innovation should be tested before wider rollout.',
  'Documentation ensures knowledge is retained when staff change.',
  'Feedback from users can guide product improvements.',
  'Risk assessments help prioritise mitigation efforts.',
  'Cross-border cooperation supports shared environmental goals.',
  'Employee wellbeing programmes often reduce absenteeism.',
  'Standardised procedures improve consistency and reduce errors.',
  'Long-term planning helps organisations weather economic cycles.',
  'Accessibility features benefit a wider range of users.',
  'Performance reviews can align individual and organisational goals.',
]
const RA_S4 = [
  'Further updates will be shared as the programme progresses.',
  'Anyone with questions is encouraged to contact the project office.',
  'The next review is scheduled once initial data has been collected.',
  'Thank you for your patience during this transition period.',
  'Together we can achieve the targets set for this year.',
  'Details are available on the official website and notice boards.',
  'Your participation and feedback remain highly valued.',
  'We remain committed to safety, inclusion, and excellence.',
  'Please refer to the attached guidelines for full information.',
  'Follow-up sessions will be arranged for those who wish to learn more.',
  'Progress will be reported at the next quarterly meeting.',
  'Support is available through the help desk during business hours.',
  'Best practices from this initiative may be shared across the organisation.',
  'We welcome suggestions for how to improve future arrangements.',
  'The team will continue to monitor outcomes and adjust as needed.',
  'Resources and training materials are being updated regularly.',
]

export function generateReadAloudBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  const n1 = RA_S1.length
  const n2 = RA_S2.length
  const n3 = RA_S3.length
  const n4 = RA_S4.length
  for (let k = 0; k < count; k++) {
    const n = offset + k
    /* Decomposed index so every n yields a distinct combo (n1*n2*n3*n4 >> 1000) */
    const s1 = RA_S1[n % n1]
    const s2 = RA_S2[Math.floor(n / n1) % n2]
    const s3 = RA_S3[Math.floor(n / (n1 * n2)) % n3]
    const s4 = RA_S4[Math.floor(n / (n1 * n2 * n3)) % n4]
    const text = `${s1} ${s2} ${s3} ${s4}`
    out.push({
      type: 'read_aloud',
      prompt: 'Read this paragraph aloud clearly. In the real exam, passages are about 4–5 lines.',
      modelAnswer: text,
    })
  }
  return out
}

// ----- Repeat sentence (expanded banks for less repetition) -----
const RS_A = [
  'The quarterly', 'The annual', 'The regional', 'The internal', 'The external', 'The proposed', 'The revised', 'The final',
  'The next', 'The latest', 'The updated', 'The new', 'The current', 'The preliminary', 'The draft', 'The summary',
]
const RS_B = [
  'review will begin', 'report will be sent', 'meeting will start', 'deadline has been set', 'policy will apply', 'training will cover', 'survey will close', 'upgrade will finish',
  'results will follow', 'feedback is welcome', 'changes take effect', 'schedule has been confirmed', 'documents are ready', 'registration opens', 'consultation runs', 'evaluation continues',
]
const RS_C = [
  'on Monday morning.', 'by the end of the week.', 'after the holiday break.', 'once approval is received.', 'according to the new guidelines.', 'for all team members.', 'without further delay.', 'as previously announced.',
  'in the main conference room.', 'via the online portal.', 'within the next few days.', 'subject to confirmation.', 'as part of the programme.', 'when capacity allows.', 'prior to the deadline.', 'following the initial review.',
]

/** Optional closing tail so combinations > 1000 unique repeat sentences */
const RS_TAIL = [
  '', ' Thank you.', ' Please confirm.', ' As discussed.', ' Without delay.', ' For all teams.', ' As scheduled.', ' Immediately.',
  ' Kind regards.', ' Best wishes.', ' Take care.', ' Stay in touch.', ' Let me know.', ' Thank you in advance.', ' Please advise.', ' As requested.',
]

export function generateRepeatBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  const na = RS_A.length
  const nb = RS_B.length
  const nc = RS_C.length
  const nt = RS_TAIL.length
  for (let k = 0; k < count; k++) {
    const n = offset + k
    const a = RS_A[n % na]
    const b = RS_B[Math.floor(n / na) % nb]
    const c = RS_C[Math.floor(n / (na * nb)) % nc]
    const t = RS_TAIL[Math.floor(n / (na * nb * nc)) % nt]
    const s = `${a} ${b} ${c}${t}`.replace(/\s+/g, ' ').trim()
    out.push({
      type: 'repeat_sentence',
      prompt: 'Repeat this sentence (or type what you would say):',
      modelAnswer: s,
    })
  }
  return out
}

// ----- Describe image (unique SVG per index) -----
export function generateDescribeImageBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  for (let k = 0; k < count; k++) {
    const i = offset + k
    const mod = i % 4
    let svg: string
    let prompt: string
    let modelAnswer: string
    const DI_ANSWERS_BAR = [
      'This bar chart compares four categories. The tallest bar indicates the highest value; the shortest shows the lowest. Differences between categories are clear.',
      'The chart displays four values labelled A through D. One category stands out as highest; another is lowest. The overall pattern shows variation across the set.',
      'Four bars are shown with different heights. The top performer and bottom performer are easily identified. Summarise the main contrasts and any trend.',
    ]
    const DI_ANSWERS_PIE = [
      'This pie chart splits a whole into segments A–D. The largest slice takes the biggest share; smaller segments represent lesser proportions. All parts sum to 100 percent.',
      'The chart divides the total across four categories. Dominant and minor segments are visible. Describe which category leads and how the rest compare.',
      'Four segments make up this pie. One or two dominate; others are smaller. Explain the distribution in your own words.',
    ]
    const DI_ANSWERS_LINE = [
      'The line shows change over time. There are rises and falls; the overall trend may be up, down, or flat. Summarise the movement and any notable points.',
      'This graph tracks values from start to end. The curve is not smooth; describe the main pattern and whether the outcome is higher or lower than the start.',
      'The line fluctuates across the period. Identify peaks, troughs, and the general direction. Conclude with a brief summary of the trend.',
    ]
    const DI_ANSWERS_FLOW = [
      'The flowchart shows steps in sequence. Each box connects to the next. Describe the flow from first stage to last.',
      'This diagram outlines a process with several stages. Boxes are linked in order. Summarise the main steps and where the process ends.',
      'A multi-step process is illustrated. Follow the path from beginning to end. Explain what happens at each stage.',
    ]
    if (mod === 0) {
      const h1 = 30 + (i * 7) % 71
      const h2 = 25 + (i * 13) % 66
      const h3 = 40 + (i * 17) % 51
      const h4 = 20 + (i * 19) % 61
      svg = barChart(`Series ${i + 1}`, ['A', 'B', 'C', 'D'], [h1, h2, h3, h4])
      prompt = 'Describe this bar chart.'
      modelAnswer = DI_ANSWERS_BAR[i % DI_ANSWERS_BAR.length]
    } else if (mod === 1) {
      const p1 = 25 + (i % 20)
      const p2 = 20 + ((i * 3) % 25)
      const p3 = 15 + ((i * 5) % 20)
      const p4 = 100 - p1 - p2 - p3
      const segs = [
        { label: 'A', pct: p1, color: '#3b82f6' },
        { label: 'B', pct: p2, color: '#22c55e' },
        { label: 'C', pct: p3, color: '#f59e0b' },
        { label: 'D', pct: Math.max(5, p4), color: '#ef4444' },
      ]
      const sum = segs.reduce((a, s) => a + s.pct, 0)
      segs.forEach((s) => {
        s.pct = Math.round((s.pct / sum) * 100)
      })
      svg = pieChart(`Split ${i + 1}`, segs)
      prompt = 'Describe this pie chart.'
      modelAnswer = DI_ANSWERS_PIE[i % DI_ANSWERS_PIE.length]
    } else if (mod === 2) {
      const base = 40 + (i % 30)
      const pts = [base, base + (i % 15), base - (i % 10), base + (i % 20), base + 5, base + (i % 12)]
      svg = lineGraph(`Trend ${i + 1}`, pts.map((p) => Math.max(10, p)))
      prompt = 'Describe this line graph.'
      modelAnswer = DI_ANSWERS_LINE[i % DI_ANSWERS_LINE.length]
    } else {
      const steps = [`Step ${i % 9}`, `Step ${(i + 1) % 9}`, `Step ${(i + 2) % 9}`, `Step ${(i + 3) % 9}`]
      svg = flowchart(`Process ${i + 1}`, steps)
      prompt = 'Describe this flowchart.'
      modelAnswer = DI_ANSWERS_FLOW[i % DI_ANSWERS_FLOW.length]
    }
    out.push({ type: 'describe_image', prompt, modelAnswer, imageSvg: svg })
  }
  return out
}

// ----- Respond to situation (expanded scenarios + varied model answers) -----
const R_OPEN = ['Your manager says:', 'A colleague says:', 'A customer says:', 'Your supervisor emails:', 'A client asks:', 'A team member asks:', 'A vendor emails:']
const R_MID = [
  '"We need a short update by five today."', '"Can someone cover my shift tomorrow?"', '"The document has errors on page three."', '"We are unhappy with the delay."',
  '"Is there a discount for early payment?"', '"I have not received the confirmation email."', '"Could you join the call at short notice?"', '"The equipment stopped working this morning."',
  '"When can we expect the revised proposal?"', '"The invoice amount does not match our records."', '"I need an extension on the deadline."', '"Can we reschedule to next Tuesday?"',
  '"There is a conflict with another meeting."', '"Who should I contact for technical support?"', '"The delivery address has changed."', '"Please confirm receipt of my last message."',
]

const R_MODEL = [
  'I understand. I will address this right away and keep you updated. If you need anything else, please let me know. I aim to resolve it by the agreed time.',
  'Thank you for raising this. I will look into it and get back to you within the next few hours. I will confirm once it is done.',
  'I apologise for the inconvenience. I will sort this out as soon as possible and update you. Please let me know if you have any other concerns.',
  'I will handle this. I will check the details and respond today. I will keep you informed of any progress.',
  'Understood. I will prioritise this and ensure it is resolved promptly. I will follow up with you once complete.',
  'I appreciate you letting me know. I will take action immediately and send you a confirmation. Thank you for your patience.',
]

export function generateRespondBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  const no = R_OPEN.length
  const nm = R_MID.length
  for (let k = 0; k < count; k++) {
    const n = offset + k
    const open = R_OPEN[n % no]
    const mid = R_MID[Math.floor(n / no) % nm]
    const scenario = `${open} ${mid} [Situation ${n + 1}]`
    const modelAnswer = R_MODEL[n % R_MODEL.length]
    out.push({
      type: 'respond_to_situation',
      prompt: `Scenario: ${scenario} How would you respond? (Type as if speaking, about 40 seconds)`,
      modelAnswer,
      audioText: scenario,
    })
  }
  return out
}

// ----- Answer short question (expanded for less repetition) -----
const ASQ_TOPICS: { q: string; a: string }[] = [
  { q: 'What do we call a person who studies the sea?', a: 'An oceanographer.' },
  { q: 'Which metal is often used for wiring?', a: 'Copper.' },
  { q: 'What is the opposite of generous?', a: 'Selfish or stingy.' },
  { q: 'Which instrument measures temperature?', a: 'A thermometer.' },
  { q: 'What do we call frozen rain?', a: 'Hail or sleet.' },
  { q: 'Which gas makes up most of the air we breathe?', a: 'Nitrogen.' },
  { q: 'What is the study of diseases called?', a: 'Pathology.' },
  { q: 'What do we call a person who flies spacecraft?', a: 'An astronaut.' },
  { q: 'Which ocean is the largest?', a: 'The Pacific Ocean.' },
  { q: 'What is the opposite of shallow?', a: 'Deep.' },
  { q: 'What do we call a group of fish?', a: 'A school of fish.' },
  { q: 'Which planet is sixth from the sun?', a: 'Saturn.' },
  { q: 'What is the capital of Norway?', a: 'Oslo.' },
  { q: 'What do we call a person who makes laws?', a: 'A legislator or politician.' },
  { q: 'Which vitamin do we get from sunlight?', a: 'Vitamin D.' },
  { q: 'What is the opposite of permanent?', a: 'Temporary.' },
  { q: 'What do we call the study of heredity?', a: 'Genetics.' },
  { q: 'Which gas do plants release during photosynthesis?', a: 'Oxygen.' },
  { q: 'What is the capital of Vietnam?', a: 'Hanoi.' },
  { q: 'What do we call a person who cuts stone for buildings?', a: 'A mason.' },
  { q: 'Which organ pumps blood around the body?', a: 'The heart.' },
  { q: 'What is the study of weather called?', a: 'Meteorology.' },
  { q: 'Which shape has three sides?', a: 'A triangle.' },
  { q: 'What do we call a baby dog?', a: 'A puppy.' },
  { q: 'What is the capital of Egypt?', a: 'Cairo.' },
  { q: 'Which planet is known for its rings?', a: 'Saturn.' },
  { q: 'What do we call a period of ten years?', a: 'A decade.' },
  { q: 'Which sense do we use to smell?', a: 'Smell or the nose.' },
  { q: 'What is the opposite of ancient?', a: 'Modern.' },
  { q: 'Which continent has the most people?', a: 'Asia.' },
  { q: 'What do we call a person who designs buildings?', a: 'An architect.' },
]

const ASQ_PREFIXES = ['', 'Quick check — ', 'Can you answer: ', 'In brief: ', 'One fact: ', 'Common question: ', 'Tell me: ', 'What is: ']

export function generateAnswerShortBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  const nTop = ASQ_TOPICS.length
  const nPre = ASQ_PREFIXES.length
  for (let k = 0; k < count; k++) {
    const i = offset + k
    const t = ASQ_TOPICS[i % nTop]
    const cycle = Math.floor(i / nTop)
    const prefix = ASQ_PREFIXES[cycle % nPre]
    const band = Math.floor(i / (nTop * nPre))
    /* Unique prompt across repeated topic×prefix cycles */
    const prompt =
      band > 0 ? `${prefix}${t.q} (practice ${band + 1})` : `${prefix}${t.q}`
    out.push({
      type: 'answer_short_question',
      prompt,
      modelAnswer: t.a,
    })
  }
  return out
}

// ----- Re-tell lecture (expanded topics + varied model answers) -----
const RT_TOPICS = [
  'workplace flexibility', 'renewable energy adoption', 'public health campaigns', 'urban transport planning', 'online security habits',
  'customer experience design', 'team psychological safety', 'food supply chains', 'lifelong learning trends', 'water conservation',
  'artificial intelligence ethics', 'small business finance', 'cultural diversity at work', 'waste reduction programmes', 'youth employment schemes',
  'remote collaboration tools', 'mental health at work', 'carbon footprint reduction', 'supply chain resilience', 'digital literacy',
]

const RT_S1 = [
  'Experts note that awareness has grown steadily.',
  'The speaker emphasised practical steps listeners can take.',
  'Several examples were given from different countries.',
  'The main argument linked costs, benefits, and risks.',
  'Historical context was mentioned at the beginning.',
  'Future trends were discussed toward the end.',
  'Key statistics were presented to support the argument.',
  'Case studies illustrated the main points effectively.',
  'The audience was encouraged to take action.',
  'Challenges and opportunities were both addressed.',
]
const RT_S2 = [
  'Policy makers and businesses both have a role to play.',
  'Individuals can contribute through everyday choices.',
  'Technology is accelerating change in this area.',
  'Training and communication remain important challenges.',
  'Measurement and reporting help track progress over time.',
  'Stakeholder engagement improves acceptance of new ideas.',
  'Investment in research is needed for long-term gains.',
  'Collaboration across sectors can drive faster progress.',
  'Regulation and incentives can support the transition.',
  'Public awareness campaigns have proven effective.',
]

const RT_MODEL = [
  (t: string) => `The lecture discussed ${t}. It highlighted key trends and practical implications. The speaker also mentioned challenges and possible responses. Overall the talk connected individual actions with wider outcomes.`,
  (t: string) => `The talk focused on ${t}. Main points included benefits, challenges, and what individuals and organisations can do. The speaker provided examples and recommended next steps.`,
  (t: string) => `The speaker covered ${t}. Several themes emerged: the need for change, current barriers, and opportunities. The audience was encouraged to consider their role.`,
  (t: string) => `The lecture addressed ${t}. Key takeaways were the importance of collaboration, the role of technology, and the impact of individual choices. The speaker concluded with actionable recommendations.`,
]

export function generateRetellBulk(count: number, offset: number): PartialItem[] {
  const out: PartialItem[] = []
  const nt = RT_TOPICS.length
  const n1 = RT_S1.length
  const n2 = RT_S2.length
  for (let k = 0; k < count; k++) {
    const n = offset + k
    const topic = RT_TOPICS[n % nt]
    const a = RT_S1[n % n1]
    const b = RT_S2[Math.floor(n / nt) % n2]
    const c = RT_S1[Math.floor(n / (nt * n2)) % n1]
    const audioText = `${a} ${b} ${c} Lecture clip ${n + 1}.`.replace(/\s+/g, ' ')
    const modelAnswer = RT_MODEL[n % RT_MODEL.length](topic)
    out.push({
      type: 'retell_lecture',
      prompt: `You heard a short talk related to ${topic}. Summarize the main points in 2–3 sentences. (Click Play to hear it again)`,
      modelAnswer,
      audioText,
    })
  }
  return out
}
