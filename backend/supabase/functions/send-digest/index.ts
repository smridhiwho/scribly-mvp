import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  try {
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_KEY!);
    
    // Get current time
    const now = new Date();
    const currentHour = now.getUTCHours();
    
    // Get users who should receive digest this hour
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('*')
      .eq('digest_enabled', true)
      .gte('digest_time', `${currentHour.toString().padStart(2, '0')}:00:00`)
      .lt('digest_time', `${currentHour.toString().padStart(2, '0')}:59:59`);
    
    if (usersError) throw usersError;
    
    const results = [];
    
    for (const user of users || []) {
      try {
        // Get user's scribbles from last 24 hours
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        
        const { data: scribbles, error: scribblesError } = await supabase
          .from('scribbles')
          .select('*')
          .eq('user_id', user.id)
          .gte('created_at', yesterday.toISOString())
          .order('created_at', { ascending: false });
        
        if (scribblesError) throw scribblesError;
        
        if (!scribbles || scribbles.length === 0) {
          results.push({ user: user.email, status: 'skipped', reason: 'no scribbles' });
          continue;
        }
        
        // Generate digest with Gemini
        const digest = await generateDigestContent(scribbles);
        
        // Send email via Resend
        await sendDigestEmail(user.email, digest);
        
        results.push({ user: user.email, status: 'sent', count: scribbles.length });
        
      } catch (error) {
        results.push({ user: user.email, status: 'error', error: error.message });
      }
    }
    
    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});

async function generateDigestContent(scribbles: any[]) {
  const grouped = {
    tbr: scribbles.filter(s => s.category === 'tbr'),
    reminder: scribbles.filter(s => s.category === 'reminder'),
    idea: scribbles.filter(s => s.category === 'idea'),
    custom: scribbles.filter(s => s.category === 'custom')
  };
  
  const prompt = `Create a warm, personal daily digest email for these scribbles from the last 24 hours.

📚 TO READ (${grouped.tbr.length} items):
${grouped.tbr.map(s => `- ${s.content}`).join('\n')}

⏰ REMINDERS (${grouped.reminder.length} items):
${grouped.reminder.map(s => `- ${s.content}`).join('\n')}

💡 IDEAS (${grouped.idea.length} items):
${grouped.idea.map(s => `- ${s.content}`).join('\n')}

🧾 OTHER NOTES (${grouped.custom.length} items):
${grouped.custom.map(s => `- ${s.content}`).join('\n')}

Create an engaging email with:
1. Friendly greeting
2. Brief highlight of each category
3. Encouraging closing
4. Keep it under 400 words
5. Use HTML formatting

Return ONLY the HTML content (no markdown, no code blocks).`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${Deno.env.get('GEMINI_API_KEY')}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );
  
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

async function sendDigestEmail(to: string, htmlContent: string) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`
    },
    body: JSON.stringify({
      from: 'Scribly <onboarding@resend.dev>', // Change this after domain setup
      to: [to],
      subject: `📝 Your Daily Scribly Digest - ${new Date().toLocaleDateString()}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 0; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #fef9c3 0%, #fde68a 100%); padding: 30px; border-radius: 20px; text-align: center; }
              .content { background: white; padding: 30px; border-radius: 20px; margin-top: 20px; line-height: 1.6; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="margin: 0; color: #1f2937;">scribly</h1>
                <p style="margin: 10px 0 0 0; color: #4b5563;">Your Daily Digest</p>
              </div>
              <div class="content">
                ${htmlContent}
              </div>
              <div class="footer">
                <p>You're receiving this because you enabled daily digests in Scribly</p>
              </div>
            </div>
          </body>
        </html>
      `
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }
}