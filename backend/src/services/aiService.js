function stripCodeFence(text = '') {
  return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

function safeJSONParse(text) {
  try {
    return JSON.parse(stripCodeFence(text));
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

function mockResponse({ system, user, json }) {
  const prompt = `${system}\n${user}`.toLowerCase();

  if (json || prompt.includes('category') || prompt.includes('classify')) {
    const urgent = /down|failed|critical|breach|payment|production|cannot login|outage|urgent/.test(prompt);
    const auth = /login|password|jwt|token|auth/.test(prompt);
    const billing = /invoice|payment|subscription|billing/.test(prompt);
    const category = auth ? 'authentication' : billing ? 'billing' : urgent ? 'production_incident' : 'general_support';
    return JSON.stringify({
      category,
      priority: urgent ? 'critical' : 'medium',
      sentiment: urgent ? 'urgent' : 'neutral',
      confidence: urgent ? 0.91 : 0.74,
      tags: [category, urgent ? 'needs-fast-response' : 'standard'],
      summary: urgent
        ? 'Customer reports a critical production issue that needs immediate investigation.'
        : 'Customer needs assistance. Review the details and respond with the next steps.'
    });
  }

  if (prompt.includes('draft')) {
    return [
      'Hi, thanks for sharing the details.',
      '',
      'I have reviewed the issue and will start by checking the related logs, recent changes, and environment configuration. Please share any screenshots, exact error messages, and the time the issue started so we can reproduce it faster.',
      '',
      'I will update you as soon as the root cause is identified.'
    ].join('\n');
  }

  return 'The ticket is about a customer support issue. Key action items: validate the error, review logs, confirm recent changes, and provide clear next steps.';
}

async function callOpenAI({ system, user, json }) {
  const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.2,
      response_format: json ? { type: 'json_object' } : undefined
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI API failed: ${response.status} ${body}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callAnthropic({ system, user }) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20240620',
      max_tokens: 900,
      temperature: 0.2,
      system,
      messages: [{ role: 'user', content: user }]
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Anthropic API failed: ${response.status} ${body}`);
  }

  const data = await response.json();
  return data.content?.map((part) => part.text).join('\n') || '';
}

export async function chatCompletion({ system, user, json = false }) {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();

  if (provider === 'openai' && process.env.OPENAI_API_KEY) {
    return callOpenAI({ system, user, json });
  }

  if (provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
    return callAnthropic({ system, user, json });
  }

  return mockResponse({ system, user, json });
}

export async function classifyTicket({ ticket, comments = [] }) {
  const system = 'You are an AI support operations assistant. Classify tickets safely and return compact JSON.';
  const user = `
Classify this ticket. Return only JSON with keys: category, priority, sentiment, confidence, tags, summary.
Allowed priority values: low, medium, high, critical.
Allowed sentiment values: positive, neutral, negative, urgent.

Title: ${ticket.title}
Description: ${ticket.description}
Comments: ${comments.map((c) => c.body).join('\n---\n')}
`;

  const raw = await chatCompletion({ system, user, json: true });
  const parsed = safeJSONParse(raw);

  if (!parsed) {
    return {
      category: 'general_support',
      priority: 'medium',
      sentiment: 'neutral',
      confidence: 0.5,
      tags: ['ai-parse-fallback'],
      summary: raw.slice(0, 500)
    };
  }

  return {
    category: parsed.category || 'general_support',
    priority: ['low', 'medium', 'high', 'critical'].includes(parsed.priority) ? parsed.priority : 'medium',
    sentiment: ['positive', 'neutral', 'negative', 'urgent'].includes(parsed.sentiment) ? parsed.sentiment : 'neutral',
    confidence: Number(parsed.confidence || 0.5),
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 6) : [],
    summary: String(parsed.summary || '').slice(0, 1200)
  };
}

export async function summarizeTicket({ ticket, comments = [] }) {
  const system = 'You summarize support tickets for busy engineering teams.';
  const user = `
Summarize this support ticket in 4 bullets: problem, customer impact, likely cause, next action.

Title: ${ticket.title}
Description: ${ticket.description}
Status: ${ticket.status}
Priority: ${ticket.priority}
Comments:
${comments.map((c) => `- ${c.author?.name || 'User'}: ${c.body}`).join('\n')}
`;

  return chatCompletion({ system, user });
}

export async function draftReply({ ticket, comments = [], articles = [], tone = 'professional' }) {
  const system = 'You draft helpful, concise support replies. Do not invent facts. Ask for missing details when needed.';
  const kb = articles
    .map((article, index) => `KB ${index + 1}: ${article.title}\n${article.body}`)
    .join('\n\n');

  const user = `
Draft a ${tone} customer reply for this ticket. Include clear next steps.

Ticket title: ${ticket.title}
Ticket description: ${ticket.description}
Current status: ${ticket.status}
Priority: ${ticket.priority}

Conversation:
${comments.map((c) => `${c.author?.name || 'User'}: ${c.body}`).join('\n')}

Relevant knowledge base:
${kb || 'No matching articles found.'}
`;

  return chatCompletion({ system, user });
}
