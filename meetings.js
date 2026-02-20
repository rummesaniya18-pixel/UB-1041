import { Router } from 'express';
import {
  health,
  createMeeting,
  getMeeting,
  getTranscript,
  getTokenAndRegisterParticipant,
  postSummary,
  markLeave
} from '../controllers/meetingsController.js';

const router = Router();

router.get('/health', health);
router.post('/meetings', createMeeting);
router.get('/meetings/:id', getMeeting);
router.get('/meetings/:id/token', getTokenAndRegisterParticipant);
router.get('/meetings/:id/transcript', getTranscript);
router.post('/meetings/:id/summary', postSummary);
router.post('/meetings/:id/leave', markLeave);

export default router;

