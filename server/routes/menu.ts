import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { createPost } from '../core/post';
import { askCopilot } from '../core/copilot.ts';

export const menu = new Hono();

// Creates the Mod Copilot post in the subreddit
menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();
    return c.json<UiResponse>(
      { navigateTo: `https://reddit.com/comments/${post.id}` },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});

// Handles AI query from the chat panel
menu.post('/ask', async (c) => {
  try {
    const body = await c.req.json();
    const { query, postTitle, postBody, postAuthor, rules } = body;
    const reply = await askCopilot({ query, postTitle, postBody, postAuthor, rules });
    return c.json({ reply }, 200);
  } catch (error) {
    console.error(`Copilot error: ${error}`);
    return c.json({ reply: `❌ Error: ${String(error)}` }, 400);
  }
});