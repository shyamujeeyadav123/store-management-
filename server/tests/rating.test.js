import { jest } from "@jest/globals";
import request from "supertest";
import app from "../app.js";
import sequelize from "../config/database.js";
import { User, Store } from "../models/index.js";
import { ROLES } from "../utils/constants.js";

jest.setTimeout(30000);

let userToken;
let storeId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const user = await User.create({
    name: "Rating Flow Normal User One",
    email: "ratinguser@example.com",
    password: "Passw0rd@1",
    address: "1 Rating Street",
    role: ROLES.NORMAL_USER,
  });

  const store = await Store.create({
    name: "Test Rating Store",
    email: "ratingstore@example.com",
    address: "2 Store Street",
    owner_id: null,
  });
  storeId = store.id;

  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: "Passw0rd@1" });
  userToken = login.body.data.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe("Ratings API", () => {
  let ratingId;

  it("submits a rating", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ storeId, rating: 4 });

    expect(res.status).toBe(201);
    expect(res.body.data.rating.rating).toBe(4);
    ratingId = res.body.data.rating.id;
  });

  it("prevents rating the same store twice", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ storeId, rating: 5 });

    expect(res.status).toBe(409);
  });

  it("rejects an out-of-range rating", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ storeId, rating: 9 });

    expect(res.status).toBe(400);
  });

  it("updates an existing rating", async () => {
    const res = await request(app)
      .put(`/api/ratings/${ratingId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ rating: 2 });

    expect(res.status).toBe(200);
    expect(res.body.data.rating.rating).toBe(2);
  });

  it("returns stores with average and user rating", async () => {
    const res = await request(app)
      .get("/api/stores")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    const store = res.body.data.stores.find((s) => s.id === storeId);
    expect(store.userRating).toBe(2);
    expect(store.averageRating).toBe(2);
  });
});
