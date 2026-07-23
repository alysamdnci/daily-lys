// POST /api/ask
// Body: { prompt: string, webSearch?: boolean }
// Calls the Anthropic API using a server-side API key (set as an environment
// variable in Vercel — never exposed to the browser) and returns the plain
// text of Claude's reply.

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set on the server. Add it in your Vercel project settings.' });
    return;
  }

  try {
    const { prompt, webSearch } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Missing "prompt" in request body' });
      return;
    }

    const body = {
      model: 'claude-sonnet-4-6',
      max_tokens: 700,
      messages: [{ role: 'user', content: prompt }]
    };
    if (webSearch) {
      body.tools = [{ type: 'web_search_20250305', name: 'web_search' }];
    }

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(body)
    });

    const data = await upstream.json();

    if (!upstream.ok || !data.content) {
      res.status(502).json({ error: 'Unexpected response from Anthropic', detail: data });
      return;
    }

    const text = data.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();

    res.status(200).json({ text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
