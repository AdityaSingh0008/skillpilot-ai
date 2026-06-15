const express = require('express');
const router = express.Router();

router.post('/analyze', async (req, res) => {
  const { resumeText, targetRole } = req.body;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const prompt = `Analyze this resume for a B.Tech CSE (UX/UI) student targeting: ${targetRole || 'UX Designer / Frontend Developer'}

Resume Content:
${resumeText}

Return ONLY valid JSON (no markdown backticks) with this structure:
{
  "score": 72,
  "grade": "B+",
  "summary": "2-3 sentence honest assessment",
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": [
    {"issue": "problem", "fix": "specific actionable fix", "priority": "high/medium/low"}
  ],
  "missingKeywords": ["keyword1", "keyword2"],
  "atsScore": 65,
  "recommendation": "one clear next step"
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
        max_tokens: 1200,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    let text = data.content?.map(b => b.text || '').join('') || '';
    text = text.replace(/```json|```/g, '').trim();
    
    const analysis = JSON.parse(text);
    res.json({ analysis });

  } catch (error) {
    console.error('Resume error:', error);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
});

module.exports = router;
