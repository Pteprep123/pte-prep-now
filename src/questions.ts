/**
 * PTE Question Bank – all core task types with prompts and model answers.
 * Structure supports scaling to thousands of questions (e.g. load from API later).
 */
export type Skill = 'speaking' | 'writing' | 'reading' | 'listening'

export type TaskType =
  | 'read_aloud'
  | 'repeat_sentence'
  | 'describe_image'
  | 'retell_lecture'
  | 'answer_short_question'
  | 'summarize_written_text'
  | 'write_email'
  | 'write_essay'
  | 'reading_multiple_choice_single'
  | 'reading_multiple_choice_multiple'
  | 'reorder_paragraphs'
  | 'fill_blanks_reading'
  | 'fill_blanks_rw'
  | 'summarize_spoken_text'
  | 'listening_multiple_choice_single'
  | 'listening_multiple_choice_multiple'
  | 'fill_blanks_listening'
  | 'highlight_correct_summary'
  | 'select_missing_word'
  | 'highlight_incorrect_words'
  | 'write_from_dictation'

export interface BankItem {
  id: string
  skill: Skill
  taskType: TaskType
  prompt: string
  modelAnswer: string
}

import { getReadAloudParagraphs } from './speakingData'
import { getWritingItems } from './writingData'

const genId = (skill: string, type: string, n: number) => `${skill}_${type}_${n}`

// ----- SPEAKING -----
// Read aloud: 4–5 line paragraphs (real exam format). Source: speakingData.ts
const readAloud: BankItem[] = getReadAloudParagraphs(25).map((text, i) => ({
  id: genId('s', 'ra', i + 1),
  skill: 'speaking',
  taskType: 'read_aloud' as const,
  prompt: text,
  modelAnswer: text,
}))

const repeatSentence: BankItem[] = [
  { id: genId('s', 'rs', 1), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The library is closed on public holidays and weekends.', modelAnswer: 'The library is closed on public holidays and weekends.' },
  { id: genId('s', 'rs', 2), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Please submit your assignment before the deadline.', modelAnswer: 'Please submit your assignment before the deadline.' },
  { id: genId('s', 'rs', 3), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The meeting has been rescheduled to next Monday.', modelAnswer: 'The meeting has been rescheduled to next Monday.' },
  { id: genId('s', 'rs', 4), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Students must bring their identification to the exam center.', modelAnswer: 'Students must bring their identification to the exam center.' },
  { id: genId('s', 'rs', 5), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The new policy will take effect from the beginning of next month.', modelAnswer: 'The new policy will take effect from the beginning of next month.' },
  { id: genId('s', 'rs', 6), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Research shows that regular exercise improves mental health.', modelAnswer: 'Research shows that regular exercise improves mental health.' },
  { id: genId('s', 'rs', 7), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The company announced record profits for the third quarter.', modelAnswer: 'The company announced record profits for the third quarter.' },
  { id: genId('s', 'rs', 8), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'All participants are required to complete the registration form.', modelAnswer: 'All participants are required to complete the registration form.' },
  { id: genId('s', 'rs', 9), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The seminar will be held in the main auditorium at three o’clock.', modelAnswer: 'The seminar will be held in the main auditorium at three o’clock.' },
  { id: genId('s', 'rs', 10), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Environmental awareness has increased significantly in recent years.', modelAnswer: 'Environmental awareness has increased significantly in recent years.' },
  { id: genId('s', 'rs', 11), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The office will be closed for the national holiday next week.', modelAnswer: 'The office will be closed for the national holiday next week.' },
  { id: genId('s', 'rs', 12), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Customer satisfaction is our top priority.', modelAnswer: 'Customer satisfaction is our top priority.' },
  { id: genId('s', 'rs', 13), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'Please check your email for the meeting invitation.', modelAnswer: 'Please check your email for the meeting invitation.' },
  { id: genId('s', 'rs', 14), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'The project deadline has been extended to the end of the month.', modelAnswer: 'The project deadline has been extended to the end of the month.' },
  { id: genId('s', 'rs', 15), skill: 'speaking', taskType: 'repeat_sentence', prompt: 'We need to discuss the budget before making any decisions.', modelAnswer: 'We need to discuss the budget before making any decisions.' },
]

const describeImage: BankItem[] = [
  { id: genId('s', 'di', 1), skill: 'speaking', taskType: 'describe_image', prompt: 'A bar chart showing monthly sales from January to December. Sales peak in November.', modelAnswer: 'This bar chart shows monthly sales over twelve months. Sales start moderately in January, dip slightly in the middle of the year, and rise sharply toward the end, with the highest peak in November. This could reflect seasonal demand or holiday shopping.' },
  { id: genId('s', 'di', 2), skill: 'speaking', taskType: 'describe_image', prompt: 'A pie chart of energy sources: coal 35%, gas 30%, renewables 20%, nuclear 15%.', modelAnswer: 'The pie chart displays the mix of energy sources. Coal is the largest share at 35%, followed by gas at 30%. Renewables account for 20% and nuclear for 15%. Fossil fuels still make up most of the total.' },
  { id: genId('s', 'di', 3), skill: 'speaking', taskType: 'describe_image', prompt: 'A line graph of online vs in-store retail sales from 2018 to 2024. Online rises steadily.', modelAnswer: 'The line graph compares online and in-store retail sales from 2018 to 2024. In-store sales remain relatively flat, while online sales increase steadily each year. By 2024, online sales exceed in-store, showing a clear shift to e-commerce.' },
  { id: genId('s', 'di', 4), skill: 'speaking', taskType: 'describe_image', prompt: 'A diagram of the water cycle: evaporation, condensation, precipitation, collection.', modelAnswer: 'The diagram illustrates the water cycle. Water evaporates from oceans and land, forms clouds through condensation, falls as precipitation, and is collected in rivers and groundwater before the cycle repeats.' },
  { id: genId('s', 'di', 5), skill: 'speaking', taskType: 'describe_image', prompt: 'A map showing population density: coastal areas are darker, inland lighter.', modelAnswer: 'The map shows population density. Darker shading along the coast indicates higher density, while lighter shading inland suggests lower density. This pattern is common where ports and trade support larger populations.' },
  { id: genId('s', 'di', 6), skill: 'speaking', taskType: 'describe_image', prompt: 'A flowchart: Application → Review → Interview → Offer → Onboarding.', modelAnswer: 'The flowchart outlines the hiring process. It starts with application, moves to review, then interview, then offer, and ends with onboarding. Each step follows in sequence.' },
  { id: genId('s', 'di', 7), skill: 'speaking', taskType: 'describe_image', prompt: 'A table comparing three phones: price, battery life, camera. Phone A is mid-range.', modelAnswer: 'The table compares three phones on price, battery life, and camera. Phone A is mid-range in price with average battery and camera. Phone B is expensive with the best camera. Phone C is the cheapest with the longest battery life.' },
  { id: genId('s', 'di', 8), skill: 'speaking', taskType: 'describe_image', prompt: 'A photo of a busy city street with cars, buses, and pedestrians.', modelAnswer: 'The image shows a busy city street. There are cars and buses on the road and many pedestrians on the sidewalks. The scene suggests a typical urban rush hour with heavy traffic and activity.' },
  { id: genId('s', 'di', 9), skill: 'speaking', taskType: 'describe_image', prompt: 'A graph of temperature changes over 24 hours. Lowest at 5 am, highest at 2 pm.', modelAnswer: 'The graph shows temperature over 24 hours. The lowest point is around 5 am and the highest around 2 pm. Temperatures then drop again at night, following a typical daily pattern.' },
  { id: genId('s', 'di', 10), skill: 'speaking', taskType: 'describe_image', prompt: 'Two pictures side by side: a traditional classroom and a modern digital classroom.', modelAnswer: 'The two images compare a traditional and a modern classroom. The first has desks, a blackboard, and books. The second has screens, laptops, and a more open layout, showing how technology has changed learning environments.' },
  { id: genId('s', 'di', 11), skill: 'speaking', taskType: 'describe_image', prompt: 'A stacked bar chart comparing revenue by region: North America, Europe, Asia. Asia shows fastest growth.', modelAnswer: 'The stacked bar chart compares revenue across North America, Europe, and Asia. Asia shows the fastest growth over the period. North America and Europe remain significant but grow more slowly.' },
  { id: genId('s', 'di', 12), skill: 'speaking', taskType: 'describe_image', prompt: 'A flowchart showing customer journey: Awareness → Consideration → Purchase → Loyalty.', modelAnswer: 'The flowchart illustrates the customer journey. It starts with awareness, moves to consideration, then purchase, and ends with loyalty. Each stage leads to the next.' },
  { id: genId('s', 'di', 13), skill: 'speaking', taskType: 'describe_image', prompt: 'A photo of a modern office with open desks, plants, and natural light.', modelAnswer: 'The image shows a modern office with open-plan desks, plants, and large windows for natural light. The design suggests a focus on collaboration and wellbeing.' },
  { id: genId('s', 'di', 14), skill: 'speaking', taskType: 'describe_image', prompt: 'A donut chart of household expenses: housing 40%, food 20%, transport 15%, other 25%.', modelAnswer: 'The donut chart breaks down household expenses. Housing is the largest at 40%, followed by food at 20%, transport at 15%, and other at 25%.' },
  { id: genId('s', 'di', 15), skill: 'speaking', taskType: 'describe_image', prompt: 'A line graph of employment rate from 2015 to 2024. Steady rise with a dip in 2020.', modelAnswer: 'The line graph shows the employment rate from 2015 to 2024. There is a steady rise overall, with a noticeable dip in 2020, likely reflecting the pandemic. The trend then recovers.' },
]

const retellLecture: BankItem[] = [
  { id: genId('s', 'rl', 1), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture about causes of climate change: greenhouse gases, deforestation, industry.', modelAnswer: 'The lecture discussed causes of climate change. It mentioned greenhouse gases from burning fossil fuels, deforestation reducing carbon absorption, and industrial emissions. The speaker emphasized the need for global action to reduce these factors.' },
  { id: genId('s', 'rl', 2), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on benefits of remote work: flexibility, less commute, work-life balance.', modelAnswer: 'The lecture focused on benefits of remote work. It highlighted flexibility for employees, less time spent commuting, and better work-life balance. The speaker also noted challenges such as communication and isolation.' },
  { id: genId('s', 'rl', 3), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture about the history of the internet: from ARPANET to the World Wide Web.', modelAnswer: 'The lecture covered the history of the internet. It started with ARPANET in the 1960s, then described the development of protocols and the invention of the World Wide Web. The speaker explained how these steps led to the internet we use today.' },
  { id: genId('s', 'rl', 4), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on renewable energy: solar, wind, and storage technology.', modelAnswer: 'The lecture was about renewable energy. It discussed solar and wind power and how costs have fallen. It also covered advances in storage technology, which help address the intermittent nature of renewables.' },
  { id: genId('s', 'rl', 5), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture about sleep and health: stages of sleep, importance of seven to eight hours.', modelAnswer: 'The lecture explained the link between sleep and health. It described stages of sleep and why seven to eight hours per night is recommended. The speaker warned that poor sleep can affect mood, memory, and physical health.' },
  { id: genId('s', 'rl', 6), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on urbanization: migration to cities, pressure on infrastructure and housing.', modelAnswer: 'The lecture dealt with urbanization. It described migration from rural to urban areas and the resulting pressure on infrastructure, housing, and services. The speaker suggested that planning and investment are needed to manage growth.' },
  { id: genId('s', 'rl', 7), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture about artificial intelligence in medicine: diagnosis, treatment, and ethics.', modelAnswer: 'The lecture focused on AI in medicine. It gave examples of AI aiding diagnosis and treatment planning. The speaker also raised ethical issues such as privacy and the need for human oversight.' },
  { id: genId('s', 'rl', 8), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on ocean pollution: plastic waste, impact on marine life and food chains.', modelAnswer: 'The lecture was about ocean pollution. It emphasized plastic waste and its impact on marine life and food chains. The speaker called for reducing single-use plastics and improving waste management.' },
  { id: genId('s', 'rl', 9), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture about social media and mental health: comparison, screen time, and anxiety.', modelAnswer: 'The lecture discussed social media and mental health. It mentioned comparison with others, excessive screen time, and links to anxiety and stress. The speaker recommended setting limits and being aware of how usage affects wellbeing.' },
  { id: genId('s', 'rl', 10), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on the importance of biodiversity: ecosystems, species loss, and conservation.', modelAnswer: 'The lecture explained the importance of biodiversity. It described how ecosystems depend on variety of species and how species loss threatens these systems. The speaker stressed the need for conservation and sustainable practices.' },
  { id: genId('s', 'rl', 11), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on Canadian immigration pathways: Express Entry, provincial nominees, family sponsorship.', modelAnswer: 'The lecture covered Canadian immigration pathways. It explained Express Entry for skilled workers, provincial nominee programs, and family sponsorship. The speaker noted that language tests like PTE Core are required for many streams.' },
  { id: genId('s', 'rl', 12), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on effective presentation skills: structure, visual aids, and audience engagement.', modelAnswer: 'The lecture focused on presentation skills. It stressed clear structure, use of visual aids, and engaging the audience. The speaker also advised practicing and managing nervousness.' },
  { id: genId('s', 'rl', 13), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on the water cycle: evaporation, condensation, precipitation, and collection.', modelAnswer: 'The lecture described the water cycle. Water evaporates from oceans and land, condenses into clouds, falls as precipitation, and is collected before the cycle repeats. The speaker explained how this affects weather and climate.' },
  { id: genId('s', 'rl', 14), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on teamwork in business: roles, communication, and conflict resolution.', modelAnswer: 'The lecture discussed teamwork in business. It covered roles and responsibilities, the importance of communication, and how to resolve conflicts. The speaker emphasized that diverse teams often produce better results.' },
  { id: genId('s', 'rl', 15), skill: 'speaking', taskType: 'retell_lecture', prompt: 'Lecture on the history of aviation: from the Wright brothers to commercial jets.', modelAnswer: 'The lecture traced the history of aviation from the Wright brothers\' first flight to the development of commercial jets. It highlighted key technological advances and how air travel changed society.' },
]

const answerShortQuestion: BankItem[] = [
  { id: genId('s', 'asq', 1), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call the study of the weather?', modelAnswer: 'Meteorology.' },
  { id: genId('s', 'asq', 2), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What is the opposite of ancient?', modelAnswer: 'Modern.' },
  { id: genId('s', 'asq', 3), skill: 'speaking', taskType: 'answer_short_question', prompt: 'Which organ pumps blood around the body?', modelAnswer: 'The heart.' },
  { id: genId('s', 'asq', 4), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call a person who designs buildings?', modelAnswer: 'An architect.' },
  { id: genId('s', 'asq', 5), skill: 'speaking', taskType: 'answer_short_question', prompt: 'Which continent is the largest by area?', modelAnswer: 'Asia.' },
  { id: genId('s', 'asq', 6), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What is the capital of Australia?', modelAnswer: 'Canberra.' },
  { id: genId('s', 'asq', 7), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call a period of ten years?', modelAnswer: 'A decade.' },
  { id: genId('s', 'asq', 8), skill: 'speaking', taskType: 'answer_short_question', prompt: 'Which gas do plants absorb from the air?', modelAnswer: 'Carbon dioxide.' },
  { id: genId('s', 'asq', 9), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What is the study of the mind and behavior called?', modelAnswer: 'Psychology.' },
  { id: genId('s', 'asq', 10), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call a book that lists words and their meanings?', modelAnswer: 'A dictionary.' },
  { id: genId('s', 'asq', 11), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What is the capital of Canada?', modelAnswer: 'Ottawa.' },
  { id: genId('s', 'asq', 12), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call a person who fixes teeth?', modelAnswer: 'A dentist.' },
  { id: genId('s', 'asq', 13), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What is the opposite of increase?', modelAnswer: 'Decrease.' },
  { id: genId('s', 'asq', 14), skill: 'speaking', taskType: 'answer_short_question', prompt: 'Which planet is closest to the sun?', modelAnswer: 'Mercury.' },
  { id: genId('s', 'asq', 15), skill: 'speaking', taskType: 'answer_short_question', prompt: 'What do we call a period of 100 years?', modelAnswer: 'A century.' },
]

// ----- WRITING (from writingData – PTE Core: SWT + Write Email; Academic: Write Essay) -----
const writingItems = getWritingItems()
const summarizeWrittenText: BankItem[] = writingItems
  .filter((w) => w.type === 'summarize_written_text')
  .map((w, i) => ({
    id: genId('w', 'swt', i + 1),
    skill: 'writing' as const,
    taskType: 'summarize_written_text' as const,
    prompt: (w.sourceText || w.prompt) as string,
    modelAnswer: w.modelAnswer,
  }))

const writeEmail: BankItem[] = writingItems
  .filter((w) => w.type === 'write_email')
  .map((w, i) => ({
    id: genId('w', 'we', i + 1),
    skill: 'writing' as const,
    taskType: 'write_email' as const,
    prompt: (w.sourceText || w.prompt) as string,
    modelAnswer: w.modelAnswer,
  }))

const writeEssay: BankItem[] = [
  { id: genId('w', 'we', 1), skill: 'writing', taskType: 'write_essay', prompt: 'Do you agree or disagree that technology has improved education? Discuss with reasons and examples.', modelAnswer: 'Technology has significantly improved education. First, online platforms and digital resources give students access to materials anytime. Second, tools like videos and simulations make complex topics easier to understand. Third, communication between teachers and students is faster. However, access can be unequal and screen time can be a concern. Overall, the benefits outweigh the drawbacks when technology is used thoughtfully.' },
  { id: genId('w', 'we', 2), skill: 'writing', taskType: 'write_essay', prompt: 'Discuss the advantages and disadvantages of studying abroad.', modelAnswer: 'Studying abroad has several advantages. Students gain language skills, experience a new culture, and often improve their career prospects. They also become more independent. Disadvantages include high costs, distance from family, and sometimes difficulty adjusting. Despite these challenges, many find the experience valuable for personal and professional growth.' },
  { id: genId('w', 'we', 3), skill: 'writing', taskType: 'write_essay', prompt: 'Should governments invest more in public transport? Give your view with examples.', modelAnswer: 'Governments should invest more in public transport. It reduces traffic congestion and air pollution, helps people who cannot drive, and can be more efficient than private cars. Cities with good public transport often have better quality of life. Investment in trains and buses is therefore a worthwhile use of public money.' },
  { id: genId('w', 'we', 4), skill: 'writing', taskType: 'write_essay', prompt: 'Is social media more beneficial or harmful for society? Discuss.', modelAnswer: 'Social media has both benefits and harms. It helps people stay connected, share information, and run businesses. On the other hand, it can spread misinformation, affect mental health, and invade privacy. Whether it is more beneficial or harmful depends on how it is used and regulated. Education and responsible use can help maximize benefits and reduce harms.' },
  { id: genId('w', 'we', 5), skill: 'writing', taskType: 'write_essay', prompt: 'Do you think remote work will become the norm in the future? Why or why not?', modelAnswer: 'Remote work may become more common but is unlikely to be the only norm. It offers flexibility and cost savings, and technology makes it possible. Yet many jobs require a physical presence, and some people prefer offices for collaboration and social contact. The future will probably be a mix of remote and office-based work depending on the role and preference.' },
  { id: genId('w', 'we', 6), skill: 'writing', taskType: 'write_essay', prompt: 'What are the main causes of environmental pollution and what can be done to reduce it?', modelAnswer: 'The main causes of environmental pollution include industry, transport, and waste. To reduce it, governments can enforce stricter rules and support clean energy. Individuals can use less plastic, travel sustainably, and recycle. Companies can adopt greener processes. Combined efforts at all levels are needed to achieve a cleaner environment.' },
  { id: genId('w', 'we', 7), skill: 'writing', taskType: 'write_essay', prompt: 'Should university education be free for everyone? Discuss.', modelAnswer: 'Free university education has pros and cons. It could give everyone equal opportunity and reduce student debt. However, someone has to pay, usually through taxes, and not all taxpayers may support it. A balanced approach might be to offer free or subsidized places for certain fields or income groups, while keeping some fee-based options.' },
  { id: genId('w', 'we', 8), skill: 'writing', taskType: 'write_essay', prompt: 'How important is it to preserve traditional cultures in a globalized world?', modelAnswer: 'Preserving traditional cultures is important because they carry history, values, and identity. Globalization can spread the same habits and ideas everywhere, which may weaken local traditions. At the same time, cultures have always changed. The goal could be to keep core traditions alive while allowing adaptation, so that people can benefit from both global connections and local heritage.' },
  { id: genId('w', 'we', 9), skill: 'writing', taskType: 'write_essay', prompt: 'Do the benefits of international travel outweigh the environmental cost?', modelAnswer: 'International travel brings benefits such as cultural exchange and economic gains for tourism. Yet flying produces significant emissions and contributes to climate change. To balance this, people can travel less often, choose closer destinations, or offset emissions. The industry can invest in cleaner technology. The benefits of travel can be kept while reducing its environmental impact.' },
  { id: genId('w', 'we', 10), skill: 'writing', taskType: 'write_essay', prompt: 'Is it better to work in a large company or a small one? Give reasons.', modelAnswer: 'Both large and small companies have advantages. Large companies often offer more stability, benefits, and career paths. Small companies may offer more responsibility, flexibility, and a closer team. The best choice depends on a person’s goals and style. Some prefer security and structure; others prefer variety and impact. There is no single right answer.' },
  { id: genId('w', 'we', 11), skill: 'writing', taskType: 'write_essay', prompt: 'How can individuals contribute to protecting the environment? Discuss practical steps.', modelAnswer: 'Individuals can help protect the environment in several ways. Reducing plastic use, recycling, and choosing sustainable products can lower waste. Using public transport or cycling cuts emissions. Supporting green policies and educating others can create wider change. Small daily actions add up when many people participate.' },
  { id: genId('w', 'we', 12), skill: 'writing', taskType: 'write_essay', prompt: 'Why is learning English important for immigration to Canada? Give your view.', modelAnswer: 'Learning English is important for Canadian immigration because language proficiency affects employability, integration, and communication in daily life. Tests like PTE Core measure this ability. Higher scores can increase points in Express Entry and other programs. Good English helps newcomers access services, build networks, and succeed in their new country.' },
  { id: genId('w', 'we', 13), skill: 'writing', taskType: 'write_essay', prompt: 'Should companies allow employees to work from home permanently? Discuss pros and cons.', modelAnswer: 'Permanent remote work has pros and cons. Benefits include flexibility, reduced commute, and access to global talent. Drawbacks can be less collaboration, isolation, and blurred work-life boundaries. A hybrid model or choice based on role may work best. Companies should consider what suits their culture and tasks.' },
  { id: genId('w', 'we', 14), skill: 'writing', taskType: 'write_essay', prompt: 'What role should governments play in supporting education?', modelAnswer: 'Governments can support education by funding schools, setting standards, and ensuring access for all. They can provide grants and loans for higher education and invest in teacher training. Policies that reduce inequality, such as support for disadvantaged students, are important. Governments should balance public investment with flexibility for innovation.' },
  { id: genId('w', 'we', 15), skill: 'writing', taskType: 'write_essay', prompt: 'Do you think cities should encourage cycling? Why or why not?', modelAnswer: 'Cities should encourage cycling because it reduces traffic, improves air quality, and promotes health. Bike lanes and bike-sharing make cycling safer and more convenient. Some challenges include weather and distances, but for many urban trips cycling is practical. Investment in cycling infrastructure benefits both individuals and the community.' },
]

// ----- READING -----
const readingMcqSingle: BankItem[] = [
  { id: genId('r', 'mc1', 1), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'According to the passage, what is the main reason many species are endangered?\n\nA) Climate change only\nB) Loss of habitat and human activity\nC) Natural disasters only\nD) Lack of food', modelAnswer: 'B) Loss of habitat and human activity' },
  { id: genId('r', 'mc1', 2), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The author suggests that effective time management primarily depends on:\n\nA) Working longer hours\nB) Prioritizing tasks and planning\nC) Using the latest apps\nD) Avoiding breaks', modelAnswer: 'B) Prioritizing tasks and planning' },
  { id: genId('r', 'mc1', 3), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'What is the central idea of the text about renewable energy?\n\nA) It is too expensive to use\nB) It is becoming more affordable and widely adopted\nC) It only works in sunny countries\nD) It has no impact on the environment', modelAnswer: 'B) It is becoming more affordable and widely adopted' },
  { id: genId('r', 'mc1', 4), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The passage implies that success in PTE Core requires:\n\nA) Only good grammar\nB) Regular practice and familiarity with task types\nC) A native speaker\'s accent\nD) Memorizing answers', modelAnswer: 'B) Regular practice and familiarity with task types' },
  { id: genId('r', 'mc1', 5), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'According to the text, why is PTE Core used for Canadian immigration?\n\nA) It is easier than other tests\nB) It reflects real-life everyday English ability\nC) It is free\nD) It is only for certain professions', modelAnswer: 'B) It reflects real-life everyday English ability' },
  { id: genId('r', 'mc1', 6), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The main purpose of the paragraph is to:\n\nA) Entertain the reader\nB) Explain the benefits of reading aloud for pronunciation\nC) Sell a product\nD) Criticize schools', modelAnswer: 'B) Explain the benefits of reading aloud for pronunciation' },
  { id: genId('r', 'mc1', 7), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'What can be inferred about the writer\'s view on technology in education?\n\nA) It should be banned\nB) It is useful when used appropriately\nC) It replaces teachers completely\nD) It is only for young students', modelAnswer: 'B) It is useful when used appropriately' },
  { id: genId('r', 'mc1', 8), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The word "sustainable" in the passage is closest in meaning to:\n\nA) Expensive\nB) Able to be maintained long-term\nC) Temporary\nD) Difficult', modelAnswer: 'B) Able to be maintained long-term' },
  { id: genId('r', 'mc1', 9), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'According to the passage, what is a key factor in reducing pollution?\n\nA) Ignoring the problem\nB) Government policies and individual action\nC) Moving to another country\nD) Using more cars', modelAnswer: 'B) Government policies and individual action' },
  { id: genId('r', 'mc1', 10), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The author\'s tone in the passage is best described as:\n\nA) Angry\nB) Informative and neutral\nC) Humorous\nD) Sad', modelAnswer: 'B) Informative and neutral' },
  { id: genId('r', 'mc1', 11), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: '"Effective communication requires clarity and respect." The key elements are:\n\nA) Speed and volume\nB) Clarity and respect\nC) Length and detail\nD) Formality only', modelAnswer: 'B) Clarity and respect' },
  { id: genId('r', 'mc1', 12), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'According to the passage, why is sleep important?\n\nA) It is not important\nB) It affects mood, memory, and health\nC) It only affects physical health\nD) It is optional', modelAnswer: 'B) It affects mood, memory, and health' },
  { id: genId('r', 'mc1', 13), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: '"Canada values diversity and inclusion." The passage suggests:\n\nA) Only certain groups welcome\nB) Diversity is valued\nC) Immigration is restricted\nD) No language requirement', modelAnswer: 'B) Diversity is valued' },
  { id: genId('r', 'mc1', 14), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: 'The main idea about workplace safety is:\n\nA) It is optional\nB) Training and procedures prevent accidents\nC) Only managers need training\nD) Accidents are unavoidable', modelAnswer: 'B) Training and procedures prevent accidents' },
  { id: genId('r', 'mc1', 15), skill: 'reading', taskType: 'reading_multiple_choice_single', prompt: '"Budget planning helps avoid overspending." Implied:\n\nA) Planning has no benefit\nB) Planning helps control spending\nC) Everyone overspends\nD) Budgets are fixed', modelAnswer: 'B) Planning helps control spending' },
]

const fillBlanksReading: BankItem[] = [
  { id: genId('r', 'fb', 1), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The _____ of the internet has changed how people work and communicate.\nOptions: invent / invention / invented / inventing', modelAnswer: 'invention' },
  { id: genId('r', 'fb', 2), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'Students are _____ to submit their assignments before the deadline.\nOptions: require / required / requirement / requires', modelAnswer: 'required' },
  { id: genId('r', 'fb', 3), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The report _____ that sales increased by 20% last year.\nOptions: show / shows / showing / shown', modelAnswer: 'shows' },
  { id: genId('r', 'fb', 4), skill: 'reading', taskType: 'fill_blanks_reading', prompt: '_____ energy sources such as solar and wind are becoming cheaper.\nOptions: Renew / Renewable / Renewing / Renewed', modelAnswer: 'Renewable' },
  { id: genId('r', 'fb', 5), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The meeting was _____ to next Monday due to scheduling conflicts.\nOptions: reschedule / rescheduled / rescheduling / reschedules', modelAnswer: 'rescheduled' },
  { id: genId('r', 'fb', 6), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'Research _____ that regular exercise improves mental health.\nOptions: suggest / suggests / suggesting / suggested', modelAnswer: 'suggests' },
  { id: genId('r', 'fb', 7), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The company announced _____ profits for the third quarter.\nOptions: record / recording / recorded / records', modelAnswer: 'record' },
  { id: genId('r', 'fb', 8), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'PTE Core _____ everyday English for Canadian immigration and citizenship.\nOptions: test / tests / tested / testing', modelAnswer: 'tests' },
  { id: genId('r', 'fb', 9), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The _____ of climate change requires global cooperation.\nOptions: solve / solution / solving / solved', modelAnswer: 'solution' },
  { id: genId('r', 'fb', 10), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'Libraries have _____ from book repositories to community hubs.\nOptions: evolve / evolved / evolving / evolution', modelAnswer: 'evolved' },
  { id: genId('r', 'fb', 11), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The _____ of online shopping has changed retail forever.\nOptions: rise / rising / rose / risen', modelAnswer: 'rise' },
  { id: genId('r', 'fb', 12), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'Employees should _____ their manager if they cannot meet the deadline.\nOptions: inform / informs / informed / informing', modelAnswer: 'inform' },
  { id: genId('r', 'fb', 13), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The weather _____ to improve by the weekend.\nOptions: expect / expects / expected / is expected', modelAnswer: 'is expected' },
  { id: genId('r', 'fb', 14), skill: 'reading', taskType: 'fill_blanks_reading', prompt: '_____ communication is key to a successful team.\nOptions: Effect / Effective / Effectively / Effectiveness', modelAnswer: 'Effective' },
  { id: genId('r', 'fb', 15), skill: 'reading', taskType: 'fill_blanks_reading', prompt: 'The company _____ its profits by 15% last quarter.\nOptions: increase / increased / increasing / increases', modelAnswer: 'increased' },
]

const reorderParagraphs: BankItem[] = [
  { id: genId('r', 'rop', 1), skill: 'reading', taskType: 'reorder_paragraphs', prompt: 'Put the sentences in order:\n\nA) As a result, many companies now offer flexible working arrangements.\nB) Remote work has become increasingly common over the past decade.\nC) This shift was accelerated by the pandemic and advances in technology.\nD) Employees and employers have both recognized the benefits of working from home.', modelAnswer: 'Correct order: B, C, D, A. (Topic introduced → cause → development → result)' },
  { id: genId('r', 'rop', 2), skill: 'reading', taskType: 'reorder_paragraphs', prompt: 'Put the sentences in order:\n\nA) Finally, it is stored or used by the body.\nB) Digestion begins in the mouth when food is chewed.\nC) The process continues in the stomach and small intestine.\nD) Nutrients are then absorbed into the bloodstream.', modelAnswer: 'Correct order: B, C, D, A. (Process sequence: start → middle → absorption → end)' },
  { id: genId('r', 'rop', 3), skill: 'reading', taskType: 'reorder_paragraphs', prompt: 'Put the sentences in order:\n\nA) Therefore, many schools now teach digital skills from an early age.\nB) Technology is changing how we learn and work.\nC) Employers increasingly expect basic computer literacy.\nD) This trend began with the rise of personal computers.', modelAnswer: 'Correct order: B, D, C, A.' },
  { id: genId('r', 'rop', 4), skill: 'reading', taskType: 'reorder_paragraphs', prompt: 'Put the sentences in order:\n\nA) Then mix the dry and wet ingredients together.\nB) First, preheat the oven to 180 degrees.\nC) Finally, bake for 25 minutes.\nD) Next, grease the baking pan.', modelAnswer: 'Correct order: B, D, A, C.' },
  { id: genId('r', 'rop', 5), skill: 'reading', taskType: 'reorder_paragraphs', prompt: 'Put the sentences in order:\n\nA) She got the job after a successful interview.\nB) Maria applied for a position at the company.\nC) She sent her resume and cover letter.\nD) The company invited her for an interview.', modelAnswer: 'Correct order: B, C, D, A.' },
]

const fillBlanksRw: BankItem[] = [
  { id: genId('r', 'fbrw', 1), skill: 'reading', taskType: 'fill_blanks_rw', prompt: 'The _____ of renewable energy has led to a _____ in fossil fuel use in many countries.\nDropdowns: adopt / adoption / reduce / reduction', modelAnswer: 'adoption, reduction' },
  { id: genId('r', 'fbrw', 2), skill: 'reading', taskType: 'fill_blanks_rw', prompt: 'Students _____ to complete the assignment by Friday; _____ the deadline will result in a lower grade.\nDropdowns: require / required / miss / missing', modelAnswer: 'are required, Missing' },
  { id: genId('r', 'fbrw', 3), skill: 'reading', taskType: 'fill_blanks_rw', prompt: 'The _____ of the project depends on _____ funding from the board.\nDropdowns: success / successful / secure / securing', modelAnswer: 'success, securing' },
  { id: genId('r', 'fbrw', 4), skill: 'reading', taskType: 'fill_blanks_rw', prompt: '_____ feedback from customers helps _____ product quality.\nDropdowns: regular / regularly | improve / improvement', modelAnswer: 'Regular, improve' },
  { id: genId('r', 'fbrw', 5), skill: 'reading', taskType: 'fill_blanks_rw', prompt: 'The _____ in temperature caused a _____ in energy demand.\nDropdowns: increase / increased | rise / rising', modelAnswer: 'increase, rise' },
]

// ----- LISTENING -----
const summarizeSpokenText: BankItem[] = [
  { id: genId('l', 'sst', 1), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture about causes of climate change and the role of greenhouse gases.', modelAnswer: 'The lecture explained that climate change is largely caused by greenhouse gases from human activities such as burning fossil fuels and deforestation, and emphasized the need for global action to reduce emissions.' },
  { id: genId('l', 'sst', 2), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Talk on the benefits of remote work for employees and companies.', modelAnswer: 'The speaker discussed benefits of remote work including flexibility for employees, reduced costs for companies, and access to a wider talent pool, while also noting challenges like communication and isolation.' },
  { id: genId('l', 'sst', 3), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on the history and growth of the internet.', modelAnswer: 'The lecture covered the development of the internet from early networks to the World Wide Web and its impact on communication, business, and daily life.' },
  { id: genId('l', 'sst', 4), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Discussion on renewable energy and falling costs of solar and wind.', modelAnswer: 'The talk focused on renewable energy sources such as solar and wind, explaining that costs have fallen significantly and that storage technology is improving to address intermittency.' },
  { id: genId('l', 'sst', 5), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture about sleep and its importance for health and performance.', modelAnswer: 'The lecture explained the role of sleep in physical and mental health, described sleep stages, and recommended seven to eight hours per night for most adults.' },
  { id: genId('l', 'sst', 6), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Talk on urbanization and pressure on cities.', modelAnswer: 'The speaker discussed urbanization, including migration to cities and the resulting pressure on infrastructure, housing, and services, and the need for better planning.' },
  { id: genId('l', 'sst', 7), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on artificial intelligence in healthcare.', modelAnswer: 'The lecture described uses of AI in healthcare for diagnosis and treatment planning and raised ethical issues such as privacy and the need for human oversight.' },
  { id: genId('l', 'sst', 8), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Discussion on ocean pollution and plastic waste.', modelAnswer: 'The talk focused on ocean pollution, especially plastic waste, its impact on marine life and food chains, and the need to reduce single-use plastics and improve waste management.' },
  { id: genId('l', 'sst', 9), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on social media and mental health.', modelAnswer: 'The lecture discussed links between social media use and mental health, including comparison, screen time, and anxiety, and suggested setting limits and being aware of usage.' },
  { id: genId('l', 'sst', 10), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Talk on biodiversity and conservation.', modelAnswer: 'The speaker explained the importance of biodiversity for ecosystems, the threat of species loss, and the need for conservation and sustainable practices.' },
  { id: genId('l', 'sst', 11), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on Canadian immigration and language requirements.', modelAnswer: 'The lecture explained Canadian immigration pathways and the role of language tests such as PTE Core for demonstrating English proficiency in Express Entry and other programs.' },
  { id: genId('l', 'sst', 12), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Talk on workplace communication and feedback.', modelAnswer: 'The speaker discussed the importance of clear communication in the workplace and how constructive feedback can improve performance and team dynamics.' },
  { id: genId('l', 'sst', 13), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on healthy eating and nutrition.', modelAnswer: 'The lecture covered healthy eating habits, the benefits of vegetables and whole grains, and how limiting processed foods can improve energy and long-term health.' },
  { id: genId('l', 'sst', 14), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Discussion on public transport and urban mobility.', modelAnswer: 'The talk focused on the benefits of public transport for reducing congestion and emissions and how cities are investing in buses, trains, and cycling infrastructure.' },
  { id: genId('l', 'sst', 15), skill: 'listening', taskType: 'summarize_spoken_text', prompt: 'Lecture on time management and productivity.', modelAnswer: 'The speaker explained techniques for better time management, including prioritization, planning, and taking breaks, and how these can improve productivity and reduce stress.' },
]

const writeFromDictation: BankItem[] = [
  { id: genId('l', 'wfd', 1), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The library is closed on public holidays and weekends.' },
  { id: genId('l', 'wfd', 2), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Please submit your assignment before the deadline.' },
  { id: genId('l', 'wfd', 3), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The meeting has been rescheduled to next Monday.' },
  { id: genId('l', 'wfd', 4), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Students must bring their identification to the exam center.' },
  { id: genId('l', 'wfd', 5), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The new policy will take effect from the beginning of next month.' },
  { id: genId('l', 'wfd', 6), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Research shows that regular exercise improves mental health.' },
  { id: genId('l', 'wfd', 7), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The company announced record profits for the third quarter.' },
  { id: genId('l', 'wfd', 8), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'All participants are required to complete the registration form.' },
  { id: genId('l', 'wfd', 9), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The seminar will be held in the main auditorium at three o’clock.' },
  { id: genId('l', 'wfd', 10), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Environmental awareness has increased significantly in recent years.' },
  { id: genId('l', 'wfd', 11), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The office will be closed for the national holiday next week.' },
  { id: genId('l', 'wfd', 12), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Customer satisfaction is our top priority.' },
  { id: genId('l', 'wfd', 13), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'Please check your email for the meeting invitation.' },
  { id: genId('l', 'wfd', 14), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'The project deadline has been extended to the end of the month.' },
  { id: genId('l', 'wfd', 15), skill: 'listening', taskType: 'write_from_dictation', prompt: 'You will hear a sentence. Type it exactly as you hear it.', modelAnswer: 'We need to discuss the budget before making any decisions.' },
]

const listeningMcqSingle: BankItem[] = [
  { id: genId('l', 'lmc1', 1), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'According to the lecture, what is the main cause of ocean pollution?\n\nA) Oil spills only\nB) Plastic waste and human activity\nC) Natural erosion\nD) Marine animals', modelAnswer: 'B) Plastic waste and human activity' },
  { id: genId('l', 'lmc1', 2), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'What does the speaker recommend for improving sleep?\n\nA) Working later\nB) Keeping a regular schedule and avoiding screens before bed\nC) Sleeping during the day\nD) Drinking more coffee', modelAnswer: 'B) Keeping a regular schedule and avoiding screens before bed' },
  { id: genId('l', 'lmc1', 3), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'According to the talk, what is a key benefit of remote work?\n\nA) Longer hours\nB) Flexibility and reduced commute\nC) More meetings\nD) Less technology', modelAnswer: 'B) Flexibility and reduced commute' },
  { id: genId('l', 'lmc1', 4), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'What is the speaker’s main point about renewable energy?\n\nA) It is not reliable\nB) Costs have fallen and adoption is growing\nC) It only works at night\nD) It is being abandoned', modelAnswer: 'B) Costs have fallen and adoption is growing' },
  { id: genId('l', 'lmc1', 5), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'According to the lecture, why is biodiversity important?\n\nA) It is not important\nB) Ecosystems depend on it for balance and function\nC) It only affects plants\nD) It increases pollution', modelAnswer: 'B) Ecosystems depend on it for balance and function' },
  { id: genId('l', 'lmc1', 6), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'What does the speaker say about PTE Core?\n\nA) It is only for academic study\nB) It is accepted for Canadian immigration and tests everyday English\nC) It is not recognized\nD) It is harder than other tests', modelAnswer: 'B) It is accepted for Canadian immigration and tests everyday English' },
  { id: genId('l', 'lmc1', 7), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'According to the talk, what helps improve workplace communication?\n\nA) Longer meetings\nB) Clear feedback and active listening\nC) Fewer emails\nD) Working alone', modelAnswer: 'B) Clear feedback and active listening' },
  { id: genId('l', 'lmc1', 8), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'What is the main point about healthy eating?\n\nA) Only organic food matters\nB) A balanced diet with whole foods supports health\nC) Snacking is bad\nD) Supplements replace food', modelAnswer: 'B) A balanced diet with whole foods supports health' },
  { id: genId('l', 'lmc1', 9), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'According to the lecture, what is a benefit of public transport?\n\nA) Faster than cars always\nB) Reduces traffic and emissions\nC) No cost\nD) Available everywhere', modelAnswer: 'B) Reduces traffic and emissions' },
  { id: genId('l', 'lmc1', 10), skill: 'listening', taskType: 'listening_multiple_choice_single', prompt: 'What does the speaker recommend for time management?\n\nA) Working without breaks\nB) Prioritizing tasks and planning ahead\nC) Multitasking always\nD) Avoiding deadlines', modelAnswer: 'B) Prioritizing tasks and planning ahead' },
]

// ----- Export flat list and by category for UI -----
const allSpeaking = [...readAloud, ...repeatSentence, ...describeImage, ...retellLecture, ...answerShortQuestion]
const allWriting = [...summarizeWrittenText, ...writeEmail, ...writeEssay]
const allReading = [...readingMcqSingle, ...fillBlanksReading, ...reorderParagraphs, ...fillBlanksRw]
const allListening = [...summarizeSpokenText, ...writeFromDictation, ...listeningMcqSingle]

export const QUESTION_BANK: BankItem[] = [
  ...allSpeaking,
  ...allWriting,
  ...allReading,
  ...allListening,
]

export const BANK_BY_SKILL: Record<Skill, BankItem[]> = {
  speaking: allSpeaking,
  writing: allWriting,
  reading: allReading,
  listening: allListening,
}

export type ExamType = 'core' | 'academic'

/** Get questions for a skill, filtered by exam type and optionally task type. PTE Core: SWT + Write Email; PTE Academic: Write Essay. */
export function getBankItems(skill: Skill, taskType?: TaskType, examType: ExamType = 'core'): BankItem[] {
  let list = BANK_BY_SKILL[skill]
  if (examType === 'core') {
    list = list.filter((q) => q.taskType !== 'write_essay')
  } else {
    list = list.filter((q) => q.taskType !== 'write_email')
  }
  if (!taskType) return list
  return list.filter((q) => q.taskType === taskType)
}

/** All task types in the bank for a skill, filtered by exam type */
export function getTaskTypesInBank(skill: Skill, examType: ExamType = 'core'): TaskType[] {
  let list = BANK_BY_SKILL[skill]
  if (examType === 'core') list = list.filter((q) => q.taskType !== 'write_essay')
  else list = list.filter((q) => q.taskType !== 'write_email')
  const set = new Set(list.map((q) => q.taskType))
  return Array.from(set)
}

export const TASK_LABELS: Record<TaskType, string> = {
  read_aloud: 'Read aloud',
  repeat_sentence: 'Repeat sentence',
  describe_image: 'Describe image',
  retell_lecture: 'Re-tell lecture',
  answer_short_question: 'Answer short question',
  summarize_written_text: 'Summarize written text',
  write_email: 'Write email',
  write_essay: 'Write essay',
  reading_multiple_choice_single: 'Multiple choice (single)',
  reading_multiple_choice_multiple: 'Multiple choice (multiple)',
  reorder_paragraphs: 'Re-order paragraphs',
  fill_blanks_reading: 'Fill in the blanks (Reading)',
  fill_blanks_rw: 'Fill in the blanks (R&W)',
  summarize_spoken_text: 'Summarize spoken text',
  listening_multiple_choice_single: 'Multiple choice (single)',
  listening_multiple_choice_multiple: 'Multiple choice (multiple)',
  fill_blanks_listening: 'Fill in the blanks',
  highlight_correct_summary: 'Highlight correct summary',
  select_missing_word: 'Select missing word',
  highlight_incorrect_words: 'Highlight incorrect words',
  write_from_dictation: 'Write from dictation',
}
