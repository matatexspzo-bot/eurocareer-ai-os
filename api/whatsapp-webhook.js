// Eurocareer WhatsApp Webhook (Vercel Serverless Function)
// Deploy on Vercel, then set env vars:
//   WHATSAPP_VERIFY_TOKEN  (any secret you invent, e.g. eurocareer-verify-2026)
//   WHATSAPP_TOKEN         (Meta permanent access token - optional, for sending)
//   WHATSAPP_PHONE_ID      (Meta WhatsApp phone number ID - optional)
// Full steps: WHATSAPP_SETUP.md
// Safety: this handler ACKNOWLEDGES messages only. It never makes visa/legal/
// fee commitments. Human approval stays in the AI OS Approvals Queue.

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send('Forbidden');
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const entry = body.entry?.[0]?.changes?.[0]?.value;
      const msg = entry?.messages?.[0];
      if (msg) {
        // Log: route this into your Supabase visa_os_messages table / AI OS inbox.
        console.log(JSON.stringify({
          from: msg.from, type: msg.type,
          text: msg.text?.body || '',
          classify: 'inbox', // AI OS WhatsApp Center classifies on review
        }));
        // OPTIONAL auto-acknowledgement (safe, no commitments):
        if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && msg.type === 'text') {
          await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messaging_product: 'whatsapp', to: msg.from, type: 'text',
              text: { body: "Hello! 👋 Thank you for messaging Eurocareer (Work in Europe. Live in Europe.). Our counselor will reply shortly. For urgent help WhatsApp +48 729 450 193." },
            }),
          }).catch(() => {});
        }
      }
    } catch (e) { /* never fail the webhook */ }
    return res.status(200).send('EVENT_RECEIVED');
  }

  return res.status(405).send('Method Not Allowed');
}
