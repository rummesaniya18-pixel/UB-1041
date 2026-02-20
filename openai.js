import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function summarizeTranscript(items) {
  const content = items
    .map((i) => `[${new Date(i.timestamp).toISOString()}] ${i.speakerId}: ${i.translatedText || i.originalText}`)
    .join('\n');
  const prompt =
    'You are an assistant that summarizes meeting transcripts into a concise set of bullet points and action items.\n' +
    'Provide:\n' +
    '- A 5-7 bullet point summary\n' +
    '- Key decisions\n' +
    '- Action items with owners if mentioned\n\n' +
    'Transcript:\n' +
    content;
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3
  });
  return resp.choices?.[0]?.message?.content?.trim() || '';
}

