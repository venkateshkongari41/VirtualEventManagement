const { request, app, db, clearDatabase } = require("./setup");

describe("Authentication Endpoints", () => {
  beforeEach(() => {
    clearDatabase();
  });

  describe("POST /auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app).post("/auth/register").send({
        email: "newuser@test.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        role: "attendee",
      });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("User registered successfully");
      expect(response.body.user.email).toBe("newuser@test.com");
      expect(response.body.token).toBeDefined();
    });

    it("should fail registration with missing fields", async () => {
      const response = await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "password123",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("required");
    });

    it("should fail registration with short password", async () => {
      const response = await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "pass",
        firstName: "John",
        lastName: "Doe",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("6 characters");
    });

    it("should fail registration with duplicate email", async () => {
      await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      });

      const response = await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "password456",
        firstName: "Jane",
        lastName: "Smith",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("already exists");
    });
  });

  describe("POST /auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      });
    });

    it("should login successfully with correct credentials", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "test@test.com",
        password: "password123",
      });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Login successful");
      expect(response.body.user.email).toBe("test@test.com");
      expect(response.body.token).toBeDefined();
    });

    it("should fail login with incorrect password", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "test@test.com",
        password: "wrongpassword",
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid");
    });

    it("should fail login with non-existent user", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "nonexistent@test.com",
        password: "password123",
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid");
    });

    it("should fail login with missing credentials", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "test@test.com",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("required");
    });
  });

  describe("GET /auth/profile", () => {
    let token;

    beforeEach(async () => {
      const response = await request(app).post("/auth/register").send({
        email: "test@test.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      });
      token = response.body.token;
    });

    it("should get profile with valid token", async () => {
      const response = await request(app)
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe("test@test.com");
      expect(response.body.user.firstName).toBe("John");
    });

    it("should fail to get profile without token", async () => {
      const response = await request(app).get("/auth/profile");

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("No token");
    });

    it("should fail to get profile with invalid token", async () => {
      const response = await request(app)
        .get("/auth/profile")
        .set("Authorization", "Bearer invalid_token");

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid");
    });
  });
});
