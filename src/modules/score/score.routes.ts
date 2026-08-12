import {Router} from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { scoreController } from './score.controller.js';
import { gameScoreHistorySchema, scoreSchema } from './score.validation.js';
import { validate } from '../../middleware/validate.js';

const router = Router();
router.post('/', authenticate,validate(scoreSchema), scoreController.createScore);
router.get('/my', authenticate, scoreController.getMyScores);
router.get('/game/:gameId', authenticate, validate(gameScoreHistorySchema), scoreController.getGameScores);

export default router;