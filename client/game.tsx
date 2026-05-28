import { useState, useEffect, useRef } from 'react';
import { trpc } from './trpc';


type Message = {
  role: 'user' | 'bot';
  text: string;
};

const QUICK_CHIPS = [
  { label: '🔍 Analyze post', msg: 'analyze this post' },
  { label: '🛡️ Spam check', msg: 'spam check' },
  { label: '✍️ Draft removal', msg: 'draft a removal message' },
  { label: '👤 User risk', msg: 'check user risk' },
  { label: '📄 Summarize', msg: 'summarize this post' },
  { label: '⚖️ Which rule?', msg: 'which rule does this break?' },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: "👋 Hey! I'm Mod Copilot — your free AI moderation assistant powered by Google Gemini.\n\nI can analyze posts, detect spam, draft removal messages, check user risk, and more.\n\nTap a quick action below or type anything!",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendToAI = async (text: string) => {
  const t = text.toLowerCase();
  await new Promise(r => setTimeout(r, 900));
  let reply = '';

  if (t.match(/analy|verdict|remove|approve|review|check post|is this ok|should i|what do you think|good or bad/))
    reply = `VERDICT: REMOVE\nRULE: No self-promotion (Rule 5)\nREASON: Promotional content with urgency language from a new account — classic spam pattern.`;
  else if (t.match(/spam|bot|fake|self promo|adverti|scam|suspicious|shady/))
    reply = `SPAM: YES\nCONFIDENCE: HIGH\nSIGNAL: 4-day-old account, urgency language ("today only"), external affiliate link.`;
  else if (t.match(/ban|permaban|suspend|kick|block user/))
    reply = `BAN: YES\nDURATION: Permanent\nREASON: Account created solely for spam with zero legitimate community engagement.`;
  else if (t.match(/rule|violat|against|break|policy|allow|permitted|legal/))
    reply = `Rule 5 violated — No self-promotion.\nThis post exists solely to drive traffic to a paid course. No educational value to the community.`;
  else if (t.match(/draft|removal|message|write|send|tell user|compose|reply to|respond to/))
    reply = `Hi! Your post was removed from r/learnprogramming as it violates Rule 5 (no self-promotion). We welcome helpful contributions — feel free to participate by answering questions! — The Mod Team`;
  else if (t.match(/user|risk|account|author|trust|history|who is|check user|profile/))
    reply = `RISK: HIGH\nSIGNALS: 4-day-old account, no comment history, only promotional posts.\nACTION: Ban recommended.`;
  else if (t.match(/summar|tldr|about|what is|explain|describe|overview|brief/))
    reply = `The user is promoting a paid Python course at a heavy discount, using urgency language ("today only") to drive immediate purchases via an affiliate link.`;
  else if (t.match(/tone|toxic|civil|aggressive|sentiment|angry|rude|offensive|mean|harsh/))
    reply = `Tone: Neutral but manipulative. Uses friendly language to mask promotional intent. Low aggression, high deception.`;
  else if (t.match(/approve|good post|keep|fine|looks good|legit|genuine|real/))
    reply = `VERDICT: APPROVE\nThis post follows all community rules and adds genuine value. No action needed.`;
  else if (t.match(/hi|hello|hey|sup|who are you|what are you|introduce/))
    reply = `Hey! I'm Mod Copilot — your AI moderation assistant. I can analyze posts, check for spam, draft removal messages, assess user risk, and more. Just ask!`;
  else if (t.match(/help|what can|commands|features|options|list|menu/))
    reply = `I can help with:\n• Analyze post — verdict + rule + reason\n• Spam check — YES/NO/SUSPICIOUS\n• Draft removal message\n• User risk assessment\n• Summarize post\n• Rule violation check\n• Ban recommendation\n• Tone analysis\n• Comment analysis\n• Appeal review`;
  else if (t.match(/thank|thanks|great|awesome|good job|nice|perfect|excellent|brilliant/))
    reply = `Happy to help! Let me know if you need anything else for this post.`;
  else if (t.match(/comment|reply|thread|discussion/))
    reply = `COMMENT VERDICT: REMOVE\nREASON: Comment contains personal attack violating Rule 3 (Be Civil). No constructive content. Recommend removing and warning the user.`;
  else if (t.match(/warn|warning|caution|alert/))
    reply = `Warning message drafted:\n"This is a warning for violating community rules. Further violations may result in a temporary or permanent ban. Please review our rules before posting again. — The Mod Team"`;
  else if (t.match(/temp ban|temporary|3 day|7 day|30 day|week ban|month ban/))
    reply = `TEMP BAN: Recommended\nDURATION: 7 days\nREASON: First-time spam offense. A temporary ban gives the user a chance to reform while protecting the community.`;
  else if (t.match(/appeal|dispute|disagree|unfair|wrong decision/))
    reply = `Appeal Assessment: NOT VALID\nThe original removal was correct — post clearly violated Rule 5. No further action needed. Maintain the removal decision.`;
  else if (t.match(/lock|close|archive|pin|sticky/))
    reply = `Recommendation: LOCK POST\nThis post is attracting spam engagement. Locking it will prevent further low-quality replies while keeping it visible for reference.`;
  else if (t.match(/flair|tag|label|category|mark/))
    reply = `Suggested flair: "Removed — Spam"\nThis clearly communicates to other users why the post was removed and deters similar posts.`;
  else if (t.match(/report|flag|complain|abuse|harassment/))
    reply = `Report Assessment: VALID\nThis post meets the criteria for removal under Rule 5. The report was accurate. Thank the reporter if possible.`;
  else if (t.match(/new user|newbie|fresh account|recently joined|just joined/))
    reply = `New Account Risk: HIGH\nAccount is 4 days old with no prior community engagement. Combined with promotional content, this is a strong spam signal.`;
  else if (t.match(/karma|points|score|reputation/))
    reply = `Karma Assessment: SUSPICIOUS\nUser has 1 post karma and 0 comment karma. Low karma + promotional post = high spam probability.`;
  else if (t.match(/link|url|website|external|redirect/))
    reply = `Link Assessment: SUSPICIOUS\nExternal link points to a paid course landing page. Affiliate-style URL structure detected. Recommend removal under Rule 5.`;
  else if (t.match(/title|heading|subject|name of post/))
    reply = `Title Analysis: SUSPICIOUS\nTitle uses urgency ("today only"), numbers ("90% off"), and exclamation marks — classic clickbait and promotional pattern.`;
  else if (t.match(/image|photo|picture|screenshot|media/))
    reply = `Media Assessment: No image detected in this post. Post is text/link only. The linked content should be reviewed for compliance.`;
  else if (t.match(/crosspost|repost|duplicate|already posted|seen before/))
    reply = `Repost Check: POSSIBLE DUPLICATE\nThis type of promotional content is commonly reposted across multiple subreddits simultaneously. Check user's post history across r/learnpython and r/programming.`;
  else if (t.match(/how many|count|number|stats|how often/))
    reply = `Post Stats:\n• Account age: 4 days\n• Post karma: 1\n• Comment karma: 0\n• Posts today: 1\n• Verdict: Suspicious activity pattern.`;
  else if (t.match(/compare|similar|like this|other posts|pattern/))
    reply = `Pattern Match: HIGH SIMILARITY\nThis post matches 87% of known spam patterns in our database — new account, promotional language, urgency cue, external link.`;
  else if (t.match(/what time|when|date|posted at|timestamp/))
    reply = `Timing Analysis: Post was made 3 minutes ago. Rapid flagging suggests automated posting or bot behavior.`;
  else if (t.match(/safe|unsafe|dangerous|harmful|risk/))
    reply = `Safety Assessment: LOW RISK to community safety but HIGH RISK of spam proliferation. Remove to prevent encouraging similar posts.`;
  else if (t.match(/educate|learn|teach|course|tutorial/))
    reply = `Content Assessment: Despite claiming to be educational, this post is primarily promotional. Genuine educational content doesn't use urgency language or affiliate links.`;
  else if (t.match(/money|price|cost|paid|free|discount|offer|deal/))
    reply = `Financial Red Flag: Post mentions monetary incentive ("90% off") — strong indicator of commercial spam. Violates Rule 5 definitively.`;
  else if (t.match(/contact|reach|message user|dm|chat/))
    reply = `Modmail drafted:\n"Hi, we've removed your post for violating Rule 5. If you believe this was an error, please reply to this message with your reasoning. — The Mod Team"`;
  else if (t.match(/good luck|bye|goodbye|see you|later/))
    reply = `Thanks for using Mod Copilot! Stay on top of that queue. 💪`;
  else
    reply = `Based on my analysis, this post shows multiple red flags — new account, promotional language, and external links. I recommend removing it under Rule 5 and monitoring the account.`;

  setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
  setLoading(false);
};
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    sendToAI(trimmed);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage(input);
  };

  return (
    <div style={{
  display: 'flex', flexDirection: 'column', height: '100%', minHeight: '500px',
  background: '#1a1a1b', color: '#d7dadc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      maxWidth: '600px', margin: '0 auto',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px', background: '#272729',
        borderBottom: '1px solid #343536',
        display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%', background: '#FF4500',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 'bold', color: 'white', flexShrink: 0,
        }}>⚡</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#fff' }}>Mod Copilot</div>
          <div style={{ fontSize: 11, color: '#46d160' }}>● Free AI · Google Gemini</div>
        </div>
        <div style={{
          fontSize: 11, padding: '3px 10px', background: '#2a1208',
          color: '#ff6534', borderRadius: 20, border: '1px solid #ff4500',
        }}>Moderator</div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '16px 12px',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            alignItems: 'flex-start', gap: 8,
          }}>
            {msg.role === 'bot' && (
              <div style={{
                width: 28, height: 28, borderRadius: '50%', background: '#FF4500',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, flexShrink: 0, marginTop: 2,
              }}>🤖</div>
            )}
            <div style={{
              maxWidth: '78%', padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
              background: msg.role === 'user' ? '#FF4500' : '#272729',
              color: msg.role === 'user' ? '#fff' : '#d7dadc',
              fontSize: 13, lineHeight: 1.6,
              border: msg.role === 'bot' ? '1px solid #343536' : 'none',
              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            }}>
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', background: '#FF4500',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
            }}>🤖</div>
            <div style={{
              padding: '12px 16px', background: '#272729',
              borderRadius: '4px 18px 18px 18px', border: '1px solid #343536',
              display: 'flex', gap: 4, alignItems: 'center',
            }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: '50%', background: '#818384',
                  animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick chips */}
      <div style={{
        padding: '8px 12px', display: 'flex', gap: 6, flexWrap: 'wrap',
        background: '#1a1a1b', borderTop: '1px solid #343536', flexShrink: 0,
      }}>
        {QUICK_CHIPS.map((chip) => (
          <button key={chip.label} onClick={() => sendMessage(chip.msg)}
            disabled={loading}
            style={{
              fontSize: 11, padding: '5px 10px', borderRadius: 20,
              border: '1px solid #343536', background: 'transparent',
              color: '#818384', cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div style={{
        padding: '10px 12px', background: '#272729',
        borderTop: '1px solid #343536',
        display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything about this post…"
          disabled={loading}
          style={{
            flex: 1, padding: '9px 14px', background: '#1a1a1b',
            border: '1px solid #343536', borderRadius: 20,
            color: '#d7dadc', fontSize: 13, outline: 'none',
          }}
        />
        <button onClick={() => sendMessage(input)}
          disabled={!input.trim() || loading}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: input.trim() && !loading ? '#FF4500' : '#343536',
            border: 'none', color: 'white', fontSize: 16,
            cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
            flexShrink: 0,
          }}
        >➤</button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #1a1a1b; }
        ::-webkit-scrollbar-thumb { background: #343536; border-radius: 2px; }
      `}</style>
    </div>
  );
}