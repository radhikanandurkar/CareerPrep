// Seed data for the Mock Interview module question bank.
// A small local sample set — 15 questions spread across the three
// categories and three difficulty levels.

const questions = [
  // ================================ HR ================================
  {
    category: "HR",
    difficulty: "Easy",
    question: "Tell me about yourself.",
    expectedPoints: [
      "Brief academic/professional background",
      "Key skills relevant to the role",
      "Why they're excited about this opportunity",
    ],
  },
  {
    category: "HR",
    difficulty: "Easy",
    question: "Why do you want to work for our company?",
    expectedPoints: [
      "Evidence of research into the company",
      "Alignment between candidate's goals and company's mission",
      "Genuine, specific reasons rather than generic praise",
    ],
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "What are your salary expectations for this role?",
    expectedPoints: [
      "Realistic figure based on market research",
      "Flexibility / willingness to negotiate",
      "Confidence without being confrontational",
    ],
  },
  {
    category: "HR",
    difficulty: "Medium",
    question: "How do you handle constructive criticism from a manager?",
    expectedPoints: [
      "Openness to feedback rather than defensiveness",
      "A concrete example of acting on past feedback",
      "Focus on growth and improvement",
    ],
  },
  {
    category: "HR",
    difficulty: "Hard",
    question: "Tell me about a time you failed and what you learned from it.",
    expectedPoints: [
      "Honest, specific example (not a disguised strength)",
      "Clear explanation of what went wrong",
      "Concrete lesson learned and how it changed future behavior",
    ],
  },

  // ============================= Technical =============================
  {
    category: "Technical",
    difficulty: "Easy",
    question: "What is the difference between an array and a linked list?",
    expectedPoints: [
      "Contiguous memory vs. node-based memory",
      "O(1) access for arrays vs. O(n) access for linked lists",
      "Insertion/deletion trade-offs between the two",
    ],
  },
  {
    category: "Technical",
    difficulty: "Easy",
    question: "What is the time complexity of binary search, and what precondition does it require?",
    expectedPoints: [
      "O(log n) time complexity",
      "Requires a sorted array",
      "Explanation of the halving search space",
    ],
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "Explain how a hash map works internally and how collisions are handled.",
    expectedPoints: [
      "Hashing keys to bucket indices",
      "Collision resolution: chaining vs. open addressing",
      "Average O(1) lookup with worst-case O(n)",
    ],
  },
  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is REST, and what makes an API RESTful?",
    expectedPoints: [
      "Stateless client-server communication",
      "Resource-based URLs and standard HTTP verbs",
      "Mentions of idempotency / cacheability where relevant",
    ],
  },
  {
    category: "Technical",
    difficulty: "Hard",
    question: "How would you design a URL shortening service like bit.ly?",
    expectedPoints: [
      "Approach for generating unique short codes",
      "Database schema and indexing considerations",
      "Handling scale: caching, read/write ratio, redirects",
    ],
  },

  // ============================= Behavioral =============================
  {
    category: "Behavioral",
    difficulty: "Easy",
    question: "Describe a time you worked successfully as part of a team.",
    expectedPoints: [
      "Clear context/situation setup",
      "Candidate's specific role and contribution",
      "Positive outcome for the team",
    ],
  },
  {
    category: "Behavioral",
    difficulty: "Easy",
    question: "Tell me about a goal you set and how you achieved it.",
    expectedPoints: [
      "Specific, measurable goal",
      "Concrete steps taken to reach it",
      "Reflection on the result",
    ],
  },
  {
    category: "Behavioral",
    difficulty: "Medium",
    question: "Tell me about a time you had a conflict with a team member and how you resolved it.",
    expectedPoints: [
      "Objective description of the disagreement",
      "Communication/de-escalation approach used",
      "Outcome and relationship afterward",
    ],
  },
  {
    category: "Behavioral",
    difficulty: "Medium",
    question: "Describe a situation where you had to adapt quickly to an unexpected change.",
    expectedPoints: [
      "Nature of the unexpected change",
      "Specific actions taken to adapt",
      "Result and any lessons about flexibility",
    ],
  },
  {
    category: "Behavioral",
    difficulty: "Hard",
    question: "Tell me about a time you had to make a difficult decision with incomplete information.",
    expectedPoints: [
      "Context showing genuine ambiguity/pressure",
      "Reasoning process used to decide despite gaps",
      "Outcome and what they'd do differently, if anything",
    ],
  },
];

export default questions;
