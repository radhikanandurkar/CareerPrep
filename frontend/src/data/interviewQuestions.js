// Local sample question bank for the Mock Interview module.
// No backend / AI evaluation yet — this is static practice content only.

export const INTERVIEW_TYPES = [
  {
    id: "HR",
    label: "HR",
    icon: "bi-people-fill",
    accent: "sage",
    description: "General fit, background and culture-alignment questions asked by HR/recruiters.",
  },
  {
    id: "Technical",
    label: "Technical",
    icon: "bi-cpu-fill",
    accent: "info",
    description: "Core CS fundamentals, problem-solving approach and technical depth questions.",
  },
  {
    id: "Behavioral",
    label: "Behavioral",
    icon: "bi-chat-square-quote-fill",
    accent: "amber",
    description: "Situational \"tell me about a time when...\" questions using the STAR method.",
  },
];

export const INTERVIEW_DIFFICULTIES = ["Easy", "Medium", "Hard"];

// Roughly how long a candidate should spend per question, used only as
// display copy on the info card (no timer is enforced yet).
export const DIFFICULTY_META = {
  Easy: { minutesPerQuestion: 2, chip: "chip-easy" },
  Medium: { minutesPerQuestion: 3, chip: "chip-medium" },
  Hard: { minutesPerQuestion: 4, chip: "chip-hard" },
};

export const interviewQuestions = {
  HR: {
    Easy: [
      "Tell me about yourself.",
      "Why do you want to work for our company?",
      "What are your greatest strengths?",
      "Where do you see yourself in five years?",
      "Why should we hire you?",
    ],
    Medium: [
      "What are your salary expectations for this role?",
      "How do you handle constructive criticism from a manager?",
      "Describe a time you disagreed with a company policy. How did you handle it?",
      "What motivates you to do your best work?",
      "How would your previous colleagues describe you?",
    ],
    Hard: [
      "Tell me about a time you failed and what you learned from it.",
      "Why did you leave (or want to leave) your last role, in detail?",
      "How do you handle a situation where you strongly disagree with your manager's decision?",
      "Describe a time your integrity was tested at work or college.",
      "What would you do in your first 90 days if we hired you?",
    ],
  },
  Technical: {
    Easy: [
      "What is the difference between an array and a linked list?",
      "Explain the difference between == and === in JavaScript.",
      "What is the time complexity of binary search?",
      "What is a primary key in a database?",
      "What is the difference between HTTP and HTTPS?",
    ],
    Medium: [
      "Explain how a hash map works internally and how collisions are handled.",
      "What is the difference between SQL and NoSQL databases, and when would you use each?",
      "Explain the concept of closures in JavaScript with an example.",
      "What is REST, and what makes an API RESTful?",
      "Explain the difference between process and thread.",
    ],
    Hard: [
      "How would you design a URL shortening service like bit.ly?",
      "Explain how garbage collection works in a language of your choice.",
      "Walk through how you'd optimize a slow SQL query on a large table.",
      "Explain CAP theorem and its implications for distributed systems.",
      "How would you design a rate limiter for an API?",
    ],
  },
  Behavioral: {
    Easy: [
      "Describe a time you worked successfully as part of a team.",
      "Tell me about a goal you set and how you achieved it.",
      "Describe a situation where you had to learn something new quickly.",
      "Tell me about a time you managed multiple deadlines at once.",
      "Describe a time you helped a teammate who was struggling.",
    ],
    Medium: [
      "Tell me about a time you had a conflict with a team member and how you resolved it.",
      "Describe a situation where you had to persuade someone to see things your way.",
      "Tell me about a time you took initiative without being asked.",
      "Describe a time you had to adapt quickly to an unexpected change.",
      "Tell me about a project that didn't go as planned. What did you do?",
    ],
    Hard: [
      "Tell me about a time you had to make a difficult decision with incomplete information.",
      "Describe a situation where you had to lead a team through a crisis or tight deadline.",
      "Tell me about a time you received harsh feedback and how you responded.",
      "Describe a time you had to say no to a request from a senior stakeholder.",
      "Tell me about the biggest risk you've taken professionally or academically.",
    ],
  },
};

export const getInterviewQuestions = (type, difficulty) => interviewQuestions[type]?.[difficulty] || [];
