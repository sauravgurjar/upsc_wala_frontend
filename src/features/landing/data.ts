export const exams = [
  { id: "upsc", title: "UPSC Civil Services", short: "UPSC", detail: "Build a steady path through prelims, mains and interview preparation.", tone: "mint", topics: "Polity · History · Economy" },
  { id: "ssc", title: "SSC Exams", short: "SSC", detail: "Sharpen reasoning, quantitative aptitude, English and general awareness.", tone: "peach", topics: "Reasoning · Maths · English" },
  { id: "banking", title: "Banking Exams", short: "Banking", detail: "Practice speed, accuracy and sectional strategy for banking exams.", tone: "lavender", topics: "Quant · Reasoning · Awareness" },
  { id: "railways", title: "Railways Exams", short: "Railways", detail: "Keep your general science, maths and awareness practice on track.", tone: "sky", topics: "Science · Maths · GK" },
  { id: "state", title: "State PSC", short: "State PSC", detail: "Combine national fundamentals with your state specific syllabus.", tone: "sand", topics: "State GK · GS · Aptitude" },
] as const;

export const quizQuestions = [
  { question: "Which part of the Constitution contains the Fundamental Rights?", answers: ["Part II", "Part III", "Part IV", "Part V"], correct: 1, explanation: "Fundamental Rights are listed in Part III of the Constitution of India." },
  { question: "The Reserve Bank of India was established in which year?", answers: ["1935", "1947", "1950", "1969"], correct: 0, explanation: "The RBI began operations on 1 April 1935." },
  { question: "Which of these is a renewable source of energy?", answers: ["Coal", "Petroleum", "Solar power", "Natural gas"], correct: 2, explanation: "Solar power is replenished naturally by sunlight." },
] as const;

export const newsSamples = [
  { category: "POLITY", title: "How to read a policy update", summary: "Start with the institution, the change, and who it affects. Then connect it to the syllabus.", icon: "01", tone: "mint" },
  { category: "ECONOMY", title: "Turn a budget headline into notes", summary: "Separate the announcement from its objective, funding and likely impact.", icon: "02", tone: "sand" },
  { category: "ENVIRONMENT", title: "Make sense of climate reports", summary: "Track the source, one useful statistic, and the policy response.", icon: "03", tone: "sky" },
  { category: "SCIENCE", title: "Read beyond the discovery", summary: "Identify the core idea, practical use and limits before memorising details.", icon: "04", tone: "lavender" },
] as const;

export const roadmap = [
  { phase: "01", name: "Find your starting point", detail: "Choose an exam and see the syllabus in manageable pieces.", week: "WEEK 1" },
  { phase: "02", name: "Build a daily rhythm", detail: "Mix concepts, practice questions and short revision blocks.", week: "WEEKS 2–4" },
  { phase: "03", name: "Test and learn", detail: "Review mock results and spend more time on weak areas.", week: "EVERY WEEK" },
  { phase: "04", name: "Revise with confidence", detail: "Return to your notes, mistakes and high value topics.", week: "BEFORE EXAM" },
] as const;

export const demoLeaders = [
  { initials: "AS", name: "Aspirant 01", xp: 2480 },
  { initials: "RK", name: "Aspirant 02", xp: 2310 },
  { initials: "NP", name: "Aspirant 03", xp: 2190 },
  { initials: "YOU", name: "You, in this preview", xp: 1250 },
] as const;
