import {Router} from "express";
import {authController} from "./auth.controller.js";
import { validate } from "../../middleware/validate.js";
import {loginSchema, registerSchema} from "./auth.validation.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authenticate, authController.me);

export default router;