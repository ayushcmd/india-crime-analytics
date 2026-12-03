const express = require('express');
const router  = express.Router();
const Groq    = require('groq-sdk');
const Crime   = require('../models/Crime');

const { validateChat, createChatBudget } = require('../middleware/chatGuard');
const budget = createChatBudget();
let groq;
function getGroq() {
  if (!process.env.GROQ_API_KEY) return null;
  return groq || (groq = new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 25000, maxRetries: 0 }));
}

router.post('/chat', async (req, res) => {
  if (!validateChat(req.body)) return res.status(400).json({ error: 'Invalid or oversized chat history' });
  const client = getGroq();
  if (!client) return res.status(503).json({ error: 'AI service is not configured' });
  const release = budget.acquire();
  if (!release) return res.set('Retry-After', '60').status(429).json({ error: 'AI service is busy; please retry shortly' });
  try {
    const { messages, context } = req.body;

    const [totalResult, topCatResult, topStateResult] = await Promise.all([
      Crime.aggregate([{ $group: { _id: null, total: { $sum: '$count' } } }]).option({ maxTimeMS: 5000 }),
      Crime.aggregate([{ $group: { _id: '$category', total: { $sum: '$count' } } }, { $sort: { total: -1 } }, { $limit: 5 }]).option({ maxTimeMS: 5000 }),
      Crime.aggregate([{ $group: { _id: '$state',    total: { $sum: '$count' } } }, { $sort: { total: -1 } }, { $limit: 5 }]).option({ maxTimeMS: 5000 }),
    ]);

    const liveStats = {
      totalCrimes:   totalResult[0]?.total || 0,
      topCategories: topCatResult.map(c => `${c._id} (${c.total.toLocaleString()})`).join(', '),
      topStates:     topStateResult.map(s => `${s._id} (${s.total.toLocaleString()})`).join(', '),
    };

    const systemPrompt = `You are CrimeBot, an AI assistant for the India Crime Analytics Dashboard.
LIVE DATA: Total crimes=${liveStats.totalCrimes.toLocaleString()}, Top categories=${liveStats.topCategories}, Top states=${liveStats.topStates}.
Current filters — Year: ${context?.year}, State: ${context?.state}, Category: ${context?.category}.
These aggregate totals cover the whole stored dataset, not the selected filters. Data provenance is not yet verified; never describe these values as official NCRB statistics. Do not infer unavailable year/state/category-specific facts. Be concise and answer only India crime analytics questions.`;

    // Build message history for Groq (OpenAI-compatible format)
    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role:    m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    ];

    const result = await client.chat.completions.create({
      model:       process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages:    chatMessages,
      max_completion_tokens:  1024,
      temperature: 0.7,
    });

    const reply = result.choices[0]?.message?.content || 'No response from AI.';
    res.json({ reply });

  } catch (err) {
    console.error('AI chat request failed', err.status || 'unknown');
    if (err.status === 429) return res.set('Retry-After','60').status(429).json({ error: 'AI rate limit reached; retry shortly' });
    res.status(503).json({ error: 'AI service temporarily unavailable' });
  } finally { release(); }
});

module.exports = router;