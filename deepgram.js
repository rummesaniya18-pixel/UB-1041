import WebSocket from 'ws';

const DG_URL =
  'wss://api.deepgram.com/v1/listen?encoding=linear16&sample_rate=16000&channels=1&multilingual=true&endpointing=true';

export function createDeepgramStream({ onTranscript, onError }) {
  return new Promise((resolve, reject) => {
    const dg = new WebSocket(DG_URL, {
      headers: { Authorization: `Token ${process.env.DEEPGRAM_API_KEY}` }
    });

    dg.on('open', () => {
      resolve({
        sendAudio: (buffer) => {
          if (dg.readyState === 1) dg.send(buffer);
        },
        close: () => {
          try {
            dg.close();
          } catch {}
        }
      });
    });

    dg.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        // Deepgram sends multiple event types; look for channel alternatives/final
        const transcript = msg?.channel?.alternatives?.[0];
        const text = transcript?.transcript;
        const language = transcript?.language || msg?.metadata?.detected_language;
        const isFinal = msg?.is_final || msg?.type === 'UtteranceEnd';
        if (text && text.trim() && isFinal) {
          onTranscript?.({ text: text.trim(), language });
        }
      } catch (_e) {
        // ignore parse errors
      }
    });

    dg.on('error', (err) => {
      onError?.(err);
      reject(err);
    });
    dg.on('close', () => {
      // no-op
    });
  });
}

