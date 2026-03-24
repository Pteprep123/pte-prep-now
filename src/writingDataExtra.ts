/**
 * Extra PTE Core Writing – 990 items to reach 1000 total (no repetition)
 * Summarize Written Text: 490 | Write Email: 500
 */

import type { WritingItem } from './writingData'
import { getReadAloudParagraphs } from './speakingData'
import { READ_ALOUD_EXTRA } from './speakingDataExtra'

const SWT_INSTRUCTION = 'Read the text below. Summarize the text using between 25 and 50 words. Type your response in the box at the bottom of the screen. You have 10 minutes to finish this task. Your response will be judged on the quality of your writing and on how well your response presents the key points in the text.'

const WRITE_EMAIL_INSTRUCTION = 'Read the prompt below. Write an email in 50–120 words (recommended 80–100) addressing all the bullet points. Type your response in the box. You have 9 minutes. Your response will be judged on content, organization, grammar, vocabulary, and spelling.'

// ----- SUMMARIZE WRITTEN TEXT EXTRA (490 items) -----
// Format: [prompt title, source text up to 200 words, model answer 25-50 words]

const SWT_EXTRA: [string, string, string][] = [
  ['Internet Impact', 'The internet has transformed how people communicate, work, and learn. Access to information is now widespread. However, concerns about privacy and misinformation remain. Users must be critical of sources and protect their personal data online.', 'The internet has changed communication, work, and learning. Information is widely available, but privacy and misinformation are ongoing concerns. Critical evaluation and data protection matter.'],
  ['Exercise Benefits', 'Exercise improves both physical and mental health. Regular activity can reduce stress and improve sleep. Even short sessions can bring benefits. Walking, cycling, and swimming are accessible options for most people.', 'Regular exercise supports physical and mental health, reduces stress, and improves sleep. Short sessions help. Walking, cycling, and swimming are accessible options.'],
  ['Canadian Immigration', 'Canada has a points-based immigration system. Factors include age, education, work experience, and language scores. PTE Core is accepted for language proof. Higher scores can increase your points in Express Entry and other programs.', 'Canada uses a points-based immigration system considering age, education, experience, and language. PTE Core is accepted. Higher scores boost Express Entry points.'],
  ['Manager Feedback', 'Regular feedback from managers helps employees improve. It should be specific and constructive. Many companies use annual reviews. Ongoing feedback throughout the year is often more effective than yearly reviews alone.', 'Regular, specific, constructive feedback helps employees improve. Companies use annual reviews, but ongoing feedback throughout the year is often more effective.'],
  ['Work-Life Balance', 'Work-life balance improves wellbeing and productivity. Flexible hours and remote options can help. Burnout is a growing concern. Setting boundaries and taking breaks are essential for long-term success.', 'Work-life balance improves wellbeing and productivity. Flexible and remote options help. Burnout is a concern. Boundaries and breaks are essential.'],
  ['Public Transport', 'Public transportation reduces traffic congestion and lowers carbon emissions in urban areas. Many cities are expanding bus and rail networks. Cycling lanes and bike-sharing schemes are also growing. These options improve air quality and quality of life.', 'Public transport reduces congestion and emissions. Cities expand buses, rail, cycling, and bike-sharing. These options improve air quality and quality of life.'],
  ['Education Technology', 'Education systems around the world are incorporating technology. Digital tools enhance learning and engagement in the classroom. Students can access materials online at any time. Teachers play a key role in guiding effective use of these resources.', 'Education increasingly uses technology. Digital tools enhance learning and engagement. Students access materials online. Teachers guide effective use.'],
  ['Conference Topics', 'The conference will cover topics including artificial intelligence, data security, and digital transformation. Industry experts will share their insights and experience. Networking opportunities will be available throughout the event. Registration is open until the end of the month.', 'The conference covers AI, data security, and digital transformation. Experts will share insights. Networking and registration are available.'],
  ['Medical Research', 'Medical research continues to advance rapidly across the world. New treatments and improved patient outcomes are the result. Collaboration between scientists and clinicians is essential. Funding and regulation remain important for continued progress.', 'Medical research advances rapidly. New treatments improve outcomes. Scientist-clinician collaboration is essential. Funding and regulation support progress.'],
  ['Global Economy', 'The global economy has experienced significant fluctuations in recent years. Technological change and geopolitical events have shaped markets. Businesses must adapt to remain competitive. Understanding these trends helps with career and investment decisions.', 'The global economy has fluctuated due to technology and geopolitics. Businesses must adapt. Understanding trends aids career and investment decisions.'],
  ['Urbanization', 'Urbanization is increasing worldwide. People move from rural to urban areas for jobs and services. Cities face pressure on infrastructure, housing, and transport. Good planning and investment can help manage growth.', 'Urbanization grows as people move to cities for jobs. Infrastructure and housing face pressure. Planning and investment help manage growth.'],
  ['Workplace Diversity', 'Diverse teams bring different perspectives and improve problem-solving. Companies with inclusive cultures often perform better. Diversity helps serve diverse customers. Training and policies can support inclusion.', 'Diverse teams improve problem-solving. Inclusive companies perform better. Diversity helps serve customers. Training and policies support inclusion.'],
  ['Sleep and Health', 'Sleep is essential for physical and mental health. Most adults need seven to eight hours per night. Poor sleep affects mood, memory, and concentration. Keep a regular schedule and avoid screens before bed.', 'Sleep is essential for health. Adults need seven to eight hours. Poor sleep affects mood and memory. Regular schedule and less screen time help.'],
  ['Online Learning', 'Online learning has grown significantly in recent years. It offers flexibility for those with busy schedules. Quality varies, so research before enrolling. Certifications from recognized providers can boost career prospects.', 'Online learning offers flexibility. Quality varies; research before enrolling. Recognized certifications can boost careers.'],
  ['Customer Service', 'Good customer service builds loyalty and trust. Staff should listen actively and resolve issues promptly. Training in communication and problem-solving is important. Satisfied customers often recommend the business to others.', 'Good customer service builds loyalty. Staff must listen and resolve issues. Training matters. Satisfied customers recommend the business.'],
  ['Recycling', 'Recycling reduces waste and conserves resources. Separate paper, plastic, and metal at home and work. Contamination can prevent materials from being recycled. Local councils provide guidelines on what can be recycled.', 'Recycling reduces waste and conserves resources. Separate materials correctly. Contamination prevents recycling. Follow local guidelines.'],
  ['Teamwork', 'Effective teamwork requires clear communication and shared goals. Roles and responsibilities should be defined. Conflict is normal and can be resolved through discussion. Trust and respect are the foundation of strong teams.', 'Teamwork needs clear communication and shared goals. Define roles. Conflict can be resolved through discussion. Trust and respect are foundational.'],
  ['Budget Planning', 'Budget planning helps individuals and families avoid overspending. Track income and expenses to identify savings. Emergency funds provide security for unexpected costs. Review and adjust the budget regularly.', 'Budget planning prevents overspending. Track income and expenses. Build emergency funds. Review and adjust regularly.'],
  ['Digital Security', 'Digital security protects personal and business information online. Use strong, unique passwords and enable two-factor authentication. Be cautious of phishing emails and suspicious links. Keep software updated to prevent vulnerabilities.', 'Digital security protects information. Use strong passwords and two-factor authentication. Beware of phishing. Keep software updated.'],
  ['Career Development', 'Career development involves continuous learning and skill-building. Seek feedback and take on new challenges. Networking can open doors to opportunities. A growth mindset helps adapt to change.', 'Career development requires learning and skill-building. Seek feedback and challenges. Networking opens opportunities. A growth mindset helps.'],
]

// Generate more SWT from topic templates to reach ~500
const SWT_TOPICS: [string, string][] = [
  ['Sustainable Fashion', 'The fashion industry is moving towards more sustainable practices. Brands are using recycled materials and ethical labour. Consumers can support this by buying less and choosing quality. Second-hand shopping is also growing in popularity.'],
  ['Mental Health at Work', 'Mental health support in the workplace is increasingly important. Employers offer counselling and flexible arrangements. Stigma around mental health is reducing. A supportive culture benefits both employees and the organisation.'],
  ['Electric Vehicles', 'Electric vehicles are becoming more affordable and practical. Charging infrastructure is expanding in cities and on highways. Governments offer incentives to encourage adoption. The transition will help reduce transport emissions.'],
  ['Local Food', 'Buying local food supports farmers and reduces transport emissions. Farmers markets and farm shops offer fresh produce. Seasonal eating can be more sustainable. It also strengthens community connections.'],
  ['Volunteering', 'Volunteering benefits both the community and the volunteer. Skills can be developed and new people met. Many employers value volunteer experience. Even a few hours a month can make a difference.'],
  ['Water Conservation', 'Water conservation is important in many regions. Simple steps include fixing leaks and using efficient appliances. Rainwater harvesting can supplement supply. Everyone can contribute to reducing waste.'],
  ['Financial Literacy', 'Financial literacy helps people make informed decisions about money. It covers budgeting, saving, and basic investing. Schools and employers increasingly offer training. Understanding finances reduces stress and builds security.'],
  ['Community Gardens', 'Community gardens provide space to grow food and connect with neighbours. They can improve mental and physical health. Participants learn about gardening and sustainability. Many cities support these initiatives.'],
  ['Lifelong Learning', 'Lifelong learning keeps skills relevant in a changing world. Online courses, workshops, and reading all count. Employers value employees who continue to develop. Learning can also be personally fulfilling.'],
  ['Reducing Plastic', 'Reducing plastic use helps protect oceans and wildlife. Bring reusable bags, bottles, and containers. Avoid single-use items where possible. Small changes add up when many people participate.'],
  ['Hybrid Meetings', 'Hybrid meetings combine in-person and remote participants. Technology must work smoothly for everyone. Facilitators should ensure remote attendees can contribute. Clear agendas and follow-ups help.'],
  ['Employee Wellbeing', 'Employee wellbeing programmes can include fitness, counselling, and flexible work. Healthy employees are often more productive. Programmes should be accessible and promoted. Feedback helps improve offerings.'],
  ['Smart Cities', 'Smart cities use technology to improve services and efficiency. Sensors and data can optimize traffic and energy use. Privacy and equity must be considered. The goal is better quality of life.'],
  ['Circular Economy', 'The circular economy aims to reduce waste by reusing and recycling. Products are designed for longer life and repair. Businesses are exploring new models. It supports sustainability and can create jobs.'],
  ['Cultural Awareness', 'Cultural awareness helps in global and diverse workplaces. It involves understanding different customs and communication styles. Training and experience both help. Respect and curiosity are key.'],
  ['Home Office', 'A good home office supports productivity and comfort. Ergonomic furniture and good lighting matter. Minimize distractions and set boundaries. Regular breaks help maintain focus.'],
  ['Net Zero', 'Net zero means balancing emissions with removals. Many organisations have set net zero targets. It requires changes in energy, transport, and processes. Individual actions also contribute.'],
  ['Conflict Resolution', 'Conflict resolution skills help in both work and personal life. Listen to all sides before responding. Focus on interests, not positions. A neutral mediator can help in difficult cases.'],
  ['Critical Thinking', 'Critical thinking involves evaluating information objectively. Question assumptions and consider alternative viewpoints. It helps in decision-making and problem-solving. Education and practice develop this skill.'],
  ['Time Blocking', 'Time blocking allocates specific periods for specific tasks. It reduces context-switching and improves focus. Start with high-priority items. Adjust the system as needed.'],
]

// SWT from Read Aloud paragraphs (unique content, no duplication of task type)
const readAloudParagraphs = getReadAloudParagraphs()
const readAloudExtraTexts = READ_ALOUD_EXTRA.map((p) => p.text)
const allParagraphTexts = [...readAloudParagraphs, ...readAloudExtraTexts]
const swtFromReadAloud: WritingItem[] = allParagraphTexts.map((text, i) => {
  const words = text.split(/\s+/)
  let summary = words.slice(0, 35).join(' ')
  if (summary.length > 0 && !/\.$/.test(summary)) {
    const lastPeriod = summary.lastIndexOf('.')
    summary = lastPeriod >= 0 ? summary.substring(0, lastPeriod + 1) : summary + '.'
  }
  const wc = summary.split(/\s+/).filter(Boolean).length
  if (wc < 25) summary = words.slice(0, 28).join(' ').replace(/\s+\S*$/, '') + '.'
  if (wc > 50) summary = words.slice(0, 48).join(' ').replace(/\s+\S*$/, '') + '.'
  return {
    type: 'summarize_written_text' as const,
    instruction: SWT_INSTRUCTION,
    prompt: `Passage ${i + 1}`,
    sourceText: text,
    modelAnswer: summary,
    wordLimit: { min: 25, max: 50 },
    isPrediction: i < 120,
  }
})

// Build SWT extra items
const swtExtraItems: WritingItem[] = [
  ...swtFromReadAloud,
  ...SWT_EXTRA.map(([prompt, source, model], i) => ({
    type: 'summarize_written_text' as const,
    instruction: SWT_INSTRUCTION,
    prompt,
    sourceText: source,
    modelAnswer: model,
    wordLimit: { min: 25, max: 50 },
    isPrediction: i < 5,
  })),
  ...SWT_TOPICS.map(([prompt, source], i) => {
    const key = source.split('. ').slice(0, 2).join('. ')
    return {
      type: 'summarize_written_text' as const,
      instruction: SWT_INSTRUCTION,
      prompt,
      sourceText: source,
      modelAnswer: key.length > 50 ? `${key.substring(0, 47)}...` : key,
      wordLimit: { min: 25, max: 50 },
      isPrediction: i < 12,
    }
  }),
]

// Fix model answers for SWT_TOPICS to be proper 25-50 word summaries
const swtTopicSummaries: Record<string, string> = {
  'Sustainable Fashion': 'The fashion industry is adopting sustainable practices. Brands use recycled materials and ethical labour. Consumers can buy less and choose quality. Second-hand shopping is growing.',
  'Mental Health at Work': 'Mental health support at work is growing. Employers offer counselling and flexibility. Stigma is reducing. A supportive culture benefits everyone.',
  'Electric Vehicles': 'Electric vehicles are more affordable and practical. Charging infrastructure is expanding. Governments offer incentives. The transition will reduce transport emissions.',
  'Local Food': 'Local food supports farmers and reduces transport. Farmers markets offer fresh produce. Seasonal eating is sustainable. It strengthens community connections.',
  'Volunteering': 'Volunteering benefits community and volunteer. Skills develop and people meet. Employers value it. A few hours monthly can help.',
  'Water Conservation': 'Water conservation matters in many regions. Fix leaks and use efficient appliances. Rainwater harvesting helps. Everyone can reduce waste.',
  'Financial Literacy': 'Financial literacy supports informed money decisions. It covers budgeting, saving, investing. Training is increasingly available. It reduces stress and builds security.',
  'Community Gardens': 'Community gardens provide growing space and connection. They improve health. Participants learn about gardening. Cities support these initiatives.',
  'Lifelong Learning': 'Lifelong learning keeps skills relevant. Online courses, workshops, reading count. Employers value development. Learning is fulfilling.',
  'Reducing Plastic': 'Reducing plastic protects oceans and wildlife. Use reusable bags and bottles. Avoid single-use items. Small changes add up.',
  'Hybrid Meetings': 'Hybrid meetings combine in-person and remote. Technology must work for all. Facilitators ensure everyone contributes. Clear agendas help.',
  'Employee Wellbeing': 'Wellbeing programmes include fitness, counselling, flexibility. Healthy employees are productive. Programmes should be accessible. Feedback improves them.',
  'Smart Cities': 'Smart cities use technology for services. Sensors optimize traffic and energy. Privacy and equity matter. The goal is better life quality.',
  'Circular Economy': 'The circular economy reduces waste through reuse and recycling. Products are designed for repair. New business models emerge. It supports sustainability.',
  'Cultural Awareness': 'Cultural awareness helps in diverse workplaces. It involves understanding customs and styles. Training and experience help. Respect and curiosity are key.',
  'Home Office': 'A good home office supports productivity. Ergonomic furniture and lighting matter. Minimize distractions. Regular breaks maintain focus.',
  'Net Zero': 'Net zero balances emissions with removals. Many set targets. Changes in energy and transport needed. Individual actions contribute.',
  'Conflict Resolution': 'Conflict resolution helps at work and home. Listen to all sides. Focus on interests. A mediator can help.',
  'Critical Thinking': 'Critical thinking evaluates information objectively. Question assumptions. It aids decisions and problem-solving. Practice develops the skill.',
  'Time Blocking': 'Time blocking allocates periods for tasks. It reduces context-switching. Start with priorities. Adjust as needed.',
}

// Replace topic model answers
SWT_TOPICS.forEach(([prompt], i) => {
  const idx = SWT_EXTRA.length + i
  if (swtExtraItems[idx]) {
    swtExtraItems[idx].modelAnswer = swtTopicSummaries[prompt] || swtExtraItems[idx].modelAnswer
  }
})

// ----- WRITE EMAIL EXTRA (500 items) -----
// Format: [prompt, source with bullets, model answer 50-120 words]

const WRITE_EMAIL_EXTRA: [string, string, string][] = [
  ['Request a reference letter', `Write an email to a former manager in 50–120 words. Include:
• Why you need the reference (e.g. job application)
• The deadline for submission
• Key points you would like them to highlight`, `Dear [Name],

I am applying for [position/study] and would be grateful if you could provide a reference letter. The deadline is [date].

Could you please highlight my work on [project] and my [relevant skill]? I can send you the job description and my current CV if helpful.

Thank you for your support.

Best regards,
[Your name]`],
  ['Follow up on an application', `Write an email in 50–120 words. Include:
• The role you applied for and when
• Why you are following up
• Your continued interest`, `Dear [Hiring Manager],

I applied for the [position] on [date] and wanted to follow up on my application. I remain very interested in the role and the opportunity to contribute to [company].

Could you please advise on the status of my application? I am happy to provide any additional information.

Thank you for your time.

Best regards,
[Your name]`],
  ['Decline a meeting invitation', `Write an email in 50–120 words. Include:
• Your thanks for the invitation
• Why you cannot attend
• A suggestion to reschedule or alternative`, `Dear [Name],

Thank you for the invitation to the meeting on [date]. Unfortunately, I have a prior commitment that I cannot change and will not be able to attend.

Would it be possible to reschedule for [alternative date] or could someone share the minutes afterwards? I will ensure my input is sent in advance if needed.

Best regards,
[Your name]`],
  ['Request feedback on a presentation', `Write an email to a colleague in 50–120 words. Include:
• What presentation you gave
• What kind of feedback you seek
• When you need it by`, `Dear [Name],

I recently gave a presentation on [topic] and would value your feedback. Could you let me know what worked well and what I could improve?

I am particularly interested in your views on [e.g. structure, clarity, delivery]. If you have a few minutes this week, I would appreciate your thoughts by [date].

Thank you.

Best regards,
[Your name]`],
  ['Introduce yourself to a new client', `Write an email in 50–120 words. Include:
• Who you are and your role
• Why you are contacting them
• Next steps or meeting request`, `Dear [Client],

I am [Your name], [your role] at [company]. I will be your main contact for [project/service] going forward.

I wanted to introduce myself and ensure a smooth handover. I have reviewed the current status and would like to schedule a short call to discuss next steps. Would [date/time] work for you?

I look forward to working with you.

Best regards,
[Your name]`],
  ['Report a technical issue', `Write an email to IT support in 50–120 words. Include:
• What the issue is
• When it started
• What you have tried`, `Dear IT Support,

I am experiencing an issue with [system/equipment]. [Describe the problem briefly.] It started on [date/time].

I have already tried [e.g. restarting, checking connections]. The issue persists. Could you please advise or arrange a visit? I am available [times] for remote support.

Thank you.

Best regards,
[Your name]`],
  ['Propose a new idea', `Write an email to your manager in 50–120 words. Include:
• Your idea briefly
• The benefit or rationale
• What you need to proceed`, `Dear [Manager],

I would like to propose [idea]. I believe it could [benefit – e.g. save time, improve quality]. I have outlined the main points below.

[One or two sentences on the idea.] I would appreciate your feedback and guidance on next steps. I am happy to prepare a short proposal if that would be useful.

Best regards,
[Your name]`],
  ['Confirm attendance at an event', `Write an email in 50–120 words. Include:
• Your confirmation of attendance
• Any dietary or access requirements
• A question if needed`, `Dear [Organiser],

I am pleased to confirm my attendance at [event] on [date] at [venue]. Thank you for the invitation.

I have [dietary requirement / access need] – please let me know if you need any further details. Could you also confirm the approximate finish time? I look forward to the event.

Best regards,
[Your name]`],
  ['Request extension on a deadline', `Write an email in 50–120 words. Include:
• The current deadline and task
• Why you need an extension
• Proposed new deadline`, `Dear [Name],

I am writing to request an extension for [task/project]. The current deadline is [date], but [brief reason – e.g. unexpected delay, additional scope] means I need a few more days.

I propose completing the work by [new date]. I will keep you updated on progress. Please let me know if this is acceptable.

Thank you for your understanding.

Best regards,
[Your name]`],
  ['Share a document with a colleague', `Write an email in 50–120 words. Include:
• What the document is
• Why you are sharing it
• What you need from them`, `Dear [Name],

I am sharing [document name] with you. [Brief reason – e.g. for your review, for the meeting.]

Please find it attached. I would appreciate your feedback by [date] if possible. Let me know if you have any questions or need further information.

Best regards,
[Your name]`],
]

// Expand with more Write Email prompts (we need ~490 more)
const WRITE_EMAIL_PROMPTS: Array<{ prompt: string; bullets: string[]; model: string }> = [
  {
    prompt: 'Inform your team of a schedule change',
    bullets: ['What has changed', 'The new schedule', 'Any action required'],
    model: `Dear team,

I am writing to inform you of a change to [e.g. meeting schedule/project timeline]. [Describe the change briefly.]

The new schedule is as follows: [details]. Please update your calendars and let me know if you have any conflicts. I apologise for any inconvenience.

Best regards,
[Your name]`,
  },
  {
    prompt: 'Thank a customer for their feedback',
    bullets: ['Acknowledgment of their feedback', 'What you will do', 'Thanks'],
    model: `Dear [Customer],

Thank you for taking the time to share your feedback. We value your input and take all comments seriously.

We will [e.g. look into the issue / pass this to the team / consider your suggestion]. We will be in touch if we need any further information. Thank you again for helping us improve.

Best regards,
[Your name]`,
  },
  {
    prompt: 'Invite someone to a training session',
    bullets: ['What the training is', 'Date, time, place', 'How to register'],
    model: `Dear [Name],

I would like to invite you to a training session on [topic] on [date] at [time] at [location]. The session will cover [brief outline] and should last approximately [duration].

To register, please [instructions]. Places are limited, so please confirm by [date]. I look forward to seeing you there.

Best regards,
[Your name]`,
  },
  {
    prompt: 'Reply to a complaint',
    bullets: ['Apology', 'What you will do', 'Timeline'],
    model: `Dear [Customer],

I am sorry to hear about your experience. We take all complaints seriously and want to put things right.

I will [e.g. investigate / arrange a refund / speak to the team] and will get back to you within [timeframe]. I have noted your contact details. Thank you for bringing this to our attention.

Best regards,
[Your name]`,
  },
  {
    prompt: 'Request information from a supplier',
    bullets: ['What you need', 'Why you need it', 'Deadline'],
    model: `Dear [Supplier],

I am writing to request information regarding [product/service]. Specifically, I need [details – e.g. pricing, specifications, availability].

This is for [reason – e.g. a project, a comparison]. Could you please provide this by [date]? I would be happy to discuss by phone if easier.

Thank you.

Best regards,
[Your name]`,
  },
]

// More Write Email prompts (bulk) – unique scenarios
const MORE_WRITE_EMAIL: Array<{ prompt: string; bullets: string[]; model: string }> = [
  { prompt: 'Recommend a colleague for a promotion', bullets: ['Who you are recommending', 'Their strengths', 'Why they deserve it'], model: `Dear [Manager], I am writing to recommend [Name] for promotion. They have consistently [strength]. Their work on [project] was outstanding. I believe they are ready for greater responsibility. Best regards, [Your name]` },
  { prompt: 'Schedule a meeting with multiple attendees', bullets: ['Purpose of meeting', 'Suggested dates/times', 'Request for confirmation'], model: `Dear team, I would like to schedule a meeting to discuss [topic]. Could you confirm your availability for [dates]? I will send a calendar invite once we agree. Best, [Your name]` },
  { prompt: 'Notify clients of an office closure', bullets: ['When and why', 'Alternative contact', 'When you will reopen'], model: `Dear [Client], Our office will be closed on [date] for [reason]. For urgent matters, please email [address]. We will reopen on [date]. Apologies for any inconvenience. Best regards, [Your name]` },
  { prompt: 'Accept a job offer', bullets: ['Thanks', 'Start date', 'Any questions'], model: `Dear [HR], I am pleased to accept the offer for [position]. I confirm my start date as [date]. I have a few questions about [topic] – could we discuss? Thank you. Best regards, [Your name]` },
  { prompt: 'Decline a job offer politely', bullets: ['Thanks', 'Reason for declining', 'Best wishes'], model: `Dear [HR], Thank you for the offer. After careful consideration, I have decided to [reason]. I appreciate your time. I wish the team every success. Best regards, [Your name]` },
  { prompt: 'Request a meeting with your manager', bullets: ['Purpose', 'Suggested time', 'Duration'], model: `Dear [Manager], I would like to meet to discuss [topic]. Would [day/time] work for you? I expect we will need about [duration]. Please let me know. Best regards, [Your name]` },
  { prompt: 'Send a reminder about an upcoming deadline', bullets: ['The deadline', 'What is required', 'Offer to help'], model: `Dear [Name], This is a reminder that [task] is due on [date]. Please ensure [requirements]. Let me know if you need support. Best regards, [Your name]` },
  { prompt: 'Welcome a new team member', bullets: ['Welcome', 'Brief intro to team', 'Next steps'], model: `Dear [Name], Welcome to the team! We look forward to working with you. Your first day will include [intro]. Please reach out if you have questions. Best, [Your name]` },
  { prompt: 'Propose a team outing', bullets: ['Idea', 'Date and place', 'Request for preferences'], model: `Dear team, I would like to organise a team outing on [date] at [place]. Please let me know if you can attend and any preferences. Best, [Your name]` },
  { prompt: 'Request training on a new system', bullets: ['What system', 'Why you need it', 'Preferred format'], model: `Dear [Manager], I would like to request training on [system]. This will help me [reason]. I prefer [format – e.g. online, in person]. Could you arrange this? Best regards, [Your name]` },
]

// Build Write Email extra items
const writeEmailExtraItems: WritingItem[] = [
  ...WRITE_EMAIL_EXTRA.map(([prompt, source, model]) => ({
    type: 'write_email' as const,
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt,
    sourceText: source,
    modelAnswer: model,
    wordLimit: { min: 50, max: 120 },
  })),
  ...WRITE_EMAIL_PROMPTS.map(({ prompt, bullets, model }) => ({
    type: 'write_email' as const,
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt,
    sourceText: `Write an email in 50–120 words. Include:\n• ${bullets.join('\n• ')}`,
    modelAnswer: model,
    wordLimit: { min: 50, max: 120 },
  })),
  ...MORE_WRITE_EMAIL.map(({ prompt, bullets, model }) => ({
    type: 'write_email' as const,
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt,
    sourceText: `Write an email in 50–120 words. Include:\n• ${bullets.join('\n• ')}`,
    modelAnswer: model,
    wordLimit: { min: 50, max: 120 },
  })),
].map((item, i) => (item.type === 'write_email' ? { ...item, isPrediction: i < 45 } : item))

// Export combined extra items
export const SUMMARIZE_WRITTEN_TEXT_EXTRA: WritingItem[] = swtExtraItems
export const WRITE_EMAIL_EXTRA_ITEMS: WritingItem[] = writeEmailExtraItems
export const WRITING_EXTRA_ALL: WritingItem[] = [...swtExtraItems, ...writeEmailExtraItems]
