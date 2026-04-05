require('dotenv').config();

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (typeof req.body === 'undefined') {
    await new Promise((resolve) => {
      let raw = '';
      req.on('data', chunk => raw += chunk);
      req.on('end', () => {
        try { req.body = JSON.parse(raw); } catch { req.body = {}; }
        resolve();
      });
    });
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'Thoughtra',
      },
      body: JSON.stringify({
        model: req.body.model || 'anthropic/claude-sonnet-4-5',
        max_tokens: req.body.max_tokens || 1000,
        system: req.body.system,
        messages: req.body.messages,
      }),
    });

    const data = await response.json();
    const reshaped = { content: [{ type: 'text', text: data.choices?.[0]?.message?.content || '' }] };
    return res.status(response.status).json(reshaped);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};