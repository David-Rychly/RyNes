import { Router } from "express";
import { LoginRequest, type LoginResponse } from "@repo/shared/auth";
import { signToken } from "@repo/shared/auth-token";
import { usersService } from "../users/service";
import { jwtSecret } from "./middleware";

// Mounted at /api/auth, in front of `authenticate`: signing in is the one thing you can do without a token.
export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const parsed = LoginRequest.safeParse(req.body);
  const user = parsed.success ? await usersService.authenticate(parsed.data.email, parsed.data.password) : undefined;
  if (!user) {
    res.status(401).json({ error: "That email and password don't match." });
    return;
  }
  const token = await signToken({ sub: user.id, name: user.name, role: user.role }, jwtSecret());
  const body: LoginResponse = { token, user };
  res.json(body);
});
