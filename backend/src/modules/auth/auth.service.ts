import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "../../prisma.js";
import { HttpError } from "../../middleware/error.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../services/tokens.js";
import type { RegisterInput, LoginInput } from "../../../../shared/types/index.js";
import { env } from "../../env.js";

const BCRYPT_COST = 12;

const parseTtlToMs = (ttl: string): number => {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const n = Number(match[1]);
  const unit = match[2];
  const map: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return n * map[unit];
};

const hashToken = (token: string): string =>
  crypto.createHash("sha256").update(token).digest("hex");

const avatarFromName = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

export const registerUser = async (input: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new HttpError(409, "Email already registered");

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  const companyId =
    input.role === "BUSINESS"
      ? (
          await prisma.company.create({
            data: { name: input.companyName ?? `${input.name}'s Company` },
          })
        ).id
      : null;

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: input.role,
      name: input.name,
      avatar: avatarFromName(input.name),
      companyId,
      candidate:
        input.role === "CANDIDATE"
          ? { create: { experience: 0, skills: [] } }
          : undefined,
    },
  });

  return issueTokens(user);
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new HttpError(401, "Invalid credentials");
  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) throw new HttpError(401, "Invalid credentials");
  return issueTokens(user);
};

export const refreshSession = async (refreshToken: string) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new HttpError(401, "Invalid refresh token");
  }
  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
  });
  if (!record || record.revokedAt || record.expiresAt < new Date() || record.userId !== payload.sub) {
    throw new HttpError(401, "Refresh token no longer valid");
  }
  await prisma.refreshToken.update({
    where: { id: record.id },
    data: { revokedAt: new Date() },
  });
  const user = await prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });
  return issueTokens(user);
};

const issueTokens = async (user: {
  id: string;
  email: string;
  role: "BUSINESS" | "CANDIDATE" | "ADMIN";
  companyId: string | null;
  name: string;
  avatar: string | null;
}) => {
  const tokenId = crypto.randomUUID();
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    companyId: user.companyId,
  });
  const refreshToken = signRefreshToken({ sub: user.id, tokenId });
  const expiresAt = new Date(Date.now() + parseTtlToMs(env.JWT_REFRESH_TTL));

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
      name: user.name,
      avatar: user.avatar,
    },
  };
};
