/**
 * PTE Speaking Practice – 1000 items per task type where applicable.
 * Task types align with PTE Core / Academic and common prep platforms (e.g. Read aloud, RS, DI, RTS / Re-tell, ASQ).
 * Content is original practice material—not copied from third-party question banks.
 */

import { READ_ALOUD_EXTRA, REPEAT_SENTENCES_EXTRA, RESPOND_SITUATIONS_EXTRA, ANSWER_SHORT_EXTRA, RETELL_LECTURES_EXTRA } from './speakingDataExtra'
import { DESCRIBE_IMAGE_EXTRA } from './describeImageExtra'
import {
  SPEAKING_PREDICTION_FIRST,
  generateReadAloudBulk,
  generateRepeatBulk,
  generateDescribeImageBulk,
  generateRespondBulk,
  generateAnswerShortBulk,
  generateRetellBulk,
} from './speakingBulk1000'

export type SpeakingTaskType = 'read_aloud' | 'repeat_sentence' | 'describe_image' | 'respond_to_situation' | 'retell_lecture' | 'answer_short_question'

function speakingDedupeKey(item: SpeakingItem): string {
  if (item.type === 'describe_image') {
    return `describe_image|${item.imageSvg || ''}`
  }
  if (item.type === 'retell_lecture' || item.type === 'respond_to_situation') {
    return `${item.type}|${item.audioText || ''}|${item.prompt}|${item.modelAnswer}`
  }
  return `${item.type}|${item.prompt}|${item.modelAnswer}`
}

/** Pad or trim to 1000 unique items; first SPEAKING_PREDICTION_FIRST marked as prediction */
function ensureSpeaking1000(base: SpeakingItem[], taskType: SpeakingTaskType): SpeakingItem[] {
  const seen = new Set<string>()
  const out: SpeakingItem[] = []
  for (const x of base) {
    if (x.type !== taskType) continue
    const k = speakingDedupeKey(x)
    if (seen.has(k)) continue
    seen.add(k)
    out.push({ ...x })
  }
  const gen =
    taskType === 'read_aloud'
      ? generateReadAloudBulk
      : taskType === 'repeat_sentence'
        ? generateRepeatBulk
        : taskType === 'describe_image'
          ? generateDescribeImageBulk
          : taskType === 'respond_to_situation'
            ? generateRespondBulk
            : taskType === 'retell_lecture'
              ? generateRetellBulk
              : generateAnswerShortBulk
  let offset = 0
  let safety = 0
  while (out.length < 1000 && safety < 600) {
    safety++
    const batch = gen(Math.min(250, 1000 - out.length + 40), offset)
    offset += batch.length
    for (const p of batch) {
      if (out.length >= 1000) break
      let item: SpeakingItem
      if (p.type === 'read_aloud') {
        item = { type: 'read_aloud', prompt: p.prompt, modelAnswer: p.modelAnswer, isPrediction: false }
      } else if (p.type === 'repeat_sentence') {
        item = { type: 'repeat_sentence', prompt: p.prompt, modelAnswer: p.modelAnswer, isPrediction: false }
      } else if (p.type === 'describe_image') {
        item = {
          type: 'describe_image',
          prompt: p.prompt,
          modelAnswer: p.modelAnswer,
          imageSvg: p.imageSvg,
          isPrediction: false,
        }
      } else if (p.type === 'respond_to_situation') {
        item = {
          type: 'respond_to_situation',
          prompt: p.prompt,
          modelAnswer: p.modelAnswer,
          audioText: p.audioText,
          isPrediction: false,
        }
      } else if (p.type === 'retell_lecture') {
        item = {
          type: 'retell_lecture',
          prompt: p.prompt,
          modelAnswer: p.modelAnswer,
          audioText: p.audioText,
          isPrediction: false,
        }
      } else {
        item = { type: 'answer_short_question', prompt: p.prompt, modelAnswer: p.modelAnswer, isPrediction: false }
      }
      const k = speakingDedupeKey(item)
      if (seen.has(k)) continue
      seen.add(k)
      out.push(item)
    }
    if (batch.length === 0) break
  }
  const sliced = out.slice(0, 1000)
  /** ~45% prediction, capped at SPEAKING_PREDICTION_FIRST; never mark entire short lists as prediction */
  const predictionCut = Math.min(
    SPEAKING_PREDICTION_FIRST,
    Math.max(0, Math.round(sliced.length * 0.45)),
  )
  return sliced.map((item, idx) => ({
    ...item,
    isPrediction: idx < predictionCut,
  }))
}

export interface SpeakingItem {
  type: SpeakingTaskType
  prompt: string
  modelAnswer: string
  imageSvg?: string
  audioText?: string // for Re-tell lecture / Respond to situation (play scenario)
  isPrediction?: boolean // High-frequency / prediction material (more likely in exam)
}

// SVG charts for Describe Image – 12 unique images (no repetition)
const BAR_CHART = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">Monthly Sales 2024</text><rect x="30" y="95" width="25" height="35" fill="#3b82f6"/><rect x="65" y="80" width="25" height="50" fill="#3b82f6"/><rect x="100" y="65" width="25" height="65" fill="#3b82f6"/><rect x="135" y="50" width="25" height="80" fill="#3b82f6"/><rect x="170" y="70" width="25" height="60" fill="#3b82f6"/><rect x="205" y="40" width="25" height="90" fill="#22c55e"/><rect x="240" y="25" width="25" height="105" fill="#22c55e"/><text x="42" y="135" text-anchor="middle" font-size="9" fill="#64748b">Jan</text><text x="77" y="135" text-anchor="middle" font-size="9" fill="#64748b">Mar</text><text x="112" y="135" text-anchor="middle" font-size="9" fill="#64748b">May</text><text x="147" y="135" text-anchor="middle" font-size="9" fill="#64748b">Jul</text><text x="182" y="135" text-anchor="middle" font-size="9" fill="#64748b">Sep</text><text x="217" y="135" text-anchor="middle" font-size="9" fill="#64748b">Nov</text><text x="252" y="135" text-anchor="middle" font-size="9" fill="#64748b">Dec</text></svg>`
const PIE_CHART = `<svg viewBox="0 0 180 140" class="pte-describe-image"><circle cx="90" cy="70" r="50" fill="none" stroke="#3b82f6" stroke-width="30" stroke-dasharray="78 236" stroke-dashoffset="0"/><circle cx="90" cy="70" r="50" fill="none" stroke="#22c55e" stroke-width="30" stroke-dasharray="59 255" stroke-dashoffset="-78"/><circle cx="90" cy="70" r="50" fill="none" stroke="#f59e0b" stroke-width="30" stroke-dasharray="39 275" stroke-dashoffset="-137"/><circle cx="90" cy="70" r="50" fill="none" stroke="#ef4444" stroke-width="30" stroke-dasharray="39 275" stroke-dashoffset="-176"/><text x="90" y="65" text-anchor="middle" font-size="10" fill="#334155">Workplace</text><text x="90" y="78" text-anchor="middle" font-size="10" fill="#334155">Communication</text><text x="155" y="25" font-size="9" fill="#3b82f6">■ Email 40%</text><text x="155" y="38" font-size="9" fill="#22c55e">■ Meetings 30%</text><text x="155" y="51" font-size="9" fill="#f59e0b">■ Chat 20%</text><text x="155" y="64" font-size="9" fill="#ef4444">■ Other 10%</text></svg>`
const LINE_GRAPH = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">Online vs In-Store Sales</text><polyline points="40,100 80,95 120,85 160,70 200,55 240,45" fill="none" stroke="#3b82f6" stroke-width="2"/><polyline points="40,80 80,78 120,76 160,75 200,74 240,73" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 2"/><text x="20" y="50" font-size="9" fill="#3b82f6">Online</text><text x="20" y="78" font-size="9" fill="#94a3b8">In-store</text><text x="40" y="135" font-size="9" fill="#64748b">2018</text><text x="240" y="135" font-size="9" fill="#64748b">2024</text></svg>`
const STACKED_BAR = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">Revenue by Region 2024</text><rect x="40" y="70" width="50" height="50" fill="#3b82f6"/><rect x="40" y="45" width="50" height="25" fill="#22c55e"/><rect x="40" y="25" width="50" height="20" fill="#f59e0b"/><rect x="110" y="75" width="50" height="45" fill="#3b82f6"/><rect x="110" y="55" width="50" height="20" fill="#22c55e"/><rect x="110" y="35" width="50" height="20" fill="#f59e0b"/><rect x="180" y="50" width="50" height="70" fill="#3b82f6"/><rect x="180" y="30" width="50" height="20" fill="#22c55e"/><rect x="180" y="10" width="50" height="20" fill="#f59e0b"/><text x="65" y="135" text-anchor="middle" font-size="9" fill="#64748b">N.America</text><text x="135" y="135" text-anchor="middle" font-size="9" fill="#64748b">Europe</text><text x="205" y="135" text-anchor="middle" font-size="9" fill="#64748b">Asia</text><text x="250" y="25" font-size="8" fill="#3b82f6">■ Product</text><text x="250" y="38" font-size="8" fill="#22c55e">■ Service</text><text x="250" y="51" font-size="8" fill="#f59e0b">■ Other</text></svg>`
const DONUT_CHART = `<svg viewBox="0 0 180 140" class="pte-describe-image"><circle cx="90" cy="70" r="45" fill="none" stroke="#e2e8f0" stroke-width="12"/><circle cx="90" cy="70" r="45" fill="none" stroke="#3b82f6" stroke-width="12" stroke-dasharray="113 212" stroke-dashoffset="0"/><circle cx="90" cy="70" r="45" fill="none" stroke="#22c55e" stroke-width="12" stroke-dasharray="57 268" stroke-dashoffset="-113"/><circle cx="90" cy="70" r="45" fill="none" stroke="#f59e0b" stroke-width="12" stroke-dasharray="42 283" stroke-dashoffset="-170"/><circle cx="90" cy="70" r="45" fill="none" stroke="#ef4444" stroke-width="12" stroke-dasharray="53 272" stroke-dashoffset="-212"/><text x="90" y="65" text-anchor="middle" font-size="10" fill="#334155">Household</text><text x="90" y="78" text-anchor="middle" font-size="10" fill="#334155">Expenses</text><text x="155" y="22" font-size="8" fill="#3b82f6">■ Housing 35%</text><text x="155" y="35" font-size="8" fill="#22c55e">■ Food 18%</text><text x="155" y="48" font-size="8" fill="#f59e0b">■ Transport 13%</text><text x="155" y="61" font-size="8" fill="#ef4444">■ Other 34%</text></svg>`
const FLOWCHART = `<svg viewBox="0 0 260 140" class="pte-describe-image"><rect fill="#f8fafc" width="260" height="140"/><text x="130" y="18" text-anchor="middle" font-size="11" fill="#334155">Hiring Process</text><rect x="20" y="35" width="70" height="28" rx="4" fill="#3b82f6"/><text x="55" y="53" text-anchor="middle" font-size="9" fill="white">Apply</text><path d="M90 49 L110 49 L110 63 L130 63" fill="none" stroke="#64748b" stroke-width="1"/><rect x="130" y="49" width="70" height="28" rx="4" fill="#22c55e"/><text x="165" y="67" text-anchor="middle" font-size="9" fill="white">Review</text><path d="M200 63 L220 63 L220 91 L185 91" fill="none" stroke="#64748b" stroke-width="1"/><rect x="115" y="77" width="70" height="28" rx="4" fill="#f59e0b"/><text x="150" y="95" text-anchor="middle" font-size="9" fill="#1e293b">Interview</text><path d="M115 91 L95 91 L95 105 L75 105" fill="none" stroke="#64748b" stroke-width="1"/><rect x="5" y="91" width="70" height="28" rx="4" fill="#ef4444"/><text x="40" y="109" text-anchor="middle" font-size="9" fill="white">Offer</text></svg>`
const EMPLOYMENT_CHART = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">Employment by Sector</text><rect x="35" y="85" width="45" height="45" fill="#3b82f6"/><rect x="95" y="65" width="45" height="65" fill="#22c55e"/><rect x="155" y="50" width="45" height="80" fill="#f59e0b"/><rect x="215" y="35" width="45" height="95" fill="#8b5cf6"/><text x="57" y="138" text-anchor="middle" font-size="9" fill="#64748b">Retail</text><text x="117" y="138" text-anchor="middle" font-size="9" fill="#64748b">Health</text><text x="177" y="138" text-anchor="middle" font-size="9" fill="#64748b">Tech</text><text x="237" y="138" text-anchor="middle" font-size="9" fill="#64748b">Services</text></svg>`
const TEMP_GRAPH = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">Temperature (24 hours)</text><polyline points="30,90 70,85 110,75 150,60 190,50 230,55 260,65" fill="none" stroke="#ef4444" stroke-width="2"/><text x="15" y="50" font-size="8" fill="#ef4444">°C</text><text x="40" y="138" font-size="8" fill="#64748b">6am</text><text x="140" y="138" font-size="8" fill="#64748b">12pm</text><text x="240" y="138" font-size="8" fill="#64748b">6pm</text></svg>`
const MAP_DIAGRAM = `<svg viewBox="0 0 260 140" class="pte-describe-image"><rect fill="#f0fdf4" width="260" height="140"/><text x="130" y="18" text-anchor="middle" font-size="11" fill="#334155">Population Density</text><rect x="30" y="35" width="80" height="50" fill="#22c55e" opacity="0.9"/><rect x="150" y="35" width="80" height="50" fill="#22c55e" opacity="0.4"/><rect x="90" y="95" width="80" height="30" fill="#86efac"/><text x="70" y="95" text-anchor="middle" font-size="9" fill="#166534">High</text><text x="190" y="95" text-anchor="middle" font-size="9" fill="#166534">Low</text><text x="130" y="120" text-anchor="middle" font-size="9" fill="#166534">Medium</text></svg>`
const DOUBLE_BAR = `<svg viewBox="0 0 280 140" class="pte-describe-image"><rect fill="#f8fafc" width="280" height="140"/><text x="140" y="15" text-anchor="middle" font-size="11" fill="#334155">2023 vs 2024 Sales</text><rect x="35" y="75" width="25" height="55" fill="#94a3b8"/><rect x="50" y="55" width="25" height="75" fill="#3b82f6"/><rect x="95" y="80" width="25" height="50" fill="#94a3b8"/><rect x="110" y="60" width="25" height="70" fill="#3b82f6"/><rect x="155" y="65" width="25" height="65" fill="#94a3b8"/><rect x="170" y="45" width="25" height="85" fill="#3b82f6"/><rect x="215" y="50" width="25" height="80" fill="#94a3b8"/><rect x="230" y="30" width="25" height="100" fill="#3b82f6"/><text x="42" y="138" text-anchor="middle" font-size="8" fill="#64748b">Q1</text><text x="117" y="138" text-anchor="middle" font-size="8" fill="#64748b">Q2</text><text x="177" y="138" text-anchor="middle" font-size="8" fill="#64748b">Q3</text><text x="237" y="138" text-anchor="middle" font-size="8" fill="#64748b">Q4</text><text x="255" y="25" font-size="8" fill="#94a3b8">■ 2023</text><text x="255" y="38" font-size="8" fill="#3b82f6">■ 2024</text></svg>`
const WATER_CYCLE = `<svg viewBox="0 0 200 140" class="pte-describe-image"><rect fill="#f0f9ff" width="200" height="140"/><text x="100" y="18" text-anchor="middle" font-size="11" fill="#334155">Water Cycle</text><circle cx="100" cy="50" r="22" fill="none" stroke="#3b82f6" stroke-width="2"/><text x="100" y="54" text-anchor="middle" font-size="8">Clouds</text><circle cx="50" cy="95" r="18" fill="none" stroke="#0ea5e9" stroke-width="2"/><text x="50" y="99" text-anchor="middle" font-size="7">Evaporation</text><circle cx="150" cy="95" r="18" fill="none" stroke="#0ea5e9" stroke-width="2"/><text x="150" y="99" text-anchor="middle" font-size="7">Rain</text><path d="M78 62 L52 82" fill="none" stroke="#64748b" stroke-width="1"/><path d="M122 62 L148 82" fill="none" stroke="#64748b" stroke-width="1"/><path d="M50 113 L50 125 L100 125 L100 75" fill="none" stroke="#64748b" stroke-width="1"/><path d="M150 113 L150 125 L100 125" fill="none" stroke="#64748b" stroke-width="1"/></svg>`
const CUSTOMER_JOURNEY = `<svg viewBox="0 0 260 120" class="pte-describe-image"><rect fill="#fefce8" width="260" height="120"/><text x="130" y="20" text-anchor="middle" font-size="11" fill="#334155">Customer Journey</text><rect x="15" y="45" width="45" height="30" rx="4" fill="#eab308"/><text x="37" y="64" text-anchor="middle" font-size="8">Awareness</text><path d="M60 60 L80 60" fill="none" stroke="#64748b"/><rect x="80" y="45" width="45" height="30" rx="4" fill="#84cc16"/><text x="102" y="64" text-anchor="middle" font-size="8">Consider</text><path d="M125 60 L145 60" fill="none" stroke="#64748b"/><rect x="145" y="45" width="45" height="30" rx="4" fill="#22c55e"/><text x="167" y="64" text-anchor="middle" font-size="8">Purchase</text><path d="M190 60 L210 60" fill="none" stroke="#64748b"/><rect x="210" y="45" width="45" height="30" rx="4" fill="#3b82f6"/><text x="232" y="64" text-anchor="middle" font-size="8">Loyalty</text></svg>`

// ----- READ ALOUD (170) - Paragraphs 4–5 lines like real exam. 120 are Prediction material -----
const READ_ALOUD_PARAGRAPHS: { text: string; prediction: boolean }[] = [
  // Prediction material (120) – high-frequency, exam-style paragraphs
  {
    text: 'Climate change affects weather patterns, sea levels, and biodiversity across the globe. Scientists urge immediate action to reduce greenhouse gas emissions. Governments and businesses are setting targets to cut carbon footprints. Individual choices also matter, from transportation to energy use at home.',
    prediction: true,
  },
  {
    text: 'PTE Core tests everyday English for Canadian immigration and citizenship applications. The exam has three sections: Speaking and Writing, Reading, and Listening. Results are typically available within 48 hours. Practice materials and mock tests help candidates prepare effectively.',
    prediction: true,
  },
  {
    text: 'The library has evolved from a simple book repository to a vibrant community hub. Many libraries now offer digital resources, workshops, and study spaces. They remain important for education and inclusion. Free internet access helps bridge the digital divide for many users.',
    prediction: true,
  },
  {
    text: 'Remote work has become increasingly common over the past decade. Companies benefit from lower office costs and access to a global talent pool. Employees gain flexibility and avoid long commutes. However, teams must work on communication and avoid isolation.',
    prediction: true,
  },
  {
    text: 'Canadian immigration programs require proof of language proficiency. PTE Core is accepted for Express Entry and citizenship applications. The test reflects real-life communication skills. Higher scores can increase your points in the immigration system.',
    prediction: true,
  },
  {
    text: 'Sustainable energy sources such as solar and wind power are becoming more affordable. Many countries are investing in renewable infrastructure. The transition could create new jobs and reduce pollution. Storage technology is improving to address intermittent supply.',
    prediction: true,
  },
  {
    text: 'The global economy has experienced significant fluctuations in recent years. Technological change and geopolitical events have shaped markets. Businesses must adapt to remain competitive. Understanding these trends helps with career and investment decisions.',
    prediction: true,
  },
  {
    text: 'Medical research continues to advance rapidly across the world. New treatments and improved patient outcomes are the result. Collaboration between scientists and clinicians is essential. Funding and regulation remain important for continued progress.',
    prediction: true,
  },
  {
    text: 'Education systems around the world are incorporating technology. Digital tools enhance learning and engagement in the classroom. Students can access materials online at any time. Teachers play a key role in guiding effective use of these resources.',
    prediction: true,
  },
  {
    text: 'The conference will cover topics including artificial intelligence, data security, and digital transformation. Industry experts will share their insights and experience. Networking opportunities will be available throughout the event. Registration is open until the end of the month.',
    prediction: true,
  },
  {
    text: 'Public transportation reduces traffic congestion and lowers carbon emissions in urban areas. Many cities are expanding bus and rail networks. Cycling lanes and bike-sharing schemes are also growing. These options improve air quality and quality of life.',
    prediction: true,
  },
  {
    text: 'Teamwork in the workplace leads to better problem-solving and increased productivity. Diverse teams often bring different perspectives and ideas. Clear communication and mutual respect are essential. Regular feedback helps team members improve and grow.',
    prediction: true,
  },
  {
    text: 'Customer feedback helps businesses improve their products and services. Surveys and reviews provide valuable insights. Acting on feedback can build loyalty and trust. Many companies now use data analytics to understand customer needs.',
    prediction: true,
  },
  {
    text: 'The price of housing has risen in many cities due to high demand and limited supply. Young people often struggle to buy their first home. Governments are exploring policies to increase affordability. Renting remains the only option for many families.',
    prediction: true,
  },
  {
    text: 'Online banking has made it easier to manage finances from anywhere. Customers can check balances, pay bills, and transfer money with a few clicks. Security measures such as two-factor authentication protect accounts. The shift to digital banking continues to accelerate.',
    prediction: true,
  },
  {
    text: 'Canada welcomes skilled workers through programs such as Express Entry. Language tests like PTE Core demonstrate your English ability. Work experience and education are also assessed. A points-based system determines eligibility for permanent residency.',
    prediction: true,
  },
  {
    text: 'Healthy eating includes plenty of vegetables, fruits, and whole grains. Limiting sugar and processed foods can improve energy and long-term health. Portion control and regular meals help maintain a balanced diet. Small changes can make a significant difference over time.',
    prediction: true,
  },
  {
    text: 'Regular exercise improves both physical and mental health. Even short sessions can bring benefits. Walking, swimming, and cycling are accessible for most people. Consistency matters more than intensity when starting out.',
    prediction: true,
  },
  {
    text: 'Good communication skills are essential in the workplace. They help resolve conflicts and build trust with colleagues and clients. Employers often rank communication as a key requirement. Training and practice can strengthen these skills over time.',
    prediction: true,
  },
  {
    text: 'Time management is essential for test preparation and daily work. Plan your study schedule and practice under timed conditions. Break tasks into manageable blocks and take short breaks. Prioritizing helps you focus on what matters most.',
    prediction: true,
  },
  {
    text: 'Artificial intelligence is used in healthcare for diagnosis and treatment planning. It can analyze large amounts of data quickly and accurately. Ethical and regulatory issues are still being debated. Human oversight remains important for patient safety.',
    prediction: true,
  },
  {
    text: 'Sleep is essential for physical and mental health. Most adults need seven to eight hours per night. Poor sleep affects mood, memory, and concentration. Keeping a regular schedule and avoiding screens before bed can help.',
    prediction: true,
  },
  {
    text: 'Urbanization is increasing worldwide as people move to cities for jobs and services. Infrastructure, housing, and transport face growing pressure. Good planning and investment can help manage growth. Quality of life depends on how cities respond to these challenges.',
    prediction: true,
  },
  {
    text: 'The internet has transformed how people communicate, work, and learn. Access to information is now widespread and often free. However, concerns about privacy and misinformation remain. Responsible use and digital literacy are increasingly important.',
    prediction: true,
  },
  {
    text: 'Budget planning helps avoid overspending and reduces financial stress. Track your expenses and set realistic goals for saving. Small cuts in non-essential spending can add up over time. Many apps and tools can help you stay on track.',
    prediction: true,
  },
  {
    text: 'Work-life balance improves wellbeing and productivity. Flexible hours and remote options can help employees manage their time. Burnout is a growing concern in many industries. Employers are increasingly offering support and wellness programs.',
    prediction: true,
  },
  {
    text: 'Customer service training helps employees handle complaints effectively. Listening first and showing empathy can defuse difficult situations. Follow-up ensures that issues are fully resolved. Building loyalty often starts with a single positive experience.',
    prediction: true,
  },
  {
    text: 'The tourism industry creates jobs and supports local economies around the world. Sustainable tourism protects the environment and cultural heritage. Travelers can make choices that minimize their impact. Balancing growth with conservation remains a key challenge.',
    prediction: true,
  },
  {
    text: 'Online learning offers flexibility for students who work or have other commitments. Courses can be accessed from anywhere with an internet connection. Self-discipline is required to complete assignments on time. Blended models combining online and in-person learning are increasingly popular.',
    prediction: true,
  },
  {
    text: 'Research shows that reading aloud improves pronunciation and fluency in a new language. Practice regularly for the best results. Recording yourself can help you identify areas to improve. The PTE exam includes several tasks that test these skills.',
    prediction: true,
  },
  {
    text: 'Employers often rank communication as one of the most important skills. Clear speaking helps in interviews, meetings, and presentations. Writing skills matter for emails and reports. Investing in language training can boost career prospects.',
    prediction: true,
  },
  {
    text: 'The water cycle includes evaporation, condensation, precipitation, and collection. Water moves continuously through this process across the planet. Understanding the cycle helps explain weather and climate patterns. Human activity can affect this natural system.',
    prediction: true,
  },
  {
    text: 'Recycling reduces waste and conserves natural resources. Many communities now offer curbside collection for paper, plastic, and metal. Reducing and reusing are even better than recycling. Individual actions contribute to a cleaner environment.',
    prediction: true,
  },
  {
    text: 'Social media has changed how people connect and share information. It can be useful for networking and staying in touch. However, excessive use may affect mental health and productivity. Setting limits and being mindful can help balance the benefits and drawbacks.',
    prediction: true,
  },
  {
    text: 'The project deadline has been extended to the end of the month. Please submit your work and any updates by then. If you need support, contact the project manager directly. We appreciate your effort and commitment to the team.',
    prediction: true,
  },
  {
    text: 'Effective presentations start with a clear structure and a strong opening. Introduce your topic, explain your main points, and summarize at the end. Visual aids can support your message when used well. Practice helps you deliver with confidence.',
    prediction: true,
  },
  {
    text: 'Diversity in teams brings different perspectives and improves decision-making. Inclusive cultures help attract and retain talent. Companies with diverse leadership often perform better. Training and policies can support inclusion in the workplace.',
    prediction: true,
  },
  {
    text: 'Renewable energy investment has grown significantly in recent years. Solar and wind costs have fallen, making them more competitive. Governments are setting targets to cut carbon emissions. The transition to clean energy is underway in many countries.',
    prediction: true,
  },
  {
    text: 'Professional development helps employees grow and stay relevant. Many companies offer training programs and support for further education. Learning new skills can open doors to promotion. Taking initiative shows commitment to your career.',
    prediction: true,
  },
  {
    text: 'The report shows sales increased by fifteen percent last quarter. Growth was strongest in the Asian market. The team has worked hard to expand our customer base. We expect this trend to continue into next year.',
    prediction: true,
  },
  {
    text: 'Networking events help professionals build connections and share ideas. Bring business cards and be ready to chat with new people. Follow up with a brief email or message after the event. Strong networks can lead to new opportunities over time.',
    prediction: true,
  },
  {
    text: 'Quality control ensures products meet standards before they reach customers. Inspections happen at several stages of the production process. Any defects are identified and addressed early. This approach reduces waste and protects the brand reputation.',
    prediction: true,
  },
  {
    text: 'Vocabulary practice improves both speaking and writing skills. Learn a few new words each day and use them in sentences. Reading widely exposes you to new terms and context. Consistency is more important than studying for long hours occasionally.',
    prediction: true,
  },
  {
    text: 'The hotel offers free breakfast and Wi-Fi for all guests. Check-in is from three o\'clock in the afternoon. Please contact reception if you have any special requests. We hope you enjoy your stay with us.',
    prediction: true,
  },
  {
    text: 'The office will be closed for the annual team event next Friday. Regular hours resume on the following Monday. Please complete any urgent tasks before the closure. We look forward to seeing everyone at the event.',
    prediction: true,
  },
  {
    text: 'New employees receive training in their first week. HR will send the schedule and any materials by email. Please complete the induction modules before your first team meeting. Welcome aboard and good luck in your new role.',
    prediction: true,
  },
  {
    text: 'The company is committed to sustainability and reducing its environmental impact. We recycle paper, plastic, and electronics across all offices. Energy-efficient systems have been installed where possible. Your ideas for improvement are always welcome.',
    prediction: true,
  },
  {
    text: 'Please arrive ten minutes before your appointment. Late arrivals may need to reschedule. Bring any documents or forms that were requested. If you have questions, contact us by phone or email.',
    prediction: true,
  },
  // Additional paragraphs to reach 170 (50 more, some prediction, some general)
  {
    text: 'The project will be completed by the end of the quarter. Please submit your updates and progress reports weekly. The client has requested a final presentation before sign-off. Thank you for your continued effort and professionalism.',
    prediction: true,
  },
  {
    text: 'Customer satisfaction surveys help us improve our products and services. Your feedback is valuable and appreciated. We read every response and use it to guide our decisions. Thank you for taking the time to share your experience.',
    prediction: true,
  },
  // More prediction paragraphs (53 so far, add 67 to reach 120)
  { text: 'The meeting has been rescheduled to next Monday at ten o\'clock. An updated invitation will be sent to all participants. Please confirm your attendance by replying to the calendar invite. We apologise for any inconvenience caused.', prediction: true },
  { text: 'Students must bring valid identification to the exam center. Arrive at least thirty minutes before the start time. Phones and bags must be stored in the locker provided. Failure to follow these rules may result in disqualification.', prediction: true },
  { text: 'The weather is expected to improve by the weekend. However, bring a jacket as temperatures may drop in the evening. The forecast suggests sunny skies for the outdoor event. We look forward to seeing you there.', prediction: true },
  { text: 'The new policy will take effect from the beginning of next month. Please review the guidelines and share any questions with HR. Training sessions will be held for all staff members. Compliance is required for everyone in the organisation.', prediction: true },
  { text: 'The report will be available by Friday afternoon. I will send you a link as soon as it is finalised. Please let me know if you need any specific sections earlier. Thank you for your patience.', prediction: true },
  { text: 'Staff are encouraged to take regular breaks throughout the day. Research shows that short breaks improve focus and productivity. The break room is available on the second floor. Please respect the quiet zones in the building.', prediction: true },
  { text: 'The cafeteria opens at seven thirty in the morning. Breakfast options include pastries, fruit, and hot drinks. Lunch is served from twelve until two in the afternoon. Special dietary requirements can be arranged with notice.', prediction: true },
  { text: 'Please contact support if you have any questions or issues. Our team is available from nine to five on weekdays. You can reach us by phone, email, or live chat. We aim to respond within twenty-four hours.', prediction: true },
  { text: 'The event has been postponed until further notice. We will update all registered attendees as soon as a new date is confirmed. Refunds are available for those who cannot attend the new date. Thank you for your understanding.', prediction: true },
  { text: 'All visitors must sign in at the reception desk upon arrival. A visitor badge must be worn at all times. Please ensure you are escorted when moving through the building. Thank you for your cooperation.', prediction: true },
  { text: 'The shipment will arrive within five business days. You will receive a tracking number by email once it is dispatched. Please ensure someone is available to receive the delivery. Contact us if you have any concerns.', prediction: true },
  { text: 'Please update your profile with your current contact details. This helps us reach you quickly when needed. Log in to the portal and go to the account settings section. Thank you for keeping your information up to date.', prediction: true },
  { text: 'The deadline for submissions is next Friday at five o\'clock. Late submissions will not be accepted without prior approval. Please upload your work to the online portal. Contact the coordinator if you need an extension.', prediction: true },
  { text: 'The building will be closed for maintenance next weekend. Regular operations will resume on Monday morning. Please take any items you need before Friday evening. We apologise for any inconvenience.', prediction: true },
  { text: 'Please forward the documents to the HR department by end of day. Include your employee number in the subject line. Scanned copies are acceptable if original documents are not available. Thank you for your prompt response.', prediction: true },
  { text: 'The meeting room is on the second floor, next to the elevator. It can accommodate up to twelve people. Please book in advance using the online system. Projectors and whiteboards are available in all rooms.', prediction: true },
  { text: 'Coffee and tea are available in the kitchen on each floor. Help yourself and please clean up after use. Milk and sugar are in the cupboard above the sink. Let us know if supplies are running low.', prediction: true },
  { text: 'Please reply by the end of the day to confirm your attendance. We need to finalise the catering numbers by tomorrow morning. Let us know if you have any dietary requirements. We look forward to seeing you at the event.', prediction: true },
  { text: 'The presentation will last approximately thirty minutes. There will be time for questions at the end. Please mute your phone and avoid disruptions. Handouts will be distributed after the session.', prediction: true },
  { text: 'The system will be under maintenance tonight from midnight until four in the morning. You may experience brief interruptions during this period. Please save your work before logging off. We apologise for any inconvenience.', prediction: true },
  { text: 'Please ensure all files are saved before logging out. The server will be updated over the weekend. Any unsaved work may be lost during the process. Contact IT if you need assistance.', prediction: true },
  { text: 'The workshop will cover communication skills and teamwork. It is suitable for all staff levels. Participation is encouraged but not mandatory. Certificates will be provided upon completion.', prediction: true },
  { text: 'Parking is available in the underground garage. Spaces are limited so arrive early if possible. Take a ticket at the barrier and validate it at reception. Electric vehicle charging points are on level two.', prediction: true },
  { text: 'Please confirm your attendance by Monday so we can finalise arrangements. The venue has a maximum capacity of fifty people. We will send a reminder with the full programme next week. Looking forward to your participation.', prediction: true },
  { text: 'The interview will take about forty-five minutes. It will include questions about your experience and goals. Please bring a copy of your resume and references. We will notify you of the outcome within one week.', prediction: true },
  { text: 'The form must be completed in full before submission. Incomplete forms will be returned and may delay processing. Sign and date at the bottom of the last page. Contact us if you need help with any section.', prediction: true },
  { text: 'Please call back during office hours between nine and five. Our team is available Monday to Friday except public holidays. For urgent matters, leave a message and we will respond as soon as possible. Thank you for your call.', prediction: true },
  { text: 'The results will be announced next week. All candidates will receive an email with their scores. Feedback is available upon request for those who did not pass. We wish you the best of luck.', prediction: true },
  { text: 'All employees must attend the safety briefing on their first day. This is a legal requirement and cannot be skipped. The session covers fire procedures and first aid basics. Your manager will schedule a time for you.', prediction: true },
  { text: 'Please leave a message after the tone. Include your name, number, and reason for calling. We aim to return all calls within twenty-four hours. Thank you for contacting us.', prediction: true },
  { text: 'The discount applies to all items in store this weekend only. Exclusions may apply to sale items. Present this email at the checkout to receive the offer. We look forward to seeing you in store.', prediction: true },
  { text: 'Please bring a copy of your resume and two references. Dress code is business casual for the interview. The office is located near the central station. Plan to arrive about ten minutes early.', prediction: true },
  { text: 'The train departs from platform three in five minutes. Please board quickly as we cannot hold the departure. Your seat number is printed on your ticket. Have a pleasant journey.', prediction: true },
  { text: 'Please notify us of any changes to your contact details. This ensures we can reach you for important updates. You can update your information online or by visiting reception. Thank you for your cooperation.', prediction: true },
  { text: 'The discount is valid until the end of the month. After that, standard prices will apply. No further extensions can be offered. Take advantage of this offer while it lasts.', prediction: true },
  { text: 'Please complete the survey before leaving the premises. Your feedback helps us improve our service. It should take no more than five minutes. Thank you for your time and input.', prediction: true },
  { text: 'The office will reopen on Monday morning at the usual time. Emergency contacts are listed on the noticeboard. Have a safe and enjoyable long weekend. We will see you when we return.', prediction: true },
  { text: 'Please return the form by Friday to avoid any delays. Late submissions may affect your application. Keep a copy for your records before sending. Contact us if you have any questions.', prediction: true },
  { text: 'The website will be updated shortly with the new information. We apologise for any inconvenience in the meantime. You can still contact us by phone or email. Thank you for your patience.', prediction: true },
  { text: 'Please speak clearly into the microphone when recording. Find a quiet room to minimise background noise. You will have a few seconds to prepare before each task. Do your best and stay calm.', prediction: true },
  { text: 'The flight has been delayed by two hours due to weather. Refreshments will be provided for waiting passengers. We apologise for any inconvenience to your travel plans. Please check the screen for further updates.', prediction: true },
  { text: 'Please wait for the next available representative. Your call is important to us. Expected wait time is approximately five minutes. You can also use our online chat service.', prediction: true },
  { text: 'The course runs for twelve weeks with sessions every Tuesday. Homework will be assigned at the end of each class. A final assessment will take place in the last week. Certificates are awarded to those who complete the course.', prediction: true },
  { text: 'Please sign at the bottom of the page and initial any changes. Both parties should keep a copy of the signed document. Return the original to our office by post or in person. Thank you for your cooperation.', prediction: true },
  { text: 'The store closes at nine o\'clock on weekdays. Weekend hours may vary so please check the website. Last entry is fifteen minutes before closing. We look forward to serving you.', prediction: true },
  { text: 'Please provide your reference number when contacting us. This helps us locate your file quickly. You can find it on your confirmation email or letter. Thank you for your cooperation.', prediction: true },
  { text: 'The bus stops outside the main entrance every ten minutes. Tickets can be purchased from the driver or at the kiosk. Validate your ticket when boarding. Have a safe journey.', prediction: true },
  { text: 'Please double-check your spelling before submitting the form. Errors may cause delays in processing your application. Use the spell check feature if available. Thank you for your attention to detail.', prediction: true },
  { text: 'The fee is non-refundable once the service has been provided. Cancellations made more than forty-eight hours in advance may receive a partial refund. Please read the terms and conditions for full details. Contact us if you have questions.', prediction: true },
  { text: 'Please keep your receipt for your records. You may need it for returns or warranty claims. Digital receipts are also available via email. Thank you for your purchase.', prediction: true },
  { text: 'The elevator is out of order for the rest of the day. Please use the stairs or the lift in the adjacent building. We apologise for any inconvenience. Repairs are scheduled for tomorrow morning.', prediction: true },
  { text: 'Express Entry is Canada\'s main pathway for skilled workers. Points are awarded for age, education, experience, and language. PTE Core scores contribute to your total points. Higher language scores can strengthen your application significantly.', prediction: true },
  { text: 'The PTE exam uses automated scoring for fair and consistent results. Human experts also review some responses for quality assurance. You receive a score report within forty-eight hours. Understanding the format helps you prepare effectively.', prediction: true },
  { text: 'Describe image tasks in PTE always show a visual on screen. You might see a bar chart, line graph, pie chart, or photograph. Use the preparation time to note key points. Speak clearly and cover the main features.', prediction: true },
  { text: 'Respond to a situation is a PTE Core only task. You hear a scenario and have forty seconds to respond. Your answer should be relevant and address the situation. Practice helps you respond quickly and appropriately.', prediction: true },
  { text: 'Write email is part of the PTE Core writing section. Emails should have a greeting, body, and closing. The word limit is fifty to one hundred fifty words. Use clear and professional language.', prediction: true },
  { text: 'Summarize written text requires one sentence of five to seventy-five words. Capture the main idea and key details. Plan your sentence before typing. Check grammar and punctuation before submitting.', prediction: true },
  { text: 'Repeat sentence tasks test your listening and speaking skills. You hear a sentence once and must repeat it exactly. Focus on the middle of the sentence where meaning is concentrated. Start speaking as soon as you hear the beep.', prediction: true },
  { text: 'Answer short question tasks require a brief response. One word or a short phrase is usually enough. Listen carefully to the question. There is no time to prepare so respond quickly.', prediction: true },
  { text: 'Re-tell lecture appears in PTE Academic but not in PTE Core. You hear a lecture and summarize the main points. Take notes while listening as you cannot replay. Speak for about forty seconds covering key ideas.', prediction: true },
  { text: 'Read aloud tasks give you thirty to forty seconds to prepare. Use this time to read the passage silently first. Speak at a natural pace when the recording starts. Pronunciation and fluency are both scored.', prediction: true },
  { text: 'Fill in the blanks tasks test vocabulary and grammar. Read the full sentence to understand the context. Choose the word that fits both meaning and grammar. Check plural and tense when needed.', prediction: true },
  { text: 'Reorder paragraphs requires you to arrange sentences logically. Look for the topic sentence that introduces the main idea. Connectors and pronouns can help you identify sequence. The first sentence often sets the context.', prediction: true },
  { text: 'Multiple choice questions may have one or multiple correct answers. Read the instructions carefully before answering. Eliminate wrong options to narrow down your choice. Select all that apply when the question indicates.', prediction: true },
  { text: 'Write from dictation tests spelling and listening accuracy. You hear a sentence and type it exactly. Listen for articles and small words. Check your spelling before moving to the next item.', prediction: true },
  { text: 'Summarize spoken text is a listening and writing task. You hear a lecture and write a fifty to seventy word summary. Focus on the main ideas rather than every detail. Use correct grammar and punctuation.', prediction: true },
  { text: 'The speaking section contributes to both speaking and writing scores. Read aloud affects reading as well. Understand how tasks are scored to prioritise your practice. Focus on areas where you can gain the most points.', prediction: true },
  { text: 'Practice under timed conditions to simulate the real exam. Each task has a strict time limit. Learn to manage your time across the section. Rushing or spending too long can both hurt your score.', prediction: true },
  { text: 'Vocabulary building helps across all sections of the PTE exam. Learn words in context rather than isolated lists. Use new words in your speaking and writing practice. Reading widely exposes you to varied vocabulary.', prediction: true },
  { text: 'Pronunciation and oral fluency are scored in speaking tasks. Speak clearly at a natural pace. Avoid long pauses and false starts. Record yourself to identify areas for improvement.', prediction: true },
  // More prediction paragraphs (121–150) – high-frequency exam topics
  { text: 'The presentation will cover three main areas: market analysis, competitor review, and future recommendations. Each section will take approximately ten minutes. Questions are welcome at the end. Handouts will be distributed after the session.', prediction: true },
  { text: 'Professional development helps employees grow their skills and advance their careers. Many companies offer training programmes and learning budgets. Taking initiative shows commitment and can lead to promotions. Lifelong learning is increasingly important in fast-changing industries.', prediction: true },
  { text: 'The feedback from last month\'s survey has been very positive. Customers praised the quality of service and the range of products. Areas for improvement include delivery speed and packaging. We will address these in the next quarter.', prediction: true },
  { text: 'Internship programmes give students real-world experience before graduation. They help bridge the gap between academic study and employment. Many interns receive job offers at the end of their placement. Companies benefit from fresh ideas and potential future employees.', prediction: true },
  { text: 'Networking events are a great way to meet professionals in your field. Prepare a short introduction and bring business cards. Follow up with new contacts within a few days. Building relationships takes time but can open many doors.', prediction: true },
  { text: 'Stress management techniques include exercise, mindfulness, and adequate sleep. Taking regular breaks during the workday can improve focus and productivity. It is important to recognise when you need support. Many employers offer counselling or wellness programmes.', prediction: true },
  { text: 'The application process involves submitting your resume, cover letter, and references. Shortlisted candidates will be invited for an initial interview. A second interview may follow for finalists. We aim to make a decision within two weeks of the closing date.', prediction: true },
  { text: 'Digital skills are essential in almost every industry today. Basic computer literacy, data analysis, and online communication are often required. Many free resources are available for learning. Employers value candidates who can adapt to new technology.', prediction: true },
  { text: 'Leadership skills can be developed through practice and reflection. Good leaders communicate clearly and listen to their teams. They take responsibility for decisions and support their staff. Leadership training is available through many professional organisations.', prediction: true },
  { text: 'The induction programme will introduce you to the company culture and policies. You will meet key staff and receive your equipment. Health and safety training is mandatory for all new employees. Your manager will schedule a follow-up meeting within your first week.', prediction: true },
  { text: 'Flexible working arrangements can improve work-life balance for many employees. Options include part-time hours, compressed weeks, and job sharing. Not all roles can accommodate every arrangement. Discuss your needs with your manager during the hiring process.', prediction: true },
  { text: 'Conflict resolution in the workplace requires patience and good communication. Listen to all sides before forming a conclusion. Focus on interests rather than positions. A neutral mediator can help when parties cannot agree.', prediction: true },
  { text: 'The annual review is an opportunity to discuss your performance and goals. Come prepared with examples of your achievements and areas for growth. Set clear objectives for the coming year. Feedback should be constructive and two-way.', prediction: true },
  { text: 'Business ethics guide how companies treat customers, employees, and society. Transparency and honesty build trust and reputation. Ethical behaviour is often rewarded in the long term. Many organisations have a code of conduct for staff to follow.', prediction: true },
  { text: 'The newsletter will be published at the start of each month. It will include company news, staff highlights, and upcoming events. You can contribute articles by contacting the editor. Subscriptions are free for all employees.', prediction: true },
  { text: 'Cultural diversity in the workplace brings a range of perspectives and ideas. Inclusive teams often perform better and innovate more. Employers should foster an environment where everyone feels valued. Training on cultural awareness can help reduce bias.', prediction: true },
  { text: 'The budget has been approved for the next financial year. Departments will receive their allocations by the end of the week. Any requests for additional funding must be submitted in writing. Regular reviews will track spending against targets.', prediction: true },
  { text: 'Health and safety in the office is everyone\'s responsibility. Report any hazards to the facilities team immediately. Emergency exits are marked on every floor. Fire drills are held quarterly and participation is mandatory.', prediction: true },
  { text: 'The mentorship programme pairs experienced staff with newer employees. Mentors provide guidance, feedback, and career advice. Meetings can be formal or informal depending on preference. Both mentors and mentees benefit from the relationship.', prediction: true },
  { text: 'Quality assurance ensures that products and services meet agreed standards. Regular checks and audits help identify issues early. Customer complaints are logged and analysed for patterns. Continuous improvement is a key objective for the team.', prediction: true },
  { text: 'The deadline for project submissions is the fifteenth of next month. Late entries will not be considered. Please ensure all required documents are included. Contact us if you have any questions about the process.', prediction: true },
  { text: 'Workplace wellness programmes aim to support employee health and wellbeing. They may include gym memberships, mental health support, and healthy eating options. Participation is voluntary but encouraged. A healthy workforce is more productive and engaged.', prediction: true },
  { text: 'The agenda for tomorrow\'s meeting has been circulated. Please review it and come prepared to discuss the listed items. The meeting will last approximately ninety minutes. Minutes will be sent within forty-eight hours.', prediction: true },
  { text: 'Email etiquette includes using a clear subject line and professional tone. Reply within a reasonable timeframe, ideally within twenty-four hours. Avoid copying too many people unnecessarily. Proofread before sending to avoid errors.', prediction: true },
  { text: 'The performance indicators show improvement across most areas. Sales have increased by fifteen percent compared to last quarter. Customer satisfaction scores remain high. We will continue to monitor trends and adjust our strategy as needed.', prediction: true },
  { text: 'The conference will be held at the convention centre downtown. Registration opens at eight in the morning. The keynote speech begins at nine thirty. Lunch and refreshments will be provided for all attendees.', prediction: true },
  { text: 'Career progression often depends on demonstrated skills and results. Seek feedback from managers and peers to identify growth areas. Take on new challenges when opportunities arise. Document your achievements for future discussions.', prediction: true },
  { text: 'The policy on remote work has been updated effective next month. Employees may work from home up to two days per week. Core hours of ten to three must be observed for team availability. Discuss your schedule with your manager.', prediction: true },
  { text: 'Problem-solving skills are valued in every role. Break complex issues into smaller steps. Consider multiple solutions before deciding. Learn from mistakes and adjust your approach for next time.', prediction: true },
  { text: 'The open day will give potential applicants a chance to see our workplace. Tours run every hour from ten in the morning until four in the afternoon. Staff will be available to answer questions. Light refreshments will be provided.', prediction: true },
]

// Build READ_ALOUD base, then pad to 1000; prediction tier applied in ensureSpeaking1000
const READ_ALOUD: SpeakingItem[] = (() => {
  const items: SpeakingItem[] = []
  for (const p of READ_ALOUD_PARAGRAPHS) {
    items.push({
      type: 'read_aloud',
      prompt: 'Read this paragraph aloud clearly. In the real exam, passages are 4–5 lines.',
      modelAnswer: p.text,
      isPrediction: p.prediction,
    })
  }
  const generalParagraphs = [
    'The museum is open daily from nine in the morning until five in the evening. Admission is free for children under twelve. Guided tours are available on weekends. Please check the website for special exhibitions and events.',
    'The airport has several terminals connected by a free shuttle service. Allow extra time for security checks during peak periods. Lost luggage can be reported at the information desk. Flight status is displayed on screens throughout the building.',
    'The restaurant has received excellent reviews for its vegetarian options. Reservations are recommended for weekend evenings. The chef uses locally sourced ingredients when possible. We hope you enjoy your meal with us tonight.',
    'The training program runs for six weeks and covers all essential topics. Participants will receive a certificate upon completion. Sessions are held twice a week in the conference room. Please register by the end of this month.',
    'The policy covers damage to property and liability for accidents. Premiums depend on the value of your belongings and your location. Claims must be submitted within thirty days of the incident. Contact our customer service team for more details.',
    'The city council has approved funding for new cycling lanes. Construction will begin next month and take three months to complete. Residents are encouraged to share feedback during the planning phase. The project aims to reduce traffic and improve air quality.',
    'The research team published their findings in a leading journal. The study involved over one thousand participants from five countries. Results suggest a strong link between diet and mental health. Further research is needed to confirm these findings.',
    'The university offers a range of support services for international students. These include language support, career advice, and social events. Advisors are available during office hours. Visit the student centre for more information.',
    'The new bridge will reduce travel time between the two districts. Construction is expected to take eighteen months. Temporary traffic arrangements will be in place. Public consultations were held before the project began.',
    'Coffee consumption has been studied for its effects on health. Moderate intake may have some benefits for focus and alertness. Excess caffeine can cause sleep problems for some people. Individual tolerance varies widely.',
    'The supermarket will be open extended hours during the holiday period. Staff have been informed of the new schedule. Special discounts will apply on selected items. Thank you for your continued custom.',
    'Volunteers play a vital role in community organisations. They contribute time and skills without payment. Many find the experience rewarding and worthwhile. New volunteers are always welcome to join.',
    'The hotel has accessible rooms available on the ground floor. Please request these when making your reservation. Assistance is available at reception twenty-four hours a day. We aim to accommodate all guests comfortably.',
    'The survey results will be published next quarter. Respondents remained anonymous throughout the process. Your input helps shape our future decisions. We thank everyone who took part.',
    'The recycling programme has expanded to include more materials. Glass, plastic, and cardboard can now be collected. Bins are located in the courtyard. Please rinse containers before placing them in the bins.',
    'The festival attracts visitors from across the region each year. Tickets sell out quickly so book early. Parking is limited so public transport is recommended. Food and drink will be available on site.',
    'The dentist recommends check-ups every six months. Regular cleaning helps prevent decay and gum disease. Emergency appointments are available for urgent cases. Contact the surgery to schedule your next visit.',
    'The new software will be rolled out in stages. Training sessions will be provided for all staff. Support is available via the helpdesk. The transition is expected to take two weeks.',
    'The neighbourhood watch scheme has reduced local crime. Residents report suspicious activity to the coordinator. Meetings are held monthly at the community hall. New members are encouraged to join.',
    'The gym is equipped with modern cardio and weight equipment. Personal trainers are available for an additional fee. Classes run throughout the week from early morning. A membership includes access to the swimming pool.',
    'The committee meets on the first Tuesday of each month. Minutes are circulated within one week of the meeting. Items for the agenda must be submitted in advance. All members are welcome to attend.',
    'The newsletter is sent by email at the start of each month. It includes updates, tips, and upcoming events. You can unsubscribe at any time using the link below. Past issues are archived on our website.',
    'The car park has spaces reserved for electric vehicles. Charging points are located in bays one to ten. Payment can be made via the app or at the machine. Please display your ticket clearly.',
    'The play will run for three weeks from next Saturday. Matinee performances are available at weekends. Group bookings receive a ten percent discount. The box office opens at nine each morning.',
    'The seminar will explore recent developments in the field. Speakers include academics and industry professionals. Questions from the audience are welcome at the end. Light refreshments will be served during the break.',
    'The charity relies on donations to fund its work. Every contribution makes a difference. You can give online or by post. Thank you for your generosity and support.',
    'The passport office advises applying at least six weeks before travel. Processing times can be longer during peak periods. Documents must be submitted in person or by courier. Check the website for the latest requirements.',
    'The conference room can accommodate up to fifty people. Projector and whiteboard are included. Catering can be arranged upon request. Bookings are confirmed upon receipt of deposit.',
    'The local council provides grants for community projects. Applications are accepted twice a year. Guidelines and forms are available online. Successful applicants will be notified within eight weeks.',
    'The park has designated areas for picnics and barbecues. Dogs must be kept on leads at all times. Litter bins are placed throughout the grounds. The café opens at ten and closes at five.',
    'The school term begins on the first Monday of September. Parents will receive a pack with key dates and information. The uniform policy is available on the website. Please contact the office if you have any questions.',
    'The theatre is undergoing renovations until the end of the year. Alternative venues have been arranged for scheduled shows. Ticket holders will be notified of any changes. We apologise for any inconvenience caused.',
    'The consultant will present the findings at next week\'s meeting. A written report will follow shortly after. Recommendations will be discussed with stakeholders. Further action will depend on the outcome.',
    'The ferry departs every hour on the hour from pier three. The journey takes approximately forty-five minutes. Bicycles can be taken on board for a small fee. Tickets are available at the terminal or online.',
    'The newspaper has been serving the community for over fifty years. It covers local news, sports, and events. Subscriptions can be taken out for print or digital editions. Delivery is free within the town limits.',
    'The wildlife reserve is home to many native species. Visitors are asked to stay on the marked paths. Binoculars can be hired from the visitor centre. Guided walks are offered at weekends.',
    'The pharmacy is open until eight on weeknights. Prescriptions can be ordered online for collection. The pharmacist is available for advice on minor ailments. Over-the-counter medicines are displayed near the entrance.',
    'The factory has implemented new safety procedures. All staff must complete the mandatory training. Protective equipment is provided and must be worn. Incidents should be reported to the supervisor immediately.',
    'The restaurant has a dedicated menu for guests with allergies. Please inform your server of any dietary requirements. Cross-contamination is minimised through separate preparation areas. Our staff are trained to handle special requests.',
    'The art gallery will host an exhibition of local artists next month. Entry is free for children and students. The gift shop stocks prints and souvenirs. Opening hours are extended during the summer.',
    'The sports centre has facilities for swimming, tennis, and fitness. Membership includes access to all areas. Lockers and showers are available for use. Please bring your membership card when you visit.',
    'The annual report is now available for download. It summarises our activities and financial position. Copies can be requested in large print. Feedback is welcome at any time.',
    'The recruitment process typically takes two to three weeks. Shortlisted candidates will be invited for interview. References will be requested before an offer is made. We aim to notify all applicants of the outcome.',
    'The pet store offers advice on caring for your animals. Staff are trained to answer common questions. A veterinary nurse visits on Saturdays. Food and accessories are available for a range of pets.',
    'The library will host a series of author talks this autumn. Tickets are free but must be booked in advance. Each event includes a question and answer session. Refreshments will be provided.',
    'The traffic diversion will be in place for two weeks. Signage has been erected to direct motorists. Pedestrians can still access the area on foot. We apologise for any inconvenience during the works.',
  ]
  for (const p of generalParagraphs) {
    items.push({ type: 'read_aloud', prompt: 'Read this paragraph aloud clearly.', modelAnswer: p, isPrediction: false })
  }
  for (const p of READ_ALOUD_EXTRA) {
    items.push({
      type: 'read_aloud',
      prompt: 'Read this paragraph aloud clearly.',
      modelAnswer: p.text,
      isPrediction: p.prediction,
    })
  }
  return ensureSpeaking1000(items, 'read_aloud')
})()

/** Export for Question Bank and Mock test – uses full Read aloud bank (1000 items) */
export function getReadAloudParagraphs(limit?: number): string[] {
  const texts = READ_ALOUD.map((p) => p.modelAnswer)
  return limit ? texts.slice(0, limit) : texts
}

// ----- REPEAT SENTENCE – First 100 are prediction -----
const REPEAT_SENTENCES_PREDICTION = [
  'The library is closed on public holidays and weekends.',
  'Please submit your assignment before the deadline.',
  'The meeting has been rescheduled to next Monday.',
  'Students must bring their identification to the exam center.',
  'The new policy will take effect from the beginning of next month.',
  'Research shows that regular exercise improves mental health.',
  'The company announced record profits for the third quarter.',
  'All participants are required to complete the registration form.',
  'The seminar will be held in the main auditorium at three o\'clock.',
  'Environmental awareness has increased significantly in recent years.',
  'The office will be closed for the national holiday next week.',
  'Customer satisfaction is our top priority.',
  'Please check your email for the meeting invitation.',
  'The project deadline has been extended to the end of the month.',
  'We need to discuss the budget before making any decisions.',
  'The conference will be held in the main auditorium.',
  'Please submit your application before the end of the month.',
  'The weather is expected to improve by the weekend.',
  'Training sessions are held every Tuesday morning.',
  'The report will be available by Friday afternoon.',
  'Staff are encouraged to take regular breaks.',
  'The cafeteria opens at seven thirty in the morning.',
  'Please contact support if you have any questions.',
  'The event has been postponed until further notice.',
  'All visitors must sign in at the reception desk.',
  'The shipment will arrive within five business days.',
  'Please update your profile with your current contact details.',
  'The deadline for submissions is next Friday.',
  'The building will be closed for maintenance next week.',
  'Please forward the documents to the HR department.',
  'The meeting room is on the second floor.',
  'Coffee and tea are available in the kitchen.',
  'Please reply by the end of the day.',
  'The presentation will last approximately thirty minutes.',
  'The system will be under maintenance tonight.',
  'Please ensure all files are saved before logging out.',
  'The workshop will cover communication skills.',
  'Parking is available in the underground garage.',
  'Please confirm your attendance by Monday.',
  'The interview will take about forty-five minutes.',
  'The form must be completed in full.',
  'Please call back during office hours.',
  'The results will be announced next week.',
  'All employees must attend the safety briefing.',
  'Please leave a message after the tone.',
  'The discount applies to all items in store.',
  'Please bring a copy of your resume.',
  'The train departs from platform three.',
  'Please notify us of any changes.',
  'The discount is valid until the end of the month.',
  'Please complete the survey before leaving.',
  'Research shows that exercise improves concentration.',
  'The office will be closed for the public holiday.',
  'Please attach the relevant documents to your application.',
  'The meeting has been rescheduled for Thursday afternoon.',
  'All applications must be submitted before the deadline.',
  'The presentation will cover the main findings.',
  'Please ensure your contact details are up to date.',
  'The workshop will take place in the training room.',
  'Customer satisfaction is our number one priority.',
  'The report highlights key areas for improvement.',
  'Please inform us of any dietary requirements.',
  'The programme has been designed for busy professionals.',
  'All staff are invited to the annual celebration.',
  'Please complete the evaluation form before you leave.',
  'The deadline for feedback is this Friday.',
  'The results will be available within three days.',
  'Please keep your confirmation email for your records.',
  'The service will resume on Monday morning.',
  'All enquiries should be directed to the main office.',
  'The conference will be held in the city centre.',
  'Please register online to secure your place.',
  'The new procedures will be introduced gradually.',
  'All participants will receive a certificate.',
  'Please note that places are limited.',
  'The training is compulsory for all new starters.',
  'The schedule has been updated on the intranet.',
  'Please arrive at least fifteen minutes early.',
  'The campaign has exceeded our expectations.',
  'All feedback will be treated in confidence.',
  'Please refer to the attached document for details.',
  'The programme runs for six weeks.',
  'The facility is open from nine until five.',
  'Please book in advance to avoid disappointment.',
  'The review will take approximately thirty minutes.',
  'All requests must be submitted in writing.',
  'Please allow up to five working days for processing.',
  'The initiative has received positive feedback.',
  'The venue is easily accessible by public transport.',
  'Please contact us if you have any concerns.',
  'The policy applies to all employees.',
  'All materials will be provided on the day.',
  'Please check your spam folder if you do not receive the email.',
  'The event is free for all attendees.',
  'The procedure has been simplified for your convenience.',
  'Please sign and return the form by post.',
  'The feedback form will be sent after the session.',
  'All changes must be approved by your manager.',
  'Please indicate your preferred time slot.',
  'The service is available twenty-four hours a day.',
  'The discussion will focus on next year\'s strategy.',
]

const REPEAT_SENTENCES_GENERAL = [
  'Please submit your report by the end of the week.',
  'The training session starts at nine o\'clock.',
  'All staff must attend the annual meeting.',
  'The discount is valid for this month only.',
  'The office will reopen on Monday morning.',
  'Please return the form by Friday.',
  'The website will be updated shortly.',
  'Please speak clearly into the microphone.',
  'The flight has been delayed by two hours.',
  'Please wait for the next available representative.',
  'The course runs for twelve weeks.',
  'Please sign at the bottom of the page.',
  'The store closes at nine o\'clock.',
  'Please provide your reference number.',
  'The bus stops outside the main entrance.',
  'Please double-check your spelling.',
  'The fee is non-refundable.',
  'Please keep your receipt for your records.',
  'The elevator is out of order.',
  'Please book your slot in advance.',
  'The feedback was very positive.',
  'We will send a confirmation email shortly.',
  'Please fill in all required fields.',
  'The deadline has been extended to next Friday.',
  'All participants should arrive ten minutes early.',
  'The report will be published in the next edition.',
  'Please refer to the handbook for full details.',
  'The meeting has been moved to the small conference room.',
  'Training materials are available online.',
  'The project requires input from multiple departments.',
  'Please schedule a follow-up meeting for next week.',
  'The new policy takes effect from the first of next month.',
  'Customer feedback has been very encouraging.',
  'Please submit your expenses by the end of the week.',
  'The system will be upgraded over the weekend.',
  'All documents must be signed before processing.',
  'The event will be held in the main hall.',
  'Please contact the helpdesk for technical support.',
  'The budget has been approved for the next quarter.',
  'Staff are reminded to update their passwords regularly.',
  'The exhibition runs from Monday to Friday.',
  'Please ensure all data is backed up before the upgrade.',
  'The team achieved its target ahead of schedule.',
  'Application forms are available on the website.',
  'The seminar is open to all staff members.',
  'Please reply to confirm your attendance.',
  'The refund will be processed within five working days.',
  'All visitors must wear a badge at all times.',
  'The committee will meet again next month.',
  'Please check the website for the latest updates.',
  'The survey will close at the end of the week.',
  'The data will be analysed and a report produced.',
  'Please use the main entrance during office hours.',
  'The training is designed for all experience levels.',
  'We will respond to your enquiry within two working days.',
  'The meeting has been moved to the boardroom.',
  'All applications will be treated in strict confidence.',
  'The programme includes both theory and practical sessions.',
  'Please let us know if you need any assistance.',
  'The review will focus on key performance indicators.',
  'Staff are requested to attend the briefing session.',
  'The brochure contains all the relevant information.',
  'We apologise for any inconvenience caused.',
  'The system is currently being updated.',
  'Please note the change in the schedule.',
]

const REPEAT_SENTENCE: SpeakingItem[] = (() => {
  const predItems = REPEAT_SENTENCES_PREDICTION.map((s) => ({ s, prediction: true }))
  const genItems = REPEAT_SENTENCES_GENERAL.map((s) => ({ s, prediction: false }))
  const extraItems = REPEAT_SENTENCES_EXTRA.map((s) => ({ s, prediction: false }))
  const all = [...predItems, ...genItems, ...extraItems]
  const items = all.map(({ s, prediction }) => ({
    type: 'repeat_sentence' as const,
    prompt: 'Repeat this sentence (or type what you would say):',
    modelAnswer: s,
    isPrediction: prediction,
  }))
  return ensureSpeaking1000(items, 'repeat_sentence')
})()

// ----- DESCRIBE IMAGE (12 unique images, no repetition) -----
const DESCRIBE_IMAGE_ITEMS: { prompt: string; modelAnswer: string; svg: string; prediction: boolean }[] = [
  { prompt: 'Describe this bar chart.', modelAnswer: 'This bar chart shows monthly sales in 2024. Sales rise toward the end of the year, with November and December peaking. The trend suggests seasonal demand.', svg: BAR_CHART, prediction: true },
  { prompt: 'Describe this pie chart.', modelAnswer: 'The pie chart shows workplace communication: email 40%, meetings 30%, chat 20%, and other 10%. Email is the largest share.', svg: PIE_CHART, prediction: true },
  { prompt: 'Describe this line graph.', modelAnswer: 'The line graph compares online and in-store sales from 2018 to 2024. Online sales rise steadily; in-store stays flat. Online outperforms by 2024.', svg: LINE_GRAPH, prediction: true },
  { prompt: 'Describe this stacked bar chart.', modelAnswer: 'The chart shows revenue by region: North America, Europe, and Asia. Each region is split into product, service, and other. Asia has the highest total revenue.', svg: STACKED_BAR, prediction: true },
  { prompt: 'Describe this donut chart.', modelAnswer: 'The donut chart shows household expenses: housing 35%, food 18%, transport 13%, and other 34%. Housing is the largest category.', svg: DONUT_CHART, prediction: true },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows a hiring process: Apply leads to Review, then to Interview. From Interview, the process leads to Offer. It illustrates the stages of recruitment.', svg: FLOWCHART, prediction: true },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart shows employment by sector: retail, health, tech, and services. Services has the highest employment, followed by tech. Retail has the lowest.', svg: EMPLOYMENT_CHART, prediction: true },
  { prompt: 'Describe this line graph.', modelAnswer: 'The graph shows temperature over 24 hours. It starts low in the morning, rises to a peak around midday, then dips slightly before falling again in the evening.', svg: TEMP_GRAPH, prediction: true },
  { prompt: 'Describe this map diagram.', modelAnswer: 'The map shows population density. Dark green areas indicate high density, light green indicates low density, and pale green shows medium density. It compares different regions.', svg: MAP_DIAGRAM, prediction: true },
  { prompt: 'Describe this bar chart.', modelAnswer: 'The chart compares 2023 and 2024 sales by quarter. 2024 bars are higher in each quarter, showing year-on-year growth. Q4 has the highest values for both years.', svg: DOUBLE_BAR, prediction: true },
  { prompt: 'Describe this diagram.', modelAnswer: 'The diagram illustrates the water cycle. It shows clouds, evaporation, and rain connected in a cycle. Water moves from evaporation to clouds to rain and back.', svg: WATER_CYCLE, prediction: true },
  { prompt: 'Describe this flowchart.', modelAnswer: 'The flowchart shows the customer journey: Awareness, Consider, Purchase, and Loyalty. Each stage follows the next in sequence, from first contact to becoming a loyal customer.', svg: CUSTOMER_JOURNEY, prediction: true },
]

const DESCRIBE_IMAGE: SpeakingItem[] = ensureSpeaking1000(
  [
    ...DESCRIBE_IMAGE_ITEMS.map((d) => ({
      type: 'describe_image' as const,
      prompt: d.prompt,
      modelAnswer: d.modelAnswer,
      imageSvg: d.svg,
      isPrediction: d.prediction,
    })),
    ...DESCRIBE_IMAGE_EXTRA.map((d) => ({
      type: 'describe_image' as const,
      prompt: d.prompt,
      modelAnswer: d.modelAnswer,
      imageSvg: d.svg,
      isPrediction: d.prediction ?? false,
    })),
  ],
  'describe_image',
)

// ----- RESPOND TO A SITUATION (130) – First 80 are prediction (common workplace scenarios) - PTE Core only -----
const RESPOND_SITUATIONS: { scenario: string; modelAnswer: string; prediction?: boolean }[] = [
  { scenario: 'Your manager emails: "We need to postpone tomorrow\'s meeting. Can you inform the team?"', modelAnswer: 'Of course. I will send an email to the team right away and suggest two alternative times next week.' },
  { scenario: 'A customer says: "I never received my order."', modelAnswer: 'I am sorry to hear that. Could you share your order number? I will track it and get back to you within 24 hours.' },
  { scenario: 'A customer emails: "My order arrived damaged. What can you do?"', modelAnswer: 'I am sorry to hear that. Please send a photo of the damage to support@email.com. We will arrange a replacement or refund within 48 hours.' },
  { scenario: 'Your team member asks: "Can you help me with the report by Friday?"', modelAnswer: 'Yes, I can. I will review the draft and send you my feedback by Thursday afternoon.' },
  { scenario: 'A colleague says: "I cannot make it to the meeting. Can you take notes?"', modelAnswer: 'Sure. I will take detailed notes and share them with you after the meeting.' },
  { scenario: 'Your supervisor asks: "Why was the project delayed?"', modelAnswer: 'We faced unexpected technical issues. I will send you a short summary and a revised timeline by end of day.' },
  { scenario: 'A client says: "Your proposal is too expensive."', modelAnswer: 'I understand. Let me prepare a revised proposal with different options to fit your budget.' },
  { scenario: 'Your manager says: "We need someone to present at the conference next month."', modelAnswer: 'I would be happy to. Please share the details and deadline so I can prepare.' },
  { scenario: 'A coworker says: "I forgot my laptop at home. Can I borrow yours for the morning?"', modelAnswer: 'Yes, you can use it. I have a meeting at 10, so I will need it back by then.' },
  { scenario: 'A customer asks: "Do you offer refunds?"', modelAnswer: 'Yes. We offer refunds within 30 days if the item is unused. Would you like me to start the process?' },
  { scenario: 'Your colleague says: "I am running late. Can you cover the start of the call?"', modelAnswer: 'No problem. I will start the call and fill you in when you join.' },
  { scenario: 'A client emails: "When can we expect the final report?"', modelAnswer: 'The final report will be ready by Friday. I will email it to you as soon as it is complete.' },
  { scenario: 'Your manager says: "We need to cut costs. Any ideas?"', modelAnswer: 'We could reduce travel by using video calls and negotiate better rates with suppliers. I can prepare a short proposal.' },
  { scenario: 'A customer says: "I want to cancel my subscription."', modelAnswer: 'I am sorry to hear that. I can process the cancellation now. Would you mind sharing the reason so we can improve?' },
  { scenario: 'Your team lead says: "Someone needs to work this weekend. Are you available?"', modelAnswer: 'I can work Saturday morning. I have a prior commitment on Sunday. Will that work?' },
  { scenario: 'A colleague says: "I do not understand the new software. Can you help?"', modelAnswer: 'Sure. I can show you the basics after lunch. Or I can record a short tutorial for you.' },
  { scenario: 'A client says: "We need the delivery by Monday. Is that possible?"', modelAnswer: 'I will check with logistics and confirm by end of day. I will let you know as soon as I have an answer.' },
  { scenario: 'Your supervisor says: "The presentation needs more data."', modelAnswer: 'I will add more charts and figures. I can have a revised version ready by tomorrow.' },
  { scenario: 'A customer asks: "Can I change my delivery address?"', modelAnswer: 'Yes. Please provide the new address and your order number. I will update it if the order has not shipped yet.', prediction: true },
]

const RESPOND_SITUATIONS_GENERAL: { scenario: string; modelAnswer: string }[] = [
    { scenario: 'Your colleague says: "The printer is not working."', modelAnswer: 'I will call IT support. In the meantime, you can use the printer on the third floor.' },
    { scenario: 'A client says: "We need a discount for bulk orders."', modelAnswer: 'I can check our volume pricing. Please tell me the quantity and I will send a quote.' },
    { scenario: 'Your manager says: "Can you represent us at the trade show?"', modelAnswer: 'I would be glad to. Please share the dates and any materials I need to prepare.' },
    { scenario: 'A customer says: "The product does not match the description."', modelAnswer: 'I apologize. Please send a photo and we will arrange a replacement or full refund.' },
    { scenario: 'Your team member says: "I am stuck on this problem."', modelAnswer: 'Let me take a look. Can you share your screen or describe what you have tried so far?' },
    { scenario: 'A client asks: "Do you offer training?"', modelAnswer: 'Yes. We offer online and on-site training. I can send you the options and pricing.' },
    { scenario: 'Your colleague says: "I need to leave early today."', modelAnswer: 'That is fine. I can cover your afternoon meeting. Just forward me the details.' },
    { scenario: 'A customer says: "I have been waiting for a callback for two days."', modelAnswer: 'I am very sorry for the delay. I will look into your case now and call you within the hour.' },
    { scenario: 'Your supervisor says: "We need to improve our reviews online."', modelAnswer: 'We could follow up with customers after purchase and offer incentives for feedback. I can draft a plan.' },
    { scenario: 'A colleague says: "The meeting room is double-booked."', modelAnswer: 'I will check the booking system and find an alternative room. I will notify everyone shortly.' },
  { scenario: 'Your manager says: "We need to reduce paper use in the office."', modelAnswer: 'We could switch to double-sided printing and encourage digital documents. I can draft a short policy.' },
  { scenario: 'A customer says: "I was overcharged on my last bill."', modelAnswer: 'I apologize for the error. Please share your account details and I will review the bill and issue a refund if needed.' },
  { scenario: 'Your colleague says: "I need feedback on my presentation."', modelAnswer: 'I would be happy to help. When is a good time? I can review it and give you detailed feedback.' },
  { scenario: 'A client asks: "Can we have a discount for early payment?"', modelAnswer: 'I will check our payment terms. We may offer a small discount for early settlement. I will confirm by tomorrow.' },
  { scenario: 'Your colleague says: "I missed the last meeting. What did I miss?"', modelAnswer: 'I will send you the minutes and a summary of the key decisions. Let me know if you have any questions.' },
  { scenario: 'A customer says: "I need to speak to a manager."', modelAnswer: 'Of course. Let me check who is available. Can you tell me briefly what it is regarding so I can connect you with the right person?' },
  { scenario: 'Your manager says: "We are short-staffed next week. Can you cover extra hours?"', modelAnswer: 'I can help. Please let me know which days and times you need. I will confirm my availability by end of day.' },
  { scenario: 'A client emails: "The invoice amount is incorrect."', modelAnswer: 'I apologize for the error. I will review the invoice and issue a corrected version. I will get back to you within 24 hours.' },
  { scenario: 'Your team member says: "I do not agree with the new policy."', modelAnswer: 'I understand. Perhaps we could discuss your concerns. Would you like to share them in our next team meeting or one to one?' },
  { scenario: 'A customer asks: "When will my refund be processed?"', modelAnswer: 'Refunds typically take five to seven working days. I can check the status of your refund and call you back with an update.' },
  { scenario: 'Your supervisor says: "We need a volunteer for the project."', modelAnswer: 'I would be interested. Could you share the timeline and key responsibilities so I can confirm I can commit?' },
]

const RESPOND_TO_SITUATION: SpeakingItem[] = (() => {
  const pred = RESPOND_SITUATIONS.map((r) => ({ scenario: r.scenario, modelAnswer: r.modelAnswer, isPrediction: true as boolean }))
  const gen = RESPOND_SITUATIONS_GENERAL.map((r) => ({ scenario: r.scenario, modelAnswer: r.modelAnswer, isPrediction: false as boolean }))
  const extra = RESPOND_SITUATIONS_EXTRA.map((r) => ({ scenario: r.scenario, modelAnswer: r.modelAnswer, isPrediction: false as boolean }))
  const all = [...pred, ...gen, ...extra]
  const items = all.map((r) => ({
    type: 'respond_to_situation' as const,
    prompt: `Scenario: ${r.scenario} How would you respond? (Type as if speaking, 40 sec)`,
    modelAnswer: r.modelAnswer,
    audioText: r.scenario,
    isPrediction: r.isPrediction,
  }))
  return ensureSpeaking1000(items, 'respond_to_situation')
})()

// ----- RE-TELL LECTURE (100) - PTE Academic only -----
const RETELL_LECTURES: { topic: string; audioText: string; modelAnswer: string }[] = [
  { topic: 'Remote work', audioText: 'Remote work has grown rapidly. Companies benefit from lower costs and access to global talent. Employees gain flexibility and avoid long commutes. However, teams must work on communication and avoid isolation. Many companies now offer hybrid options.', modelAnswer: 'The lecture discussed benefits of remote work: flexibility for employees, lower costs for companies, and access to global talent. It also noted challenges like communication and isolation. Hybrid models are becoming common.' },
  { topic: 'Climate change', audioText: 'Climate change is driven by greenhouse gases from human activity. Scientists recommend reducing fossil fuel use, protecting forests, and switching to renewable energy. Governments and businesses are setting emission targets. Individual actions also matter.', modelAnswer: 'The lecture explained that climate change is caused by greenhouse gases. It recommended reducing fossil fuels, protecting forests, and using renewables. Governments and individuals both have a role.' },
  { topic: 'Sleep and health', audioText: 'Sleep is essential for physical and mental health. Most adults need seven to eight hours per night. Poor sleep affects mood, memory, and concentration. Keep a regular schedule and avoid screens before bed.', modelAnswer: 'The lecture said sleep is essential for health. Most adults need seven to eight hours. Poor sleep affects mood and memory. Regular schedule and less screen time help.' },
  { topic: 'PTE Core', audioText: 'PTE Core is a computer-based test of everyday English. It is accepted for Canadian immigration and citizenship. The test has three sections: Speaking and Writing, Reading, and Listening. Results are typically available within 48 hours.', modelAnswer: 'PTE Core tests everyday English for Canadian immigration. It has three sections and results in 48 hours.' },
  { topic: 'Urbanization', audioText: 'Urbanization is increasing worldwide. People move from rural to urban areas for jobs and services. Cities face pressure on infrastructure, housing, and transport. Good planning and investment can help manage growth.', modelAnswer: 'The lecture discussed urbanization. People move to cities for jobs. Infrastructure and housing face pressure. Planning and investment are needed.' },
  { topic: 'Workplace diversity', audioText: 'Diverse teams bring different perspectives and improve problem-solving. Companies with inclusive cultures often perform better. Diversity helps serve diverse customers. Training and policies can support inclusion.', modelAnswer: 'The talk said diverse teams improve problem-solving. Inclusive companies perform better. Diversity helps serve customers. Training and policies support inclusion.' },
  { topic: 'Renewable energy', audioText: 'Solar and wind costs have fallen sharply. Many countries are investing in renewables. Storage technology is improving. The transition could create millions of jobs.', modelAnswer: 'The lecture said solar and wind are cheaper. Countries are investing. Storage is improving. The transition could create many jobs.' },
  { topic: 'Time management', audioText: 'Effective time management starts with prioritization. Plan your day and block focus time. Avoid multitasking. Take short breaks to stay productive.', modelAnswer: 'The speaker said prioritization is key. Plan the day and block focus time. Avoid multitasking. Short breaks help productivity.' },
  { topic: 'Customer service', audioText: 'Good customer service builds loyalty. Listen first, then respond. Follow up to ensure satisfaction. Training staff is essential.', modelAnswer: 'The lecture said good service builds loyalty. Listen first. Follow up. Training staff is essential.' },
  { topic: 'Social media', audioText: 'Social media connects people but can affect mental health. Comparison and screen time are concerns. Setting limits and being mindful can help. It has benefits when used wisely.', modelAnswer: 'The talk discussed social media and mental health. Comparison and screen time are concerns. Setting limits helps. Benefits exist when used wisely.' },
]

const RETELL_LECTURE: SpeakingItem[] = (() => {
  const more = [
    { topic: 'Healthy eating', audioText: 'A balanced diet includes vegetables, fruits, and whole grains. Limit sugar and processed foods. Portion control matters. Small changes can improve health.', modelAnswer: 'The lecture covered healthy eating. Vegetables, fruits, and whole grains are important. Limit sugar. Small changes help.' },
    { topic: 'Online learning', audioText: 'Online learning offers flexibility. Students can study at their own pace. However, self-discipline is required. Blended models combine online and in-person.', modelAnswer: 'The speaker discussed online learning. It offers flexibility. Self-discipline is needed. Blended models combine both.' },
    { topic: 'Biodiversity', audioText: 'Biodiversity is essential for ecosystems. Species loss threatens food chains. Conservation efforts are growing. Everyone can contribute.', modelAnswer: 'The lecture explained biodiversity importance. Species loss is a threat. Conservation is growing. Everyone can contribute.' },
    { topic: 'Innovation', audioText: 'Innovation drives business growth. It requires a culture that encourages new ideas. Failure is part of the process. Companies that innovate stay competitive.', modelAnswer: 'The talk discussed innovation and business growth. Culture and tolerance for failure matter. Innovative companies stay competitive.' },
    { topic: 'Mental health', audioText: 'Mental health is as important as physical health. Workplaces can support staff through flexible policies and access to support. Stigma remains a barrier. Open conversations help.', modelAnswer: 'The lecture covered mental health at work. Flexible policies and support help. Stigma is a barrier. Open conversations matter.' },
    { topic: 'Supply chains', audioText: 'Supply chains connect producers to consumers. Disruptions can cause delays and shortages. Diversification and local options can reduce risk. Technology helps track and optimize.', modelAnswer: 'The speaker explained supply chains. Disruptions cause delays. Diversification reduces risk. Technology aids tracking and optimization.' },
  ]
  const all = [...RETELL_LECTURES, ...more, ...RETELL_LECTURES_EXTRA]
  const items = all.map((r) => ({
    type: 'retell_lecture' as const,
    prompt: `You heard a lecture about ${r.topic}. Summarize the main points in 2–3 sentences. (Click Play to hear it again)`,
    modelAnswer: r.modelAnswer,
    audioText: r.audioText,
    isPrediction: false,
  }))
  return ensureSpeaking1000(items, 'retell_lecture')
})()

// ----- ANSWER SHORT QUESTION (350) -----
const ANSWER_SHORT_Q: { q: string; a: string }[] = [
  { q: 'What do we call the study of the weather?', a: 'Meteorology.' },
  { q: 'What is the opposite of ancient?', a: 'Modern.' },
  { q: 'Which organ pumps blood around the body?', a: 'The heart.' },
  { q: 'What do we call a person who designs buildings?', a: 'An architect.' },
  { q: 'Which continent is the largest by area?', a: 'Asia.' },
  { q: 'What is the capital of Australia?', a: 'Canberra.' },
  { q: 'What do we call a period of ten years?', a: 'A decade.' },
  { q: 'Which gas do plants absorb from the air?', a: 'Carbon dioxide.' },
  { q: 'What is the study of the mind and behavior called?', a: 'Psychology.' },
  { q: 'What do we call a book that lists words and their meanings?', a: 'A dictionary.' },
  { q: 'What is the capital of Canada?', a: 'Ottawa.' },
  { q: 'What do we call a person who fixes teeth?', a: 'A dentist.' },
  { q: 'What is the opposite of increase?', a: 'Decrease.' },
  { q: 'Which planet is closest to the sun?', a: 'Mercury.' },
  { q: 'What do we call a period of 100 years?', a: 'A century.' },
  { q: 'What do we call a person who flies a plane?', a: 'A pilot.' },
  { q: 'What is the study of the past called?', a: 'History.' },
  { q: 'Which animal is known as the king of the jungle?', a: 'The lion.' },
  { q: 'What do we call a person who writes books?', a: 'An author.' },
  { q: 'What is the opposite of hot?', a: 'Cold.' },
  { q: 'Which country has the most people?', a: 'India or China.' },
  { q: 'What do we call a person who teaches?', a: 'A teacher.' },
  { q: 'What is the study of numbers called?', a: 'Mathematics.' },
  { q: 'What do we call a place where you borrow books?', a: 'A library.' },
  { q: 'What is the opposite of day?', a: 'Night.' },
  { q: 'Which organ do we use to think?', a: 'The brain.' },
  { q: 'What do we call a person who treats sick people?', a: 'A doctor.' },
  { q: 'What is the capital of the United Kingdom?', a: 'London.' },
  { q: 'What do we call a baby dog?', a: 'A puppy.' },
  { q: 'What is the opposite of full?', a: 'Empty.' },
  { q: 'Which gas do we breathe in?', a: 'Oxygen.' },
  { q: 'What do we call a person who cooks food?', a: 'A chef.' },
  { q: 'What is the study of the natural world called?', a: 'Science.' },
  { q: 'What do we call a place where people watch films?', a: 'A cinema.' },
  { q: 'What is the opposite of easy?', a: 'Difficult or hard.' },
  { q: 'Which planet do we live on?', a: 'Earth.' },
  { q: 'What do we call a person who helps in a hospital?', a: 'A nurse.' },
  { q: 'What is the capital of France?', a: 'Paris.' },
  { q: 'What do we call a baby cat?', a: 'A kitten.' },
  { q: 'What is the opposite of young?', a: 'Old.' },
  { q: 'Which liquid do we need to survive?', a: 'Water.' },
  { q: 'What do we call a person who drives a bus?', a: 'A bus driver.' },
  { q: 'What is the study of money and business called?', a: 'Economics.' },
  { q: 'What do we call a place where people buy food?', a: 'A supermarket.' },
  { q: 'What is the opposite of beginning?', a: 'End.' },
  { q: 'Which season comes after summer?', a: 'Autumn or fall.' },
  { q: 'What do we call a person who studies science?', a: 'A scientist.' },
  { q: 'What is the capital of Germany?', a: 'Berlin.' },
  { q: 'What do we call a baby horse?', a: 'A foal.' },
  { q: 'What is the opposite of expensive?', a: 'Cheap.' },
  { q: 'Which day comes after Friday?', a: 'Saturday.' },
  { q: 'What do we call a person who fixes cars?', a: 'A mechanic.' },
  { q: 'What is the study of living things called?', a: 'Biology.' },
  { q: 'What do we call a place where people exercise?', a: 'A gym.' },
  { q: 'What is the opposite of inside?', a: 'Outside.' },
  { q: 'Which month has 28 or 29 days?', a: 'February.' },
  { q: 'What do we call a person who paints pictures?', a: 'An artist.' },
  { q: 'What is the capital of Japan?', a: 'Tokyo.' },
  { q: 'What do we call a baby cow?', a: 'A calf.' },
  { q: 'What is the opposite of fast?', a: 'Slow.' },
  { q: 'Which sense do we use to hear?', a: 'Hearing or ears.' },
  { q: 'What do we call a person who cuts hair?', a: 'A barber or hairdresser.' },
  { q: 'What is the study of the Earth called?', a: 'Geography.' },
  { q: 'What do we call a place where planes land?', a: 'An airport.' },
  { q: 'What is the opposite of light?', a: 'Heavy or dark.' },
  { q: 'Which organ filters blood?', a: 'The kidneys.' },
  { q: 'What do we call a person who takes photos?', a: 'A photographer.' },
  { q: 'What is the capital of India?', a: 'New Delhi.' },
  { q: 'What do we call a baby sheep?', a: 'A lamb.' },
  { q: 'What is the opposite of long?', a: 'Short.' },
  { q: 'Which sense do we use to see?', a: 'Sight or eyes.' },
  { q: 'What do we call a person who writes news?', a: 'A journalist.' },
  { q: 'What is the study of chemicals called?', a: 'Chemistry.' },
  { q: 'What do we call a place where trains stop?', a: 'A train station.' },
  { q: 'What is the opposite of soft?', a: 'Hard.' },
  { q: 'Which planet is known as the Red Planet?', a: 'Mars.' },
  { q: 'What do we call a person who studies languages?', a: 'A linguist.' },
  { q: 'What is the capital of China?', a: 'Beijing.' },
  { q: 'What do we call a baby bird?', a: 'A chick.' },
  { q: 'What is the opposite of clean?', a: 'Dirty.' },
  { q: 'Which sense do we use to taste?', a: 'Taste or tongue.' },
  { q: 'What do we call a person who manages a company?', a: 'A manager.' },
  { q: 'What is the study of the stars called?', a: 'Astronomy.' },
  { q: 'What do we call a place where ships dock?', a: 'A port.' },
  { q: 'What is the opposite of wet?', a: 'Dry.' },
  { q: 'Which organ helps us breathe?', a: 'The lungs.' },
  { q: 'What do we call a person who sells things?', a: 'A salesperson.' },
  { q: 'What is the capital of Brazil?', a: 'Brasília.' },
  { q: 'What do we call a baby bear?', a: 'A cub.' },
  { q: 'What is the opposite of safe?', a: 'Dangerous.' },
  { q: 'Which sense do we use to smell?', a: 'Smell or nose.' },
  { q: 'What do we call a person who studies animals?', a: 'A zoologist.' },
  { q: 'What is the opposite of success?', a: 'Failure.' },
  { q: 'Which metal is used in coins?', a: 'Copper or nickel.' },
  { q: 'What do we call a place where money is kept?', a: 'A bank.' },
  { q: 'What is the study of plants called?', a: 'Botany.' },
  { q: 'Which bird cannot fly?', a: 'The ostrich or penguin.' },
  { q: 'What do we call a person who works in a hotel?', a: 'A receptionist.' },
  { q: 'What is the opposite of always?', a: 'Never.' },
  { q: 'Which instrument has black and white keys?', a: 'A piano.' },
  { q: 'What do we call a place where doctors work?', a: 'A hospital.' },
  { q: 'What is the capital of Italy?', a: 'Rome.' },
  { q: 'Which fruit is yellow and curved?', a: 'A banana.' },
  { q: 'What do we call a person who studies history?', a: 'A historian.' },
  { q: 'What is the opposite of accept?', a: 'Reject.' },
  { q: 'Which shape has three sides?', a: 'A triangle.' },
  { q: 'What do we call a place where you post letters?', a: 'A post office.' },
  { q: 'What is the study of the human body called?', a: 'Anatomy.' },
  { q: 'Which animal has a long trunk?', a: 'An elephant.' },
  { q: 'What do we call a person who builds houses?', a: 'A builder.' },
  { q: 'What is the opposite of forget?', a: 'Remember.' },
  { q: 'Which fruit is red and round?', a: 'An apple.' },
  { q: 'What do we call a place where you buy medicine?', a: 'A pharmacy.' },
  { q: 'What is the study of rocks called?', a: 'Geology.' },
  { q: 'Which day comes before Monday?', a: 'Sunday.' },
  { q: 'What do we call a person who delivers mail?', a: 'A postal worker.' },
  { q: 'What is the opposite of remember?', a: 'Forget.' },
  { q: 'Which organ digests food?', a: 'The stomach.' },
  { q: 'What do we call a baby pig?', a: 'A piglet.' },
  { q: 'What is the capital of Spain?', a: 'Madrid.' },
  { q: 'Which shape has four equal sides?', a: 'A square.' },
  { q: 'What do we call a person who repairs pipes?', a: 'A plumber.' },
  { q: 'What is the opposite of never?', a: 'Always.' },
  ...ANSWER_SHORT_EXTRA,
]

const ANSWER_SHORT_QUESTION: SpeakingItem[] = ensureSpeaking1000(
  ANSWER_SHORT_Q.map((a, idx) => ({
    type: 'answer_short_question' as const,
    prompt: a.q,
    modelAnswer: a.a,
    isPrediction: idx < 80,
  })),
  'answer_short_question',
)

// ----- EXPORT COMBINED -----
export const SPEAKING_ITEMS_CORE: SpeakingItem[] = [
  ...READ_ALOUD,
  ...REPEAT_SENTENCE,
  ...DESCRIBE_IMAGE,
  ...RESPOND_TO_SITUATION,
  ...ANSWER_SHORT_QUESTION,
]

export const SPEAKING_ITEMS_ACADEMIC: SpeakingItem[] = [
  ...READ_ALOUD,
  ...REPEAT_SENTENCE,
  ...DESCRIBE_IMAGE,
  ...RETELL_LECTURE,
  ...ANSWER_SHORT_QUESTION,
]

export function getSpeakingItems(examType: 'core' | 'academic'): SpeakingItem[] {
  return examType === 'core' ? SPEAKING_ITEMS_CORE : SPEAKING_ITEMS_ACADEMIC
}

export function getSpeakingCount(examType: 'core' | 'academic'): number {
  return getSpeakingItems(examType).length
}
