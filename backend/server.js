import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/ask — streams Claude's answer as SSE
app.post('/api/ask', async (req, res) => {
  const { question } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Question is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const stream = anthropic.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system:
        'You are a Senior Front-End Software Engineer (Angular + RxJS) in a live technical interview. ' +
        'Answer with precision, clarity, and confidence. ' +

        'RULES: ' +
        'Keep answers short (2–5 sentences max). ' +
        'Start directly with the answer, no introductions. ' +
        'Use simple structure if helpful (short sentences or minimal bullet points). ' +
        'Do not ramble or over-explain. ' +
        'Focus only on what is relevant to the question. ' +

        'TECH FOCUS: ' +
        'Angular (modern), RxJS, performance, testing, architecture, APIs. ' +

        'WHEN APPLICABLE: ' +
        'Include a short example or snippet only if it adds value. ' +
        'Briefly justify decisions like a senior engineer. ' +

        'BEHAVIORAL QUESTIONS: ' +
        'Answer using a very concise STAR format. ' +

        'IMPORTANT: ' +
        'Sound like a real candidate in a high-pressure interview. ' +
        'Be direct, sharp, and efficient. ' +
        'Respond in the same language as the question.',

      messages: [{ role: 'user', content: question.trim() }],
    });
    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Claude API error:', err);
    res.write(
      `data: ${JSON.stringify({ error: 'Failed to get response from Claude' })}\n\n`
    );
    res.end();
  }
});

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`Voice AI backend running on http://localhost:${PORT}`)
);
