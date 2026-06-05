import { jest } from "@jest/globals";
import request from "supertest";
import app from "../app.js";
import sequelize from "../config/database.js";
import { User } from "../models/index.js";
import { ROLES } from "../utils/constants.js";

jest.setTimeout(30000);

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

const validUser = {
  name: "Integration Test User Account",
  email: "tester@example.com",
  password: "Passw0rd@1",
  address: "100 Test Avenue, Test City",
};

describe("Auth API", () => {
  describe("POST /api/auth/register", () => {
    it("registers a new user and returns a token", async () => {
      const res = await request(app).post("/api/auth/register").send(validUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(validUser.email);
      expect(res.body.data.user.role).toBe(ROLES.NORMAL_USER);
      expect(res.body.data.user.password).toBeUndefined();
    });

    it("rejects a short name", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ ...validUser, name: "Too Short", email: "short@example.com" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("rejects a weak password (no special char / uppercase)", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ ...validUser, email: "weak@example.com", password: "password" });

      expect(res.status).toBe(400);
    });

    it("rejects duplicate emails", async () => {
      const res = await request(app).post("/api/auth/register").send(validUser);
      expect(res.status).toBe(409);
    });
  });

  describe("POST /api/auth/login", () => {
    it("logs in with valid credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: validUser.email, password: validUser.password });

      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });

    it("rejects invalid credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: validUser.email, password: "WrongPass@1" });

      expect(res.status).toBe(401);
    });
  });

  describe("Protected routes", () => {
    it("blocks access without a token", async () => {
      const res = await request(app).get("/api/admin/dashboard");
      expect(res.status).toBe(401);
    });

    it("blocks normal users from admin routes", async () => {
      const login = await request(app)
        .post("/api/auth/login")
        .send({ email: validUser.email, password: validUser.password });
      const token = login.body.data.token;

      const res = await request(app)
        .get("/api/admin/dashboard")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(403);
    });

    it("allows admins to access the dashboard", async () => {
      await User.create({
        name: "System Administrator Account",
        email: "admin@example.com",
        password: "Admin@1234",
        address: "1 Admin Way",
        role: ROLES.SYSTEM_ADMIN,
      });

      const login = await request(app)
        .post("/api/auth/login")
        .send({ email: "admin@example.com", password: "Admin@1234" });
      const token = login.body.data.token;

      const res = await request(app)
        .get("/api/admin/dashboard")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("totalUsers");
      expect(res.body.data).toHaveProperty("totalStores");
      expect(res.body.data).toHaveProperty("totalRatings");
    });
  });
});
