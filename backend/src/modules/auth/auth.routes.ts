import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { requireAuth } from "../../middleware/auth.js";
import {
  LoginSchema,
  RefreshSchema,
  RegisterSchema,
} from "../../../../shared/types/index.js";
import { loginUser, refreshSession, registerUser } from "./auth.service.js";

export const authRouter: Router = Router();

authRouter.post(
  "/register",
  validate({ body: RegisterSchema }),
  async (req, res, next) => {
    try {
      const result = await registerUser(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post("/login", validate({ body: LoginSchema }), async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/refresh", validate({ body: RefreshSchema }), async (req, res, next) => {
  try {
    const result = await refreshSession(req.body.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});
