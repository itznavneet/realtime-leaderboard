import {Router} from "express";
import {authController} from "./auth.controller";
import {validate} from "../../shared/middleware/validate";
import {loginSchema, registerSchema} from "./auth.vaalidation";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authController.me);

export default router;