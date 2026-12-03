import { userDB, taskDB } from "./database.js";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

// Run from the server folder with:  npm run seed
// Creates two demo users with their own tasks. Deadlines are relative to TODAY,
// so the demo always shows a realistic mix of overdue, due-soon and later tasks.

// "YYYY-MM-DD" for today plus/minus a number of days
const daysFromToday = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

// Create a user, or reuse it if it already exists
const seedUser = async (username, password) => {
  let user = await userDB.findOne({ username });
  if (user) {
    console.log(`User already exists: ${username}`);
    return user;
  }

  user = await userDB.insert({
    _id: uuidv4(),
    username,
    password: await bcrypt.hash(password, 10),
  });
  console.log(`Created user: ${username}`);
  return user;
};

const task = (userId, fields) => ({
  _id: uuidv4(),
  userId,
  description: "",
  module: "General",
  startDate: null,
  priority: "medium",
  status: "not-started",
  tags: [],
  estimatedHours: 0,
  actualHours: 0,
  notes: "",
  createdAt: new Date(),
  updatedAt: new Date(),
  ...fields,
});

const tasksForTestUser = (userId) => [
  task(userId, {
    title: "Study React hooks",
    description: "Focus on useState and useEffect",
    module: "Front-End Web Development",
    startDate: daysFromToday(-3),
    deadline: daysFromToday(2),
    priority: "high",
    status: "underway",
    tags: ["react", "hooks"],
    estimatedHours: 5,
    actualHours: 2,
    notes: "Need more practice with useEffect",
  }),
  task(userId, {
    title: "Write coursework report",
    description: "Explain architecture and state management",
    module: "Front-End Web Development",
    deadline: daysFromToday(6),
    priority: "high",
    tags: ["report", "architecture"],
    estimatedHours: 8,
  }),
  task(userId, {
    title: "Revise REST APIs",
    description: "Endpoints and HTTP methods",
    module: "Software Engineering",
    deadline: daysFromToday(-4),
    priority: "low",
    status: "completed",
    tags: ["api", "revision"],
    estimatedHours: 3,
    actualHours: 3,
    notes: "Completed practice exercises",
  }),
  task(userId, {
    title: "Database normalisation worksheet",
    description: "Complete questions 1-6 on 3NF",
    module: "Database Systems",
    deadline: daysFromToday(-1),
    priority: "medium",
    status: "underway",
    tags: ["worksheet"],
    estimatedHours: 2,
    actualHours: 1,
  }),
  task(userId, {
    title: "Honours project literature review draft",
    description: "First full draft for supervisor feedback",
    module: "Honours Project",
    startDate: daysFromToday(1),
    deadline: daysFromToday(14),
    priority: "high",
    tags: ["writing", "research"],
    estimatedHours: 15,
  }),
  task(userId, {
    title: "Prepare group presentation slides",
    module: "Software Engineering",
    deadline: daysFromToday(9),
    priority: "medium",
    tags: ["group"],
    estimatedHours: 4,
  }),
  task(userId, {
    title: "Read security lecture notes",
    description: "OWASP Top 10 - broken access control, XSS",
    module: "Front-End Web Development",
    deadline: daysFromToday(20),
    priority: "low",
    tags: ["revision"],
    estimatedHours: 2,
  }),
];

// A second user, so you can show that users only ever see their own tasks
const tasksForSecondUser = (userId) => [
  task(userId, {
    title: "PRIVATE: second user's essay",
    module: "Psychology",
    deadline: daysFromToday(5),
    priority: "high",
    estimatedHours: 6,
  }),
  task(userId, {
    title: "PRIVATE: second user's lab report",
    module: "Biology",
    deadline: daysFromToday(10),
    estimatedHours: 3,
  }),
];

const runSeed = async () => {
  try {
    console.log("Starting seed process...");

    const testUser = await seedUser("testuser", "password123");
    const secondUser = await seedUser("seconduser", "password123");

    await taskDB.remove({}, { multi: true });
    console.log("Cleared old tasks");

    await taskDB.insert([
      ...tasksForTestUser(testUser._id),
      ...tasksForSecondUser(secondUser._id),
    ]);

    console.log("Seeding complete");
    console.log("----------------------------------");
    console.log("LOGIN DETAILS (password for both: password123)");
    console.log("  testuser    - main demo account");
    console.log("  seconduser  - used to show data is private to each user");
    console.log("----------------------------------");
    process.exit();
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
};

runSeed();
