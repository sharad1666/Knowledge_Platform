/**
 * AI Controller
 * Three endpoints: improve, summarize, suggest tags
 *
 * Uses mock responses by default (USE_REAL_AI=false in .env)
 * To enable real OpenAI: set USE_REAL_AI=true and add OPENAI_API_KEY
 */

require('dotenv').config();

const USE_REAL_AI = process.env.USE_REAL_AI === 'true';

// ─── Mock responses (structured for easy swap to real AI) ───────────────────

const mockImprove = (content) => {
  const stripped = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return `${stripped}\n\n[AI Enhanced]: This content has been refined for clarity, proper grammar, and a more professional tone. Key points are structured for better readability, and technical jargon has been explained where necessary to ensure broader accessibility.`;
};

const mockSummarize = (content) => {
  const stripped = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = stripped.split(' ').slice(0, 30).join(' ');
  return `${words}... This article provides an in-depth exploration of the topic, covering key concepts, practical examples, and actionable insights for developers and technical enthusiasts.`;
};

const mockSuggestTags = (content, title) => {
  const text = `${title} ${content}`.toLowerCase();
  const allTags = [
    { keyword: 'react', tag: 'React' },
    { keyword: 'node', tag: 'Node.js' },
    { keyword: 'javascript', tag: 'JavaScript' },
    { keyword: 'python', tag: 'Python' },
    { keyword: 'java', tag: 'Java' },
    { keyword: 'docker', tag: 'Docker' },
    { keyword: 'kubernetes', tag: 'Kubernetes' },
    { keyword: 'api', tag: 'API' },
    { keyword: 'rest', tag: 'REST' },
    { keyword: 'graphql', tag: 'GraphQL' },
    { keyword: 'database', tag: 'Database' },
    { keyword: 'mysql', tag: 'MySQL' },
    { keyword: 'mongodb', tag: 'MongoDB' },
    { keyword: 'sql', tag: 'SQL' },
    { keyword: 'css', tag: 'CSS' },
    { keyword: 'html', tag: 'HTML' },
    { keyword: 'machine learning', tag: 'Machine Learning' },
    { keyword: 'ai', tag: 'AI' },
    { keyword: 'devops', tag: 'DevOps' },
    { keyword: 'git', tag: 'Git' },
    { keyword: 'cloud', tag: 'Cloud' },
    { keyword: 'security', tag: 'Security' },
    { keyword: 'microservice', tag: 'Microservices' },
    { keyword: 'typescript', tag: 'TypeScript' },
    { keyword: 'express', tag: 'Express.js' },
    { keyword: 'spring', tag: 'Spring Boot' },
    { keyword: 'backend', tag: 'Backend' },
    { keyword: 'frontend', tag: 'Frontend' },
  ];
  const matched = allTags.filter((t) => text.includes(t.keyword)).map((t) => t.tag);
  if (matched.length === 0) matched.push('Tech', 'Development', 'Programming');
  return matched.slice(0, 5);
};

// ─── Real OpenAI implementation (activated when USE_REAL_AI=true) ───────────

const callOpenAI = async (systemPrompt, userContent) => {
  const { OpenAI } = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      max_tokens: 800,
      temperature: 0.7,
    });
    return completion.choices[0].message.content.trim();
  } catch (err) {
    if (err.status === 429) {
      throw new Error('OpenAI Rate Limit or Billing reached. Please check your OpenAI account credits.');
    }
    throw err;
  }
};

// ─── Controller functions ────────────────────────────────────────────────────

// POST /api/ai/improve
const improveContent = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' });

    let improved;
    if (USE_REAL_AI) {
      improved = await callOpenAI(
        'You are a technical writing assistant. Improve the following article content to be clearer, more professional, fix grammar, and make it more concise while retaining all key information. Return only the improved content.',
        content.replace(/<[^>]*>/g, ' ')
      );
    } else {
      improved = mockImprove(content);
    }

    res.json({ success: true, data: { improved } });
  } catch (err) {
    next(err);
  }
};

// POST /api/ai/summarize
const summarizeContent = async (req, res, next) => {
  try {
    const { content, title } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' });

    let summary;
    if (USE_REAL_AI) {
      summary = await callOpenAI(
        'You are a technical content summarizer. Generate a concise 2-3 sentence summary of the following article. The summary should be engaging and highlight the key takeaways. Return only the summary text.',
        `Title: ${title || ''}\n\nContent: ${content.replace(/<[^>]*>/g, ' ')}`
      );
    } else {
      summary = mockSummarize(content);
    }

    res.json({ success: true, data: { summary } });
  } catch (err) {
    next(err);
  }
};

// POST /api/ai/tags
const suggestTags = async (req, res, next) => {
  try {
    const { content, title } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' });

    let tags;
    if (USE_REAL_AI) {
      const rawTags = await callOpenAI(
        'You are a technical content tagger. Suggest 3-5 relevant tags for the following article. Return tags as a comma-separated list only, no explanation.',
        `Title: ${title || ''}\n\nContent: ${content.replace(/<[^>]*>/g, ' ')}`
      );
      tags = rawTags.split(',').map((t) => t.trim()).filter(Boolean);
    } else {
      tags = mockSuggestTags(content, title || '');
    }

    res.json({ success: true, data: { tags } });
  } catch (err) {
    next(err);
  }
};

module.exports = { improveContent, summarizeContent, suggestTags };
