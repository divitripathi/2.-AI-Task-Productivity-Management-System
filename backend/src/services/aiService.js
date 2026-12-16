/**
 * AI Assistant Service
 *
 * Uses Google Gemini (native generateContent API) or an OpenAI-compatible
 * Chat Completions API when AI_API_KEY is configured in backend environment
 * variables. When no API key is present (or if an external request fails), it
 * falls back to a deterministic mock AI service that generates context-aware
 * task descriptions, step breakdowns, and practical execution plans.
 */

function isExternalAIConfigured() {
  return Boolean(process.env.AI_API_KEY && process.env.AI_API_KEY.trim());
}

function shouldUseGeminiProvider(apiKey) {
  const provider = (process.env.AI_PROVIDER || '').trim().toLowerCase();
  const baseUrl = (process.env.AI_BASE_URL || '').trim().toLowerCase();

  if (provider === 'gemini') return true;
  if (provider === 'openai') return false;
  if (baseUrl.includes('generativelanguage.googleapis.com')) return true;

  return apiKey.startsWith('AQ.') || apiKey.startsWith('AIza');
}

function stripJsonFence(text) {
  return text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function callGeminiAPI(apiKey, systemPrompt, userPrompt) {
  const baseUrl = (
    process.env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta'
  ).replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gemini-2.5-flash';

  const response = await fetch(`${baseUrl}/models/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API responded with ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!rawText) {
    throw new Error('Gemini API returned an empty response.');
  }

  return JSON.parse(stripJsonFence(rawText));
}

async function callOpenAICompatibleAPI(apiKey, systemPrompt, userPrompt) {
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`External AI API responded with ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content;

  if (!rawContent) {
    throw new Error('External AI API returned an empty response.');
  }

  return JSON.parse(stripJsonFence(rawContent));
}

async function callExternalAI(systemPrompt, userPrompt) {
  const apiKey = process.env.AI_API_KEY.trim();

  if (shouldUseGeminiProvider(apiKey)) {
    return callGeminiAPI(apiKey, systemPrompt, userPrompt);
  }

  return callOpenAICompatibleAPI(apiKey, systemPrompt, userPrompt);
}

function detectTopicContext(title, category = '') {
  const text = `${title} ${category}`.toLowerCase();

  if (/api|backend|server|database|auth|deploy|bug|code|frontend|react|test/.test(text)) {
    return 'software';
  }
  if (/study|exam|learn|course|read|research|lecture|notes|assignment/.test(text)) {
    return 'study';
  }
  if (/meeting|presentation|report|pitch|client|proposal|review|sprint/.test(text)) {
    return 'work';
  }
  if (/workout|gym|health|meal|grocer|clean|budget|travel|personal/.test(text)) {
    return 'personal';
  }
  return 'general';
}

function buildMockDescription({ title, category = 'General', priority = 'Medium' }) {
  const context = detectTopicContext(title, category);
  const cleanTitle = title.trim();

  const contextDetails = {
    software:
      `Define clear technical requirements for "${cleanTitle}", implement the changes cleanly, ` +
      `handle edge cases and validation, and verify everything with end-to-end testing.`,
    study:
      `Cover the core concepts of "${cleanTitle}", summarize key takeaways in structured notes, ` +
      `and test understanding with practice exercises.`,
    work:
      `Align stakeholders on the scope of "${cleanTitle}", gather supporting data, ` +
      `draft deliverables, and complete a final quality review before sharing.`,
    personal:
      `Organize the essentials needed for "${cleanTitle}", schedule focused time to complete it, ` +
      `and confirm all follow-up items are wrapped up.`,
    general:
      `Clarify the desired outcome for "${cleanTitle}", gather any required resources, ` +
      `complete the core action items, and review the final result.`,
  };

  return `${contextDetails[context]} (Category: ${category}, Priority: ${priority})`;
}

function buildMockBreakdown({ title, description = '', category = 'General' }) {
  const context = detectTopicContext(title, category);
  const cleanTitle = title.trim();

  const templates = {
    software: [
      `Clarify acceptance criteria and edge cases for "${cleanTitle}"`,
      'Review existing modules and plan minimal, clean changes',
      'Implement the core functionality and error handling',
      'Write or run tests to verify expected behavior',
      'Review code quality, clean up unused code, and document changes',
    ],
    study: [
      `Outline the key topics and learning goals for "${cleanTitle}"`,
      'Read or watch core material while taking concise summary notes',
      'Work through 3–5 practice problems or examples without hints',
      'Review weak spots and summarize key concepts in your own words',
    ],
    work: [
      `Define the main deliverable and audience for "${cleanTitle}"`,
      'Collect necessary data, references, and stakeholder input',
      'Create a structured first draft or working version',
      'Review for clarity, accuracy, and completeness',
      'Finalize and share with stakeholders for sign-off',
    ],
    personal: [
      `List everything required to complete "${cleanTitle}"`,
      'Gather materials or schedule the necessary time slot',
      'Complete the primary task in one focused session',
      'Double-check details and mark follow-ups done',
    ],
    general: [
      `Define what "done" looks like for "${cleanTitle}"`,
      'Gather required tools, information, or inputs',
      'Execute the main work in focused 25-minute blocks',
      'Review the output against your initial goal',
      'Wrap up remaining small details and mark complete',
    ],
  };

  const steps = [...templates[context]];
  if (description && description.trim().length > 20) {
    steps[0] = `${steps[0]} (aligned with notes)`;
  }
  return steps;
}

function buildMockPlan({ title, dueDate, priority = 'Medium', category = 'General' }) {
  const cleanTitle = title.trim();
  const urgencyNote =
    priority === 'High'
      ? 'Treat this as a top-priority block early in the day when focus is highest.'
      : priority === 'Low'
        ? 'Batch this during a lighter afternoon slot or between high-priority blocks.'
        : 'Schedule a dedicated 60–90 minute deep-work block to maintain steady momentum.';

  let deadlineNote = 'No fixed deadline set—aim to finish within the next 2–3 days.';
  if (dueDate) {
    const parsed = new Date(dueDate);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      deadlineNote = `Target completion before ${formatted} with buffer time for review.`;
    }
  }

  return {
    summary: `Action plan for "${cleanTitle}" (${category} • ${priority} priority). ${deadlineNote}`,
    phases: [
      {
        phase: '1. Preparation (15 mins)',
        duration: '15 mins',
        actions: [
          `Clarify the exact deliverable for "${cleanTitle}"`,
          'Gather links, files, and dependencies in one place',
        ],
      },
      {
        phase: '2. Focused Execution (45–60 mins)',
        duration: '45–60 mins',
        actions: [
          'Silence notifications and work through the core steps sequentially',
          'Avoid perfectionism on the first pass—aim for a complete draft',
        ],
      },
      {
        phase: '3. Review & Wrap-up (15 mins)',
        duration: '15 mins',
        actions: [
          'Verify quality against requirements and fix remaining gaps',
          'Update task status to Completed and note any follow-up tasks',
        ],
      },
    ],
    tips: [
      urgencyNote,
      'Break any blocker lasting more than 10 minutes into a smaller concrete question.',
    ],
  };
}

export async function generateTaskDescription(payload) {
  if (isExternalAIConfigured()) {
    try {
      const result = await callExternalAI(
        'You are a concise productivity assistant. Return JSON with a single key "description" containing a clear 2-3 sentence task description.',
        `Generate a clear, practical task description for:\nTitle: ${payload.title}\nCategory: ${payload.category || 'General'}\nPriority: ${payload.priority || 'Medium'}`
      );
      if (typeof result.description === 'string' && result.description.trim()) {
        return { source: 'external', description: result.description.trim() };
      }
    } catch (error) {
      console.warn('External AI description fallback triggered:', error.message);
      return {
        source: 'mock-fallback',
        notice: 'External AI call failed; generated using built-in mock AI service.',
        description: buildMockDescription(payload),
      };
    }
  }

  return {
    source: 'mock',
    description: buildMockDescription(payload),
  };
}

export async function generateTaskBreakdown(payload) {
  if (isExternalAIConfigured()) {
    try {
      const result = await callExternalAI(
        'You are a concise productivity assistant. Return JSON with a single key "steps" containing an array of 4 to 6 short, actionable step strings.',
        `Break this task into small actionable steps:\nTitle: ${payload.title}\nDescription: ${payload.description || 'None'}\nCategory: ${payload.category || 'General'}`
      );
      if (Array.isArray(result.steps) && result.steps.length > 0) {
        return {
          source: 'external',
          steps: result.steps.map((step) => String(step).trim()).filter(Boolean),
        };
      }
    } catch (error) {
      console.warn('External AI breakdown fallback triggered:', error.message);
      return {
        source: 'mock-fallback',
        notice: 'External AI call failed; generated using built-in mock AI service.',
        steps: buildMockBreakdown(payload),
      };
    }
  }

  return {
    source: 'mock',
    steps: buildMockBreakdown(payload),
  };
}

export async function generateTaskPlan(payload) {
  if (isExternalAIConfigured()) {
    try {
      const result = await callExternalAI(
        'You are a practical productivity planner. Return JSON with keys: "summary" (string), "phases" (array of objects with "phase", "duration", and "actions" array of strings), and "tips" (array of strings).',
        `Create a practical execution plan for:\nTitle: ${payload.title}\nDescription: ${payload.description || 'None'}\nPriority: ${payload.priority || 'Medium'}\nCategory: ${payload.category || 'General'}\nDue Date: ${payload.dueDate || 'Not specified'}`
      );
      if (result.summary && Array.isArray(result.phases)) {
        return { source: 'external', plan: result };
      }
    } catch (error) {
      console.warn('External AI plan fallback triggered:', error.message);
      return {
        source: 'mock-fallback',
        notice: 'External AI call failed; generated using built-in mock AI service.',
        plan: buildMockPlan(payload),
      };
    }
  }

  return {
    source: 'mock',
    plan: buildMockPlan(payload),
  };
}

