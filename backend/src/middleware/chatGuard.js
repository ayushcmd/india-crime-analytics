const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;
const MAX_TOTAL = 12000;
const WINDOW_MS = 60_000;

function validateChat(body) {
  if (!body || !Array.isArray(body.messages) || !body.messages.length || body.messages.length > MAX_MESSAGES) return false;
  let total = 0;
  for (const message of body.messages) {
    if (!message || !['user','assistant'].includes(message.role) || typeof message.content !== 'string' || !message.content.trim() || message.content.length > MAX_CHARS) return false;
    total += message.content.length;
  }
  if (total > MAX_TOTAL || body.messages.at(-1).role !== 'user') return false;
  const ctx = body.context;
  if (ctx !== undefined && (!ctx || typeof ctx !== 'object' || Array.isArray(ctx))) return false;
  if (ctx?.year !== undefined && (!Number.isInteger(ctx.year) || ctx.year < 1900 || ctx.year > 2100)) return false;
  for (const value of [ctx?.state,ctx?.category]) if (value !== undefined && (typeof value !== 'string' || value.length > 100)) return false;
  return true;
}

// Process-wide budget is intentionally independent of spoofable forwarded IP headers.
// For multiple replicas, configure a shared gateway limit in addition to this guard.
function createChatBudget({limit=30,maxConcurrent=3,now=Date.now}={}) {
  let start=now(), used=0, inFlight=0;
  return {
    acquire() {
      const time=now();
      if (time-start >= WINDOW_MS) {start=time; used=0;}
      if (used>=limit || inFlight>=maxConcurrent) return null;
      used++; inFlight++;
      let released=false;
      return () => {if (!released) {released=true; inFlight--;}};
    }
  };
}
module.exports = {validateChat, createChatBudget};
