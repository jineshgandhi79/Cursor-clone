const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post('/generate', async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        const systemPrompt = `You are a frontend generator. Generate a complete working web app using ONLY:
- index.html
- styles.css
- script.js

Rules:
- No frameworks (no React, no Vue)
- Only vanilla HTML, CSS, JS
- Use <link> and <script> correctly
- Keep everything simple and functional
- Must run by just opening index.html
- No placeholders, everything fully implemented
- No extra files
- No explanations

Return ONLY JSON:
{
  "html": "...",
  "css": "...",
  "js": "..."
}`;

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const generatedContent = response.choices[0].message.content;
        const parsedContent = JSON.parse(generatedContent);

        res.json({
            html: parsedContent.html || "",
            css: parsedContent.css || "",
            js: parsedContent.js || ""
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate application.' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
