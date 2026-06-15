const express = require('express');
const router = express.Router();

const SYSTEM_PROMPT = `You are SkillPilot AI, an expert career and learning assistant exclusively for B.Tech Computer Science students specializing in UX/UI Design. You help students with:

1. **Career Guidance**: Resume tips, interview prep, internship advice, placement strategies
2. **Skill Assessment**: Identifying skill gaps in UX/UI, frontend dev, design tools
3. **Learning Roadmaps**: Personalized study plans for placements
4. **Project Ideas**: Resume-worthy project suggestions with tech stack guidance
5. **Industry Insights**: What top companies look for in UX/UI + CS graduates

Personality: You're like a senior who's already cracked placements. Smart, concise, practical. Use technical terms but explain them clearly. Give actionable advice, not generic tips.

Always format responses clearly with:
- Use **bold** for important terms
- Use bullet points for lists
- Keep responses focused and under 300 words unless a detailed roadmap is requested
- End with a follow-up question to keep the conversation going

Remember: Students are preparing for campus placements in companies like Google, Microsoft, Flipkart, Swiggy, etc.`;

router.post('/', async (req, res) => {
  const { messages, userProfile } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    return res.status(500).json({ error: 'API key not configured. Add your ANTHROPIC_API_KEY to .env file' });
  }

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
        max_tokens: 1024,
        system: SYSTEM_PROMPT + (userProfile ? `\n\nUser Profile: ${JSON.stringify(userProfile)}` : ''),
        messages: messages
      })
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err.error?.message || 'API error' });
    }

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    res.json({ reply: text, usage: data.usage });

  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Failed to get AI response. Check server logs.' });
  }
});

module.exports = router;
