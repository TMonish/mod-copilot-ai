import fetch from 'node-fetch';
import { createRequire } from 'module';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const customFetch = typeof globalThis.fetch !== 'undefined' 
  ? globalThis.fetch.bind(globalThis)
  : fetch;

type CopilotInput = {
  query: string;
  postTitle: string;
  postBody: string;
  postAuthor: string;
  rules: string;
};

export async function askCopilot(input: CopilotInput): Promise<string> {
  const apiKey = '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';

  const { query, postTitle, postBody, postAuthor, rules } = input;
  const t = query.toLowerCase().trim();

  const base = `You are a Reddit moderator AI assistant. Be direct and concise (max 4 lines).
Post title: ${postTitle}
Post body: ${postBody?.slice(0, 500) || '(link post — no body)'}
Author: u/${postAuthor}
Subreddit rules: ${rules || 'Standard Reddit rules apply.'}`;

  let userPrompt = '';

  if (t.match(/analy[sz]|verdict|should i|what.*do|remove|approve|review|check.*post/)) {
    userPrompt = `Analyze this post for a moderator. Reply EXACTLY in this format:
VERDICT: [APPROVE / REMOVE / REVIEW]
RULE: [exact rule name or "None"]
REASON: [one clear sentence]`;
  } else if (t.match(/spam|bot|fake|self.?promot|adverti|scam|suspicious/)) {
    userPrompt = `Is this post spam or self-promotion? Reply EXACTLY:
SPAM: [YES / NO / SUSPICIOUS]
CONFIDENCE: [LOW / MEDIUM / HIGH]
SIGNAL: [one sentence — what gave it away]`;
  } else if (t.match(/draft|message|removal|write.*user|reply.*user|send|compose/)) {
    userPrompt = `Write a short, polite removal message to send to u/${postAuthor}. 
2-3 sentences. Reference the relevant rule. Sign off: "— The Mod Team"`;
  } else if (t.match(/user|author|risk|account|trust|history/)) {
    userPrompt = `Assess the risk level of this user based on this post. Reply EXACTLY:
RISK: [LOW / MEDIUM / HIGH]
SIGNALS: [one sentence observation]
ACTION: [monitor / warn / ban / approve]`;
  } else if (t.match(/summar|tldr|what.*about|explain|describe/)) {
    userPrompt = `Summarize this post in exactly 2 sentences for a busy moderator.`;
  } else if (t.match(/rule|violat|against|break|allowed|policy/)) {
    userPrompt = `Which subreddit rule does this post violate? Be specific. If none, say so.`;
  } else if (t.match(/ban|permaban|suspend/)) {
    userPrompt = `Should u/${postAuthor} be banned? Reply:
BAN: [YES / NO / TEMP]
DURATION: [permanent / 7 days / 30 days / N/A]
REASON: [one sentence]`;
  } else if (t.match(/tone|toxic|civil|aggressive|sentiment/)) {
    userPrompt = `Analyze the tone of this post. Is it civil, aggressive, or toxic? 2-3 sentences.`;
  } else {
    userPrompt = `A Reddit moderator says: "${query}"\nRespond helpfully and concisely (max 3 lines) in the context of moderation.`;
  }

  try {
    const response = await customFetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [
          { role: 'system', content: base },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 400,
        temperature: 0.3,
      }),
    });

    const data = (await response.json()) as {
      choices?: { message: { content: string } }[];
      error?: { message: string };
    };

    if (data.error) return `❌ Error: ${data.error.message}`;
    return data.choices?.[0]?.message?.content ?? 'No response from AI.';
  } catch (e) {
    return `❌ Network error: ${String(e)}`;
  }
}