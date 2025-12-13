import request from "supertest";
import app from "../app.js";

describe("API observations", () => {
  test("GET /observations renvoie du JSON", async () => {
    const res = await request(app)
      .get("/observations")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    expect(Array.isArray(res.body)).toBe(true);
  });
});





