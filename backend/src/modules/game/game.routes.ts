import {Router} from 'express';
import { gameSchema } from './game.validation.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.js';
import { gameController } from './game.controller.js';

const router = Router();
router.post("/", authenticate, validate(gameSchema), gameController.createGame);
router.get("/", authenticate, gameController.getGames);

export default router;