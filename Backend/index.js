const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const session = require("express-session");
const cookieParser = require("cookie-parser");

dotenv.config();
const app = express();
app.use(cors({
  origin: "http://localhost:3000", //  allow frontend URL
  credentials: true                // allow cookies and sessions
}));
app.use(bodyParser.json());

// MongoDB Setup
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
mongoose.connection.once("open", () => {
  console.log("Connected to MongoDB");
});
// const session = require("express-session");
// app.use(session({
//   secret: "your_secret_key",
//   resave: false,
//   saveUninitialized: false,
//   cookie: {
//     httpOnly: true,
//     secure: false, // set true only in HTTPS
//     sameSite: "lax"
//   }
// }));


// Gemini AI Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("Gemini Key Loaded:", process.env.GEMINI_API_KEY ? "Yes ✅" : "No ❌");
console.log("Gemini Key Loaded:", process.env.GEMINI_API_KEY?.slice(0, 5) || "❌ Missing");



// Models
const User = require("./User");
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'some-very-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // change to true in production with HTTPS
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Route: Chat with Gemini
app.post("/api/chat", async (req, res) => {
  const { prompt, image } = req.body;

  try {
    const input = image ? [{ text: prompt }, { inlineData: { data: image, mimeType: "image/png" } }] : prompt;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response.text();

    res.json({ reply: response });
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: "Something went wrong with Gemini API." });
  }
});


// Route: Register new user
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashedPassword });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Route: Login user
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    //  Save to session!
    req.session.user = { id: user._id, email: user.email };

    res.status(200).json({ message: "Login successful", user: req.session.user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/user", (req, res) => {
  if (req.session.user) {
    res.json(req.session.user);
  } else {
    res.status(401).json({ message: "Not logged in" });
  }
});



// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

