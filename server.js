const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* ---------------- MEMORY SYSTEM ---------------- */

function addMemory(role, content) {
    db.run(
        "INSERT INTO memory(role, content) VALUES(?,?)",
        [role, content]
    );
}

function getMemory(callback) {
    db.all(
        "SELECT role, content FROM memory ORDER BY id DESC LIMIT 10",
        (err, rows) => {
            callback(rows.reverse());
        }
    );
}

/* ---------------- STATE TRACKING (FOR UML) ---------------- */

let state = "IDLE";

/* ---------------- CHAT API ---------------- */

app.post("/chat", async (req, res) => {

    const message = req.body.message;

    state = "PROCESSING_INPUT";

    addMemory("user", message);

    getMemory(async (history) => {

        state = "THINKING";

        const systemPrompt = `
You are an AI Career Coach chatbot.

Rules:
- Always give helpful, direct answers
- Focus on careers, internships, CV, jobs, interviews, skills
- If unrelated topic → politely say you only help with career topics
- Never ask repetitive clarification questions
- Be structured and practical
`;

        const messages = [
            { role: "system", content: systemPrompt },
            ...history,
            { role: "user", content: message }
        ];

        try {

            const response = await axios.post(
                "https://openrouter.ai/api/v1/chat/completions",
                {
                    model: "openai/gpt-4o-mini",
                    messages
                },
                {
                    headers: {
                        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                        "HTTP-Referer": "http://localhost:3000",
                        "X-Title": "AI Career Chatbot",
                        "Content-Type": "application/json"
                    }
                }
            );

            const reply = response.data.choices[0].message.content;

            addMemory("assistant", reply);

            state = "RESPONDING";

            res.json({
                reply,
                state
            });

            state = "IDLE";

        } catch (error) {

            console.log(error.response?.data || error.message);

            state = "IDLE";

            res.json({
                reply: "System error. Please try again."
            });
        }

    });
});

app.listen(3000, () => {
    console.log("AI Chatbot running on http://localhost:3000");
});