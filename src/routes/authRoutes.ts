import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import { changePasswordSchema, loginSchema, registerSchema, updateMeSchema } from "../validation/authValidation.ts";
import * as authController from "../controllers/authControllers.ts";
import { discardUpload } from "../controllers/uploadControllers.ts";

export const authRouter = Router();
export const userRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.get("/me", requireAuth, authController.me);

userRouter.patch("/me", requireAuth, validate(updateMeSchema), authController.updateMe);
userRouter.patch("/me/password", requireAuth, validate(changePasswordSchema), authController.changePassword);
userRouter.post("/me/uploads/discard", requireAuth, discardUpload);
