const express = require('express');
const router = express.Router();

router.post('/generate', async (req, res) => {
  const { goal, currentSkills, timeframe } = req.body;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const prompt = `Generate a structured learning roadmap for a B.Tech CSE (UX/UI) 4th year student.

Goal: ${goal || 'Get placed in a top product company'}
Current Skills: ${currentSkills || 'Basic HTML, CSS, Figma'}
Timeframe: ${timeframe || '6 months'}

Return ONLY a valid JSON object (no markdown, no backticks) with this exact structure:
{
  "title": "roadmap title",
  "duration": "X months",
  "phases": [
    {
      "phase": 1,
      "name": "phase name",
      "duration": "X weeks",
      "focus": "main focus area",
      "skills": ["skill1", "skill2", "skill3"],
      "projects": ["project1", "project2"],
      "resources": ["resource1", "resource2"],
      "milestone": "what you achieve by end"
    }
  ],
  "topCompanies": ["company1", "company2", "company3"],
  "salaryRange": "X - Y LPA"
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    let text = data.content?.map(b => b.text || '').join('') || '';
    text = text.replace(/```json|```/g, '').trim();
    
    const roadmap = JSON.parse(text);
    res.json({ roadmap });

  } catch (error) {
    console.error('Roadmap error:', error);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

module.exports = router;
