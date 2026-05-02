import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, truncate, disconnect } from "./helpers.js";

describe("auth", () => {
  beforeEach(async () => {
    await truncate();
  });
  afterAll(async () => {
    await disconnect();
  });

  it("registers a business user and returns tokens", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({
        email: "biz@example.com",
        password: "password123",
        name: "Biz Owner",
        role: "BUSINESS",
        companyName: "Acme",
      });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
    expect(res.body.user.role).toBe("BUSINESS");
    expect(res.body.user.companyId).toBeTruthy();
  });

  it("rejects login with wrong credentials", async () => {
    await request(app).post("/api/v1/auth/register").send({
      email: "c@example.com",
      password: "password123",
      name: "Cand",
      role: "CANDIDATE",
    });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "c@example.com", password: "WRONG" });
    expect(res.status).toBe(401);
  });

  it("returns me for authenticated user", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      email: "me@example.com",
      password: "password123",
      name: "Me",
      role: "CANDIDATE",
    });
    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${reg.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("me@example.com");
  });
});
