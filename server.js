const express = require("express");
const path = require("path");
const { Ollama } = require("ollama");

const app = express();

const ollama = new Ollama({
    host: "http://127.0.0.1:11434",
});

// Stores the current conversation
let chatHistory = [];

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Chat endpoint
app.post("/chat", async (req, res) => {

    try {

        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({
                response: "No prompt provided."
            });
        }

        // Add system prompt only once
if (chatHistory.length === 0) {
    chatHistory.push({
        role: "system",
        content: "You are My AI created by Mostafa Mohamed Abdelshafy. Always reply in the same language as the user's latest message. If the user writes in English, reply in English. If the user writes in Arabic, reply in Arabic. Never reply in Thai or any unrelated language. Be helpful, friendly, and professional."
    });
}

// Add user's message
chatHistory.push({
    role: "user",
    content: prompt
});

        // Send entire conversation to Ollama
        const response = await ollama.chat({
            model: "llama3.2:latest",
            messages: chatHistory
        });

        const aiReply = response.message.content;

        // Save AI reply
        chatHistory.push({
            role: "assistant",
            content: aiReply
        });

        res.json({
            response: aiReply
        });

    } catch (error) {

        console.error("CHAT ERROR:");
        console.error(error);

        res.status(500).json({
            response: "Something went wrong."
        });

    }

});

// Start a new chat
app.post("/new-chat", (req, res) => {

    chatHistory = [];

    res.json({
        success: true
    });

});

// Health check
app.get("/health", (req, res) => {

    res.json({
        status: "online"
    });

});

// Listen on all network interfaces
app.listen(3000, "0.0.0.0", () => {

    console.log("======================================");
    console.log(" My AI v1.0 Beta");
    console.log(" Author: Mostafa Mohamed Abdelshafy");
    console.log("======================================");
    console.log(" Local:");
    console.log(" http://localhost:3000");
    console.log("");
    console.log(" Network:");
    console.log(" http://192.168.0.176:3000");
    console.log("======================================");

});