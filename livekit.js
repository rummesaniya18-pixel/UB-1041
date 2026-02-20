import { AccessToken } from 'livekit-server-sdk';

export function mintLiveKitToken(roomName, identity) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!apiKey || !apiSecret) {
    throw new Error('LiveKit credentials not configured');
  }
  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    ttl: 60 * 60 // 1 hour
  });
  at.addGrant({ room: roomName, roomJoin: true, canPublish: true, canSubscribe: true });
  return at.toJwt();
}

