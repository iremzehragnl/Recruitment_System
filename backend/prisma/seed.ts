import bcrypt from "bcryptjs";
import { PrismaClient, QuestionType, ApplicationStatus, SubmissionStatus } from "@prisma/client";

const prisma = new PrismaClient();

interface MockCandidate {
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

const mockCandidates: MockCandidate[] = [
  {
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

const assessmentQuestions: {
  type: QuestionType;
  text: string;
  points: number;
  options: string[];
  correctAnswer: string;
}[] = [
  {
    type: "MULTIPLE_CHOICE",
    text: "Which hook is used to manage state in a functional React component?",
    points: 10,
    options: ["useEffect", "useState", "useRef", "useMemo"],
    correctAnswer: "useState",
  },
  {
    type: "TRUE_FALSE",
    text: "TypeScript is a superset of JavaScript.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
  {
    type: "MULTIPLE_CHOICE",
    text: "What does CSS stand for?",
    points: 10,
    options: [
      "Computer Style Sheets",
      "Cascading Style Sheets",
      "Creative Style Sheets",
      "Colorful Style Sheets",
    ],
    correctAnswer: "Cascading Style Sheets",
  },
  {
    type: "MULTIPLE_CHOICE",
    text: "Which method is used to render a React component to the DOM?",
    points: 10,
    options: ["ReactDOM.render()", "React.mount()", "React.display()", "ReactDOM.create()"],
    correctAnswer: "ReactDOM.render()",
  },
  {
    type: "SHORT_ANSWER",
    text: "What is the virtual DOM in React?",
    points: 10,
    options: [],
    correctAnswer: "A lightweight copy of the real DOM",
  },
  {
    type: "MULTIPLE_CHOICE",
    text: "Which of the following is NOT a valid React lifecycle method?",
    points: 10,
    options: ["componentDidMount", "componentWillRender", "componentDidUpdate", "componentWillUnmount"],
    correctAnswer: "componentWillRender",
  },
  {
    type: "TRUE_FALSE",
    text: "In React, props are read-only and cannot be modified by the child component.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
  {
    type: "MULTIPLE_CHOICE",
    text: "What is the correct way to pass a prop called 'name' to a component?",
    points: 10,
    options: [
      "<Component name='John'>",
      "<Component {name: 'John'}>",
      "<Component name => 'John'>",
      "<Component 'name'='John'>",
    ],
    correctAnswer: "<Component name='John'>",
  },
  {
    type: "MULTIPLE_CHOICE",
    text: "Which operator is used for conditional rendering in JSX?",
    points: 10,
    options: ["if/else", "ternary (?:)", "switch", "for loop"],
    correctAnswer: "ternary (?:)",
  },
  {
    type: "TRUE_FALSE",
    text: "useEffect runs after every render by default.",
    points: 10,
    options: ["True", "False"],
    correctAnswer: "True",
  },
];

const uiStatusToApplication = (s: MockCandidate["status"]): ApplicationStatus =>
  s === "passed" ? "PASSED" : s === "failed" ? "FAILED" : "PENDING";

const main = async () => {
  console.log("Seeding database...");

  await prisma.answer.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.application.deleteMany();
  await prisma.question.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.job.deleteMany();
  await prisma.candidateProfile.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const company = await prisma.company.create({
    data: { name: "TechNova Solutions", logo: "TN" },
  });

  const businessPasswordHash = await bcrypt.hash("business123", 10);
  const businessUser = await prisma.user.create({
    data: {
      email: "recruiter@technova.com",
      passwordHash: businessPasswordHash,
      role: "BUSINESS",
      name: "Tessa Nova",
      avatar: "TN",
      companyId: company.id,
    },
  });

  const job = await prisma.job.create({
    data: {
      companyId: company.id,
      title: "Frontend Developer",
      description:
        "We are looking for a skilled Frontend Developer to join our team and help build modern, responsive web applications.",
      skills: ["React", "TypeScript", "CSS", "JavaScript"],
      deadline: new Date("2026-03-15"),
      status: "OPEN",
    },
  });

  const assessment = await prisma.assessment.create({
    data: {
      jobId: job.id,
      timeLimitMin: 30,
      passingScore: 70,
      randomize: false,
      shareSlug: "frontend-dev-123",
      questions: {
        create: assessmentQuestions.map((q, i) => ({
          type: q.type,
          text: q.text,
          points: q.points,
          options: q.options,
          correctAnswer: q.correctAnswer,
          order: i,
        })),
      },
    },
    include: { questions: { orderBy: { order: "asc" } } },
  });

  const candidatePasswordHash = await bcrypt.hash("candidate123", 10);

  for (const mock of mockCandidates) {
    const user = await prisma.user.create({
      data: {
        email: mock.email,
        passwordHash: candidatePasswordHash,
        role: "CANDIDATE",
        name: mock.name,
        avatar: mock.avatar,
        candidate: {
          create: { experience: mock.experience, skills: mock.skills },
        },
      },
    });

    const application = await prisma.application.create({
      data: {
        jobId: job.id,
        candidateId: user.id,
        status: uiStatusToApplication(mock.status),
        aiMatch: mock.aiMatch,
        appliedAt: new Date(mock.appliedDate),
      },
    });

    if (mock.status !== "pending") {
      const submission = await prisma.submission.create({
        data: {
          applicationId: application.id,
          status: SubmissionStatus.GRADED,
          startedAt: new Date(mock.appliedDate),
          submittedAt: new Date(mock.appliedDate),
          score: mock.score,
          sectionScores: mock.sectionScores as unknown as object,
        },
      });

      const autoGraded = assessment.questions.filter(
        (q) => q.type === "MULTIPLE_CHOICE" || q.type === "TRUE_FALSE"
      );
      const correctCount = Math.round((mock.score / 100) * autoGraded.length);
      for (let i = 0; i < autoGraded.length; i++) {
        const q = autoGraded[i];
        const isCorrect = i < correctCount;
        await prisma.answer.create({
          data: {
            submissionId: submission.id,
            questionId: q.id,
            value: isCorrect ? (q.correctAnswer ?? "") : "",
            isCorrect,
            awarded: isCorrect ? q.points : 0,
          },
        });
      }
    }
  }

  console.log(`Seed complete. Business login: recruiter@technova.com / business123`);
  console.log(`Candidate login example: sarah.johnson@email.com / candidate123`);
  console.log(`Business user id: ${businessUser.id}`);
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
