import type { RealWorldProblem } from '../types'

/**
 * Twelve real-world problems that students can turn into research.
 * Each problem links to a curated topic pack (sources, gaps, questions) and to live news feeds.
 */
export const PROBLEMS: RealWorldProblem[] = [
  {
    id: 'ai-literacy-divide',
    title: 'The AI Literacy Divide in Public Schools',
    field: 'Education & Technology',
    packId: 'ai-education',
    region: 'Philippines',
    sdgs: ['SDG 4', 'SDG 10'],
    severity: 'High',
    icon: 'ai',
    gradient: 'from-indigo-500 via-blue-500 to-cyan-400',
    summary:
      'Students adopted ChatGPT and other generative AI faster than schools could teach critical, ethical use. Learners with fewer devices and weaker connectivity risk falling further behind while policy remains unclear.',
    whoIsAffected: 'Senior high school and college students, public school teachers, parents and school administrators.',
    evidence:
      'Systematic reviews show AI-in-education research is dominated by Computer Science and Global North contexts and rarely connects to pedagogy (Zawacki-Richter et al., 2019; Crompton & Burke, 2023). Kasneci et al. (2023) warn that large language models require new AI literacies, fact-checking and human oversight.',
    researchAngles: [
      'Measure AI literacy and generative AI use among senior high school students in a public school.',
      'Compare academic integrity beliefs of students with and without formal AI guidelines.',
      'Analyse how teachers judge and give feedback on AI-assisted writing.',
      'Evaluate a short AI-literacy module using a pretest-posttest design.',
    ],
    sampleQuestions: [
      'What is the level of AI literacy and generative AI use among senior high school students in a public school?',
      'Is there a significant relationship between AI literacy and the frequency of generative AI use among college students?',
      'How do public school teachers make sense of generative AI when checking student writing?',
    ],
    keywords: ['AI literacy', 'generative AI', 'ChatGPT', 'public schools', 'academic integrity', 'digital divide'],
    feedIds: ['mit-ai', 'sd-edu', 'edsurge', 'rappler'],
  },
  {
    id: 'teacher-digital-workload',
    title: 'Teacher Workload and Digital Tools',
    field: 'Education & Technology',
    packId: 'ai-education',
    region: 'Philippines',
    sdgs: ['SDG 4', 'SDG 8'],
    severity: 'High',
    icon: 'ai',
    gradient: 'from-indigo-500 via-blue-500 to-cyan-400',
    summary:
      'Teachers juggle administrative reporting, learning management systems, messaging groups and new AI expectations. Digital tools promise efficiency but can also multiply tasks and blur working hours.',
    whoIsAffected: 'K-12 teachers, master teachers, school heads and education supervisors.',
    evidence:
      'AIEd reviews call for educator-centred research on how tools affect teaching (Zawacki-Richter et al., 2019; Crompton & Burke, 2023). Kasneci et al. (2023) stress that institutions need clear strategies, AI competencies and human oversight before adopting AI tools.',
    researchAngles: [
      'Time-on-task study of teachers\' digital administrative work.',
      'Survey of teacher AI readiness, workload and technostress.',
      'Qualitative study of how teachers negotiate school group chats after hours.',
      'Policy analysis of DepEd orders on digital tools and AI use.',
    ],
    sampleQuestions: [
      'What is the level of technostress and digital workload among public high school teachers?',
      'Is there a significant relationship between digital tool use and perceived workload among teachers?',
      'How do teachers describe the boundary between work and personal time in school group chats?',
    ],
    keywords: ['teacher workload', 'technostress', 'digital tools', 'AI readiness', 'basic education'],
    feedIds: ['sd-edu', 'insidehe', 'edsurge', 'rappler'],
  },
  {
    id: 'health-misinformation',
    title: 'Health Misinformation Online',
    field: 'Health Communication',
    packId: 'telemedicine',
    region: 'Southeast Asia',
    sdgs: ['SDG 3', 'SDG 16'],
    severity: 'Critical',
    icon: 'tele',
    gradient: 'from-sky-500 via-cyan-500 to-teal-400',
    summary:
      'Viral health claims about vaccines, home remedies, supplements and unverified teleconsultations spread faster than corrections, especially on short-video and messaging platforms. Misinformation can delay care and deepen distrust of health workers.',
    whoIsAffected: 'Patients, rural households, parents, youth and frontline health workers.',
    evidence:
      'Reviews of telehealth document rapid growth alongside concerns about digital access and quality (Gajarawala & Pelkowski, 2021; Kolluri et al., 2022). Kasneci et al. (2023) note that convincing but inaccurate AI-generated text makes fact-checking and AI literacy essential.',
    researchAngles: [
      'Content analysis of the most-shared health claims in a local Facebook or TikTok community.',
      'Survey of eHealth literacy and belief in health misinformation among parents.',
      'Quasi-experiment testing a prebunking or fact-check infographic.',
      'Qualitative study of how barangay health workers correct misinformation.',
    ],
    sampleQuestions: [
      'What is the level of eHealth literacy among parents in a rural barangay?',
      'Is there a significant relationship between social media use and belief in health misinformation?',
      'What is the effect of a prebunking infographic on students\' ability to identify false health claims?',
    ],
    keywords: ['health misinformation', 'eHealth literacy', 'telehealth', 'social media', 'fact-checking'],
    feedIds: ['who', 'medicalxpress', 'statnews', 'rappler', 'inquirer'],
  },
  {
    id: 'crop-disease-food',
    title: 'Crop Disease Outbreaks and Food Security',
    field: 'Agriculture & Computing',
    packId: 'crop-disease',
    region: 'Philippines',
    sdgs: ['SDG 2', 'SDG 12'],
    severity: 'High',
    icon: 'crop',
    gradient: 'from-emerald-500 via-green-500 to-lime-400',
    summary:
      'Rice, corn and vegetable farmers lose harvests to bacterial blight, tungro, downy mildew, fall armyworm and other pests because detection often comes too late and extension workers are few.',
    whoIsAffected: 'Smallholder farmers, agricultural technicians, cooperatives and local food consumers.',
    evidence:
      'Deep learning models can detect plant diseases from leaf images with high accuracy (Mohanty et al., 2016; Sladojevic et al., 2016; Too et al., 2019), but Barbedo (2018) shows that dataset size and variety strongly affect whether models work in real fields.',
    researchAngles: [
      'Develop and validate a lightweight mobile classifier for three local rice diseases.',
      'Test farmers\' usability and trust in a phone-based disease diagnosis app.',
      'Compare CNN and transfer-learning models on a locally collected leaf-image dataset.',
      'Cost-benefit analysis of early detection for smallholder rice farms.',
    ],
    sampleQuestions: [
      'What is the level of awareness and use of mobile plant-disease apps among rice farmers?',
      'How accurately can a transfer-learning model classify local rice leaf diseases using a small dataset?',
      'Is there a significant difference in diagnostic accuracy between the proposed model and farmers\' visual diagnosis?',
    ],
    keywords: ['crop disease', 'deep learning', 'image classification', 'rice', 'corn', 'food security'],
    feedIds: ['sd-agri', 'sd-plants', 'physorg', 'rappler'],
  },
  {
    id: 'ewallet-fraud-inclusion',
    title: 'E-Wallets: Financial Inclusion vs. Fraud Risk',
    field: 'Business & Fintech',
    packId: 'ewallet-msme',
    region: 'Philippines',
    sdgs: ['SDG 8', 'SDG 9', 'SDG 10'],
    severity: 'High',
    icon: 'wallet',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-400',
    summary:
      'GCash, Maya and bank apps brought millions of Filipinos into digital finance, but texting scams, account takeovers and hidden fees hit low-income and low-literacy users hardest, while many micro-enterprises still rely on cash.',
    whoIsAffected: 'MSME owners, sari-sari store operators, first-time digital finance users and rural households.',
    evidence:
      'Technology acceptance research explains adoption through usefulness and ease of use (Davis, 1989; Venkatesh et al., 2003; Oliveira et al., 2016); Philippine studies apply extended TAM to e-wallet use (Belmonte et al., 2024). Ozili (2018) notes that digital finance brings inclusion benefits but also unresolved risks.',
    researchAngles: [
      'Survey of e-wallet adoption among sari-sari store owners using an extended TAM or UTAUT2 model.',
      'Descriptive study of fraud victimisation and digital consumer protection awareness.',
      'Qualitative user journey of first-time e-wallet users in a rural municipality.',
      'Usability evaluation of e-wallet interfaces for older adults.',
    ],
    sampleQuestions: [
      'What factors significantly influence the intention to use e-wallets among MSME owners?',
      'What is the level of awareness of e-wallet fraud modus operandi among college students?',
      'How do sari-sari store owners describe the benefits and risks of accepting digital payments?',
    ],
    keywords: ['e-wallet', 'financial inclusion', 'MSME', 'TAM', 'UTAUT', 'fraud', 'digital payments'],
    feedIds: ['rappler', 'inquirer', 'philstar', 'sd-tech', 'mit-ai'],
  },
  {
    id: 'plastic-waste-leakage',
    title: 'Plastic Waste Leakage and Sachet Culture',
    field: 'Environmental Science',
    packId: 'plastic-pollution',
    region: 'Philippines',
    sdgs: ['SDG 11', 'SDG 12', 'SDG 14'],
    severity: 'Critical',
    icon: 'plastic',
    gradient: 'from-teal-500 via-emerald-500 to-green-400',
    summary:
      'The Philippines is among the world\'s largest sources of ocean plastic, driven by low recycling rates, sachet-based consumption and uneven waste collection in coastal and urban communities.',
    whoIsAffected: 'Coastal barangays, informal waste pickers, sari-sari stores, households and local governments.',
    evidence:
      'Global estimates show millions of metric tons of mismanaged plastic waste entering the ocean each year, with the Philippines a major contributor (Jambeck et al., 2015). Only a small share of all plastic ever produced has been recycled (Geyer et al., 2017), and Philippine reviews report persistent solid-waste implementation gaps (Coracero et al., 2021; Camarillo & Bellotindos, 2021).',
    researchAngles: [
      'Household waste audit measuring the share of sachets and residual waste in a coastal barangay.',
      'KAP survey on single-use plastic use, segregation and willingness to pay.',
      'Policy analysis of local ordinances banning or regulating single-use plastics.',
      'Pilot test of a refill or reuse station in a public market.',
    ],
    sampleQuestions: [
      'What is the level of knowledge, attitude and practice on solid waste segregation among coastal households?',
      'Is there a significant relationship between household income and the volume of single-use plastic waste generated?',
      'How do local government units implement and enforce single-use plastic ordinances?',
    ],
    keywords: ['plastic pollution', 'solid waste', 'sachets', 'segregation', 'marine litter', 'waste management'],
    feedIds: ['mongabay', 'sd-earth', 'rappler', 'inquirer', 'unnews'],
  },
  {
    id: 'telemedicine-rural',
    title: 'Telemedicine Access in Geographically Isolated Communities',
    field: 'Health & Digital Health',
    packId: 'telemedicine',
    region: 'Philippines',
    sdgs: ['SDG 3', 'SDG 10'],
    severity: 'Critical',
    icon: 'tele',
    gradient: 'from-sky-500 via-cyan-500 to-teal-400',
    summary:
      'Island and mountain barangays lack specialists, and unreliable signal, electricity and device access limit teleconsultation. Rural patients still pay high transport costs to reach hospitals.',
    whoIsAffected: 'Rural and island patients, older adults, barangay health workers, rural physicians and LGUs.',
    evidence:
      'Telehealth reviews show benefits for access and outcomes but persistent barriers in connectivity, digital literacy and reimbursement (Cortelyou-Ward et al., 2020; Gajarawala & Pelkowski, 2021; Kolluri et al., 2022). Philippine studies report uneven implementation in underserved areas (Dela Cruz & Tolentino, 2021) and the importance of trust for older adults (Gallardo et al., 2024).',
    researchAngles: [
      'Survey of telemedicine awareness, trust and intention to use among rural older adults.',
      'Qualitative study of barriers experienced by barangay health workers during teleconsultations.',
      'Comparative study of consultation completion between on-site and telemedicine referral.',
      'Cost analysis of transport and time saved by rural patients.',
    ],
    sampleQuestions: [
      'What is the level of telemedicine awareness and initial trust among older adults in a rural municipality?',
      'Is there a significant relationship between internet connectivity and telemedicine utilisation among rural residents?',
      'What barriers do rural patients and health workers experience in teleconsultation?',
    ],
    keywords: ['telemedicine', 'telehealth', 'rural health', 'digital divide', 'access to care', 'Philippines'],
    feedIds: ['who', 'sd-health', 'rappler', 'philstar', 'inquirer'],
  },
  {
    id: 'student-mental-health',
    title: 'Student Mental Health and the Help-Seeking Gap',
    field: 'Psychology & Education',
    packId: 'mental-health',
    region: 'Philippines',
    sdgs: ['SDG 3', 'SDG 4'],
    severity: 'Critical',
    icon: 'mental',
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-400',
    summary:
      'Depression, anxiety and stress are widespread among students, yet counselling services are overwhelmed and most students who need help never reach them. Stigma, self-inflicted academic stress and low mental health literacy keep the help-seeking gap wide.',
    whoIsAffected: 'Senior high school and college students, guidance counsellors, teachers and parents.',
    evidence:
      'A WHO survey of 13,984 first-year students in 8 countries found 35% screened positive for a lifetime disorder and 31% for a 12-month disorder (Auerbach et al., 2018). In the Philippines, academic stress mediates the link between pandemic anxiety and quality of life (Cleofas et al., 2023), and students cope through spirituality while facing sleep and confidence problems (Austria-Cruz, 2019).',
    researchAngles: [
      'Descriptive-correlational survey of academic stress and DASS-21 scores in a state university.',
      'Mediation study testing academic stress between workload and quality of life.',
      'Qualitative study of stigma and reasons for not using campus counselling.',
      'Quasi-experiment evaluating a peer-led mental health literacy programme.',
    ],
    sampleQuestions: [
      'What is the prevalence of depression, anxiety and stress symptoms among college students in a state university?',
      'Is academic stress a significant predictor of mental health among undergraduate students?',
      'How do students describe stigma and their reasons for not seeking campus counselling?',
    ],
    keywords: ['academic stress', 'mental health', 'help-seeking', 'stigma', 'college students', 'coping'],
    feedIds: ['who', 'sd-health', 'sd-edu', 'rappler'],
  },
  {
    id: 'flood-resilience',
    title: 'Flood Exposure and Household Preparedness',
    field: 'Disaster Risk Management',
    packId: 'flood-resilience',
    region: 'Philippines',
    sdgs: ['SDG 11', 'SDG 13', 'SDG 1'],
    severity: 'Critical',
    icon: 'flood',
    gradient: 'from-sky-500 via-blue-500 to-indigo-600',
    summary:
      'Typhoons and monsoon floods repeatedly displace Filipino families, damage farmland and trap low-income households in flood zones. Many households remain unprepared even when they perceive the risk.',
    whoIsAffected: 'Flood-prone urban and rural barangays, renters, informal settler families, farmers and LGUs.',
    evidence:
      'Satellite data show the global population exposed to floods rose 20% in two decades (Tellman et al., 2021). Nationally, only about one-third of Filipinos prepare for disasters (Bollettino et al., 2020), and residents stay in flood zones because daily economic needs outweigh flood concerns (Dulawan et al., 2024).',
    researchAngles: [
      'Household survey of flood risk perception and preparedness in a flood-prone barangay.',
      'Comparative study of preparedness between renters and homeowners, or with and without prior flood experience.',
      'Qualitative study of why households remain in flood zones using the social-drivers framework.',
      'Participatory evaluation of a barangay early-warning and risk-communication programme.',
    ],
    sampleQuestions: [
      'What is the level of flood disaster preparedness among households in a flood-prone barangay?',
      'Is flood risk perception significantly related to household disaster preparedness?',
      'What social and economic drivers influence households\' decision to remain in flood-prone communities?',
    ],
    keywords: ['flood risk', 'disaster preparedness', 'risk perception', 'climate adaptation', 'resilience'],
    feedIds: ['unnews', 'sd-earth', 'carbonbrief', 'rappler', 'inquirer', 'philstar'],
  },
  {
    id: 'social-media-distraction',
    title: 'Social Media, Multitasking and Learning',
    field: 'Education & Media Psychology',
    packId: 'social-media',
    region: 'Philippines',
    sdgs: ['SDG 4', 'SDG 3'],
    severity: 'High',
    icon: 'social',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
    summary:
      'Students study with short-form video and group chats one tap away. Evidence is mixed — total time online matters less than purpose and multitasking, which can erode attention control and study time.',
    whoIsAffected: 'Junior and senior high school students, college students, teachers and parents.',
    evidence:
      'Observed study sessions show students switch tasks in under six minutes, mostly to social media and texting (Rosen et al., 2013). Multitasking negatively predicts performance through attention control (Kokoç, 2021), yet a Philippine study found no significant correlation between social media use and grades (Dimacangun & Guillena, 2023), echoing replication studies abroad (Pasek et al., 2009).',
    researchAngles: [
      'Mediation study testing attention control between social media multitasking and grades.',
      'Comparative study of academic vs. non-academic social media use and academic performance.',
      'Qualitative study of students\' study routines with short-form video.',
      'Quasi-experiment on technology breaks and metacognitive study strategies.',
    ],
    sampleQuestions: [
      'Is social media multitasking significantly related to the academic performance of junior high school students?',
      'Does attention control mediate the relationship between social media multitasking and academic performance?',
      'How do students describe the role of short-form video in their study routines?',
    ],
    keywords: ['social media', 'multitasking', 'attention control', 'academic performance', 'study habits'],
    feedIds: ['sd-edu', 'conversation', 'edsurge', 'rappler'],
  },
  {
    id: 'rice-climate-resilience',
    title: 'Climate-Smart Rice Farming and Farmer Adaptation',
    field: 'Agriculture & Climate Science',
    packId: 'climate-smart-rice',
    region: 'Philippines',
    sdgs: ['SDG 2', 'SDG 13', 'SDG 1'],
    severity: 'Critical',
    icon: 'rice',
    gradient: 'from-lime-500 via-green-500 to-emerald-500',
    summary:
      'El Niño droughts and typhoons cut rice harvests across the Philippines. Many farmers, especially upland and rainfed growers, remain only moderately aware of climate risks and adapt sporadically because credit, extension and information are limited.',
    whoIsAffected: 'Rice farmers, upland and rainfed farming communities, farm workers, cooperatives and consumers.',
    evidence:
      'ENSO-driven soil-moisture changes explain about 10% of national rice production variance, and rainfed upland systems are most sensitive (Stuecker et al., 2018). Typhoon strikes caused losses of up to 12.5 million tons since 2001 (Blanc & Strobl, 2016). Philippine upland farmers show lower climate awareness and sporadic adaptation than lowland farmers (Baron, 2024).',
    researchAngles: [
      'Comparative study of climate awareness and adaptation between upland and lowland rice farmers.',
      'Correlational study of awareness, credit access and adoption of climate-smart practices.',
      'Mixed-methods study of adaptation determinants using a multinomial logit model.',
      'Evaluation of a farmer field school or seasonal climate advisory.',
    ],
    sampleQuestions: [
      'What is the level of climate change awareness and extent of adaptation strategies among upland and lowland rice farmers?',
      'Is climate change awareness significantly related to the adoption of climate-smart rice farming practices?',
      'Which socio-economic factors significantly predict farmers\' choice of adaptation strategies?',
    ],
    keywords: ['climate-smart agriculture', 'rice farming', 'adaptation', 'El Niño', 'typhoon', 'food security'],
    feedIds: ['sd-agri', 'carbonbrief', 'mongabay', 'unnews', 'rappler', 'inquirer'],
  },
  {
    id: 'cybercrime-awareness',
    title: 'The Cybercrime Awareness–Practice Gap Among Students',
    field: 'Information Technology & Criminology',
    packId: 'cybersecurity',
    region: 'Philippines',
    sdgs: ['SDG 9', 'SDG 4', 'SDG 16'],
    severity: 'High',
    icon: 'cyber',
    gradient: 'from-slate-700 via-cyan-600 to-teal-400',
    summary:
      'Students worry about phishing, identity theft and online fraud yet often reuse weak passwords, click suspicious links and ignore two-factor authentication. Awareness programmes are common, but skills-based training is rare.',
    whoIsAffected: 'High school and college students, teachers, parents, schools and MSMEs.',
    evidence:
      'In a Philippine mixed-methods study, students had moderate cybercrime knowledge and practices but high concern, and concern did not predict safer practices (Patalinghug, 2026). A simulated phishing study found students who claimed to understand phishing were actually more susceptible (Diaz et al., 2019), and a PRISMA review documents rising cybercrime types and limited public awareness (Cortes & Pecson, 2026).',
    researchAngles: [
      'Correlational study of cybercrime knowledge, concern and cybersecurity practices among senior high school students.',
      'Quasi-experiment testing a scenario-based phishing-detection module.',
      'Survey of password hygiene and two-factor authentication use among college students.',
      'Theory-based study applying Protection Motivation Theory to protective online behaviour.',
    ],
    sampleQuestions: [
      'What is the level of cybersecurity awareness and practices among senior high school students?',
      'Is cybersecurity knowledge significantly related to cybersecurity practices among junior high school students?',
      'What is the effect of a scenario-based awareness programme on students\' phishing detection scores?',
    ],
    keywords: ['cybersecurity awareness', 'cybercrime', 'phishing', 'password security', 'digital literacy', 'students'],
    feedIds: ['sd-tech', 'mit-ai', 'rappler', 'inquirer', 'philstar'],
  },
]

export const PROBLEM_MAP: Record<string, RealWorldProblem> = Object.fromEntries(PROBLEMS.map((p) => [p.id, p]))

export function getProblem(id: string): RealWorldProblem | undefined {
  return PROBLEM_MAP[id]
}

export function problemsForPack(packId: string): RealWorldProblem[] {
  return PROBLEMS.filter((p) => p.packId === packId)
}
