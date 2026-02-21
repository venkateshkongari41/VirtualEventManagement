const { request, app, db, clearDatabase, createTestUser } = require("./setup");
const { generateToken } = require("../src/utils/jwt");

describe("Event Management Endpoints", () => {
  beforeEach(() => {
    clearDatabase();
  });

  describe("POST /events", () => {
    let token;

    beforeEach(async () => {
      const response = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });
      token = response.body.token;
    });

    it("should create event as organizer", async () => {
      const response = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
          maxParticipants: 500,
        });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("Event created successfully");
      expect(response.body.event.name).toBe("Tech Conference 2024");
      expect(response.body.event.participants).toEqual([]);
    });

    it("should fail to create event without required fields", async () => {
      const response = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Tech Conference 2024",
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("required");
    });

    it("should fail to create event as non-organizer", async () => {
      const attendeeResponse = await request(app).post("/auth/register").send({
        email: "attendee@test.com",
        password: "password123",
        firstName: "Attendee",
        lastName: "User",
        role: "attendee",
      });

      const response = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${attendeeResponse.body.token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain("organizers");
    });

    it("should fail to create event without authentication", async () => {
      const response = await request(app).post("/events").send({
        name: "Tech Conference 2024",
        description: "Annual tech conference",
        date: "2024-06-15",
        time: "09:00",
        location: "New York",
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /events", () => {
    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${organizer.body.token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });
    });

    it("should get all events", async () => {
      const response = await request(app).get("/events");

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Events retrieved successfully");
      expect(response.body.events.length).toBe(1);
      expect(response.body.events[0].name).toBe("Tech Conference 2024");
    });
  });

  describe("GET /events/:id", () => {
    let eventId;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      const eventResponse = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${organizer.body.token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });

      eventId = eventResponse.body.event.id;
    });

    it("should get event by ID", async () => {
      const response = await request(app).get(`/events/${eventId}`);

      expect(response.status).toBe(200);
      expect(response.body.event.name).toBe("Tech Conference 2024");
    });

    it("should return 404 for non-existent event", async () => {
      const response = await request(app).get("/events/non-existent-id");

      expect(response.status).toBe(404);
      expect(response.body.message).toContain("not found");
    });
  });

  describe("PUT /events/:id", () => {
    let eventId, token;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      token = organizer.body.token;

      const eventResponse = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });

      eventId = eventResponse.body.event.id;
    });

    it("should update event", async () => {
      const response = await request(app)
        .put(`/events/${eventId}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Updated Tech Conference",
          description: "Updated description",
        });

      expect(response.status).toBe(200);
      expect(response.body.event.name).toBe("Updated Tech Conference");
      expect(response.body.event.description).toBe("Updated description");
    });

    it("should fail to update non-existent event", async () => {
      const response = await request(app)
        .put("/events/non-existent-id")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Updated Name",
        });

      expect(response.status).toBe(404);
    });
  });

  describe("DELETE /events/:id", () => {
    let eventId, token;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      token = organizer.body.token;

      const eventResponse = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });

      eventId = eventResponse.body.event.id;
    });

    it("should delete event", async () => {
      const response = await request(app)
        .delete(`/events/${eventId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain("deleted");
    });

    it("should fail to delete non-existent event", async () => {
      const response = await request(app)
        .delete("/events/non-existent-id")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
    });
  });

  describe("GET /events/user/my-events", () => {
    let token;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      token = organizer.body.token;

      await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });
    });

    it("should get user events", async () => {
      const response = await request(app)
        .get("/events/user/my-events")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(1);
      expect(response.body.events[0].name).toBe("Tech Conference 2024");
    });
  });
});
