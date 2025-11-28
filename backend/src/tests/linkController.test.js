jest.setTimeout(30000);

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../src/app");
const Link = require("../../src/models/Link");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    binary: {
      version: "8.0.0",
    },
    instance: {
      dbName: "jest",
      storageEngine: "wiredTiger",
    }
  });

  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  await Link.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("Link API", () => {
  it("should create a link when valid YouTube URL + poster is given", async () => {
    const res = await request(app)
      .post("/api/links")
      .send({
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        poster: "tester",
      })
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body).toHaveProperty("title");
    expect(res.body).toHaveProperty("thumbnailUrl");
    expect(res.body.poster).toBe("tester");
  });

  it("should fail if poster is missing", async () => {
    const res = await request(app)
      .post("/api/links")
      .send({ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" })
      .expect(400);

    expect(res.body).toEqual({ error: "url and poster required" });
  });

  it("should return paginated results", async () => {
    await Link.insertMany([
      { url: "https://www.youtube.com/watch?v=1", poster: "a", title: "t1", thumbnailUrl: "thumb1" },
      { url: "https://www.youtube.com/watch?v=2", poster: "b", title: "t2", thumbnailUrl: "thumb2" },
      { url: "https://www.youtube.com/watch?v=3", poster: "c", title: "t3", thumbnailUrl: "thumb3" },
    ]);

    const res = await request(app)
      .get("/api/links?page=0&limit=2")
      .expect(200);

    expect(res.body).toHaveLength(2);

    const res2 = await request(app)
      .get("/api/links?page=1&limit=2")
      .expect(200);

    expect(res2.body).toHaveLength(1);
  });
});
