export const company = {
  name: "TechNova Solutions",
  logo: "TN",
};

export interface Candidate {
  id: string;
  name: string;
  email: string;
  score: number;
  status: "passed" | "failed" | "pending";
  skills: string[];
  experience: number;
  appliedDate: string;
  avatar: string;
  aiMatch: "Strong Fit" | "Moderate Fit" | "Low Fit";
  sectionScores: { name: string; score: number; total: number }[];
}

export const candidates: Candidate[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    score: 82,
    status: "passed",
    skills: ["React", "TypeScript", "CSS"],
    experience: 4,
    appliedDate: "2026-02-24",
    avatar: "SJ",
    aiMatch: "Strong Fit",
    sectionScores: [
      { name: "HTML/CSS", score: 18, total: 20 },
      { name: "JavaScript", score: 22, total: 30 },
      { name: "React", score: 28, total: 30 },
      { name: "Problem Solving", score: 14, total: 20 },
    ],
  },
  {
    id: "2",
    name: "Mark Chen",
    email: "mark.chen@email.com",
    score: 65,
    status: "failed",
    skills: ["JavaScript", "HTML", "Vue"],
    experience: 2,
    appliedDate: "2026-02-23",
    avatar: "MC",
    aiMatch: "Moderate Fit",
    sectionScores: [
      { name: "HTML/CSS", score: 16, total: 20 },
      { name: "JavaScript", score: 18, total: 30 },
      { name: "React", score: 19, total: 30 },
      { name: "Problem Solving", score: 12, total: 20 },
    ],
  },
  {
    id: "3",
    name: "Amina Khalid",
    email: "amina.khalid@email.com",
    score: 91,
    status: "passed",
    skills: ["React", "TypeScript", "Node.js", "GraphQL"],
    experience: 6,
    appliedDate: "2026-02-25",
    avatar: "AK",
    aiMatch: "Strong Fit",
    sectionScores: [
      { name: "HTML/CSS", score: 19, total: 20 },
      { name: "JavaScript", score: 27, total: 30 },
      { name: "React", score: 29, total: 30 },
      { name: "Problem Solving", score: 16, total: 20 },
    ],
  },
  {
    id: "4",
    name: "James Rivera",
    email: "james.rivera@email.com",
    score: 73,
    status: "passed",
    skills: ["React", "CSS", "Testing"],
    experience: 3,
    appliedDate: "2026-02-22",
    avatar: "JR",
    aiMatch: "Moderate Fit",
    sectionScores: [
      { name: "HTML/CSS", score: 17, total: 20 },
      { name: "JavaScript", score: 20, total: 30 },
      { name: "React", score: 22, total: 30 },
      { name: "Problem Solving", score: 14, total: 20 },
    ],
  },
  {
    id: "5",
    name: "Priya Patel",
    email: "priya.patel@email.com",
    score: 0,
    status: "pending",
    skills: ["React", "TypeScript", "AWS"],
    experience: 5,
    appliedDate: "2026-02-26",
    avatar: "PP",
    aiMatch: "Strong Fit",
    sectionScores: [],
  },
];

export interface Question {
  id: string;
  type: "multiple-choice" | "true-false" | "short-answer";
  text: string;
  points: number;
  options?: string[];
  correctAnswer: string;
}

export const assessmentQuestions: Question[] = [
  {
    id: "q1",
    type: "multiple-choice",
    text: "Which hook is used to manage state in a functional React component?",
    points: 10,
    options: ["useEffect", "useState", "useRef", "useMemo"],
    correctAnswer: "useState",
  },
  {
    id: "q2",
    type: "true-false",
    text: "TypeScript is a superset of JavaScript.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
  {
    id: "q3",
    type: "multiple-choice",
    text: "What does CSS stand for?",
    points: 10,
    options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Colorful Style Sheets"],
    correctAnswer: "Cascading Style Sheets",
  },
  {
    id: "q4",
    type: "multiple-choice",
    text: "Which method is used to render a React component to the DOM?",
    points: 10,
    options: ["ReactDOM.render()", "React.mount()", "React.display()", "ReactDOM.create()"],
    correctAnswer: "ReactDOM.render()",
  },
  {
    id: "q5",
    type: "short-answer",
    text: "What is the virtual DOM in React?",
    points: 10,
    correctAnswer: "A lightweight copy of the real DOM",
  },
  {
    id: "q6",
    type: "multiple-choice",
    text: "Which of the following is NOT a valid React lifecycle method?",
    points: 10,
    options: ["componentDidMount", "componentWillRender", "componentDidUpdate", "componentWillUnmount"],
    correctAnswer: "componentWillRender",
  },
  {
    id: "q7",
    type: "true-false",
    text: "In React, props are read-only and cannot be modified by the child component.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
  {
    id: "q8",
    type: "multiple-choice",
    text: "What is the correct way to pass a prop called 'name' to a component?",
    points: 10,
    options: ["<Component name='John'>", "<Component {name: 'John'}>", "<Component name => 'John'>", "<Component 'name'='John'>"],
    correctAnswer: "<Component name='John'>",
  },
  {
    id: "q9",
    type: "multiple-choice",
    text: "Which operator is used for conditional rendering in JSX?",
    points: 10,
    options: ["if/else", "ternary (?:)", "switch", "for loop"],
    correctAnswer: "ternary (?:)",
  },
  {
    id: "q10",
    type: "true-false",
    text: "useEffect runs after every render by default.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
];

export const job = {
  title: "Frontend Developer",
  company: "TechNova Solutions",
  description: "We are looking for a skilled Frontend Developer to join our team and help build modern, responsive web applications.",
  skills: ["React", "TypeScript", "CSS", "JavaScript"],
  deadline: "2026-03-15",
  passingScore: 70,
  totalQuestions: 10,
  timeLimit: 30,
};

export const analyticsData = {
  scoreDistribution: [
    { range: "0-20", count: 0 },
    { range: "21-40", count: 1 },
    { range: "41-60", count: 2 },
    { range: "61-80", count: 5 },
    { range: "81-100", count: 4 },
  ],
  passFail: { passed: 8, failed: 4 },
  questionAverages: [
    { question: "Q1", average: 8.2 },
    { question: "Q2", average: 7.5 },
    { question: "Q3", average: 9.1 },
    { question: "Q4", average: 6.8 },
    { question: "Q5", average: 5.4 },
    { question: "Q6", average: 7.2 },
    { question: "Q7", average: 8.8 },
    { question: "Q8", average: 6.1 },
    { question: "Q9", average: 7.9 },
    { question: "Q10", average: 8.5 },
  ],
};
