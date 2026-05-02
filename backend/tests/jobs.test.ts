import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, truncate, disconnect } from "./helpers.js";

const registerBiz = async (email: string, company: string) => {
  const res = await request(app).post("/api/v1/auth/register").send({
    email,
    password: "password123",
    name: "Owner",
    role: "BUSINESS",
    companyName: company,
  });
  return res.body as { accessToken: string; user: { companyId: string } };
};

describe("jobs authorization", () => {
  beforeEach(async () => {
    await truncate();
  });
  afterAll(async () => {
    await disconnect();
  });

  it("lets a business create and list their own jobs", async () => {
    const biz = await registerBiz("owner@acme.com", "Acme");
    const createRes = await request(app)
      .post("/api/v1/jobs")
      .set("Authorization", `Bearer ${biz.accessToken}`)
      .send({
        title: "Frontend Developer",
        description: "React role",
        skills: ["React", "TS"],
      });
    expect(createRes.status).toBe(201);
    const listRes = await request(app)
      .get("/api/v1/jobs")
      .set("Authorization", `Bearer ${biz.accessToken}`);
    expect(listRes.body.jobs).toHaveLength(1);
    expect(listRes.body.jobs[0].title).toBe("Frontend Developer");
  });

  it("blocks another business from editing a foreign job", async () => {
    const owner = await registerBiz("owner2@acme.com", "Acme");
    const intruder = await registerBiz("intruder@other.com", "Other");

    const created = await request(app)
      .post("/api/v1/jobs")
      .set("Authorization", `Bearer ${owner.accessToken}`)
      .send({ title: "Backend Engineer", description: "Node role", skills: ["Node"] });

    const jobId = created.body.job.id as string;

    const res = await request(app)
      .patch(`/api/v1/jobs/${jobId}`)
      .set("Authorization", `Bearer ${intruder.accessToken}`)
      .send({ title: "Hacked" });
    expect(res.status).toBe(403);
  });

  it("rejects unauthenticated job creation", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .send({ title: "x", description: "y", skills: [] });
    expect(res.status).toBe(401);
  });
});
