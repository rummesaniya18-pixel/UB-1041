import axios from 'axios';

const API_KEY = process.env.GOOGLE_TRANSLATE_API_KEY;
const ENDPOINT = 'https://translation.googleapis.com/language/translate/v2';

export async function translateText(text, target) {
  if (!text) return '';
  if (!target) return text;
  if (!API_KEY) return text;
  try {
    const { data } = await axios.post(
      `${ENDPOINT}?key=${API_KEY}`,
      {
        q: text,
        target
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );
    const translations = data?.data?.translations;
    return translations?.[0]?.translatedText || text;
  } catch (_e) {
    return text;
  }
}

