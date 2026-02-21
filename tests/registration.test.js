const { request, app, db, clearDatabase } = require("./setup");

describe("Event Registration Endpoints", () => {
  beforeEach(() => {
    clearDatabase();
  });

  describe("POST /events/:id/register", () => {
    let eventId, attendeeToken, organizerToken;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      organizerToken = organizer.body.token;

      const attendee = await request(app).post("/auth/register").send({
        email: "attendee@test.com",
        password: "password123",
        firstName: "Attendee",
        lastName: "User",
        role: "attendee",
      });

      attendeeToken = attendee.body.token;

      const eventResponse = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
          maxParticipants: 2,
        });

      eventId = eventResponse.body.event.id;
    });

    it("should register user for event", async () => {
      const response = await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(201);
      expect(response.body.message).toContain("Successfully registered");
    });

    it("should fail to register twice for same event", async () => {
      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      const response = await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("already registered");
    });

    it("should fail to register without authentication", async () => {
      const response = await request(app).post(`/events/${eventId}/register`);

      expect(response.status).toBe(401);
    });

    it("should fail to register for non-existent event", async () => {
      const response = await request(app)
        .post("/events/non-existent-id/register")
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(404);
    });

    it("should fail to register when event is full", async () => {
      const attendee2 = await request(app).post("/auth/register").send({
        email: "attendee2@test.com",
        password: "password123",
        firstName: "Attendee2",
        lastName: "User",
        role: "attendee",
      });

      const attendee3 = await request(app).post("/auth/register").send({
        email: "attendee3@test.com",
        password: "password123",
        firstName: "Attendee3",
        lastName: "User",
        role: "attendee",
      });

      // Register first attendee
      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      // Register second attendee
      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendee2.body.token}`);

      // Third attendee should fail
      const response = await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendee3.body.token}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("full capacity");
    });
  });

  describe("DELETE /events/:id/register", () => {
    let eventId, attendeeToken;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      const attendee = await request(app).post("/auth/register").send({
        email: "attendee@test.com",
        password: "password123",
        firstName: "Attendee",
        lastName: "User",
        role: "attendee",
      });

      attendeeToken = attendee.body.token;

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

      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);
    });

    it("should unregister from event", async () => {
      const response = await request(app)
        .delete(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain("unregistered");
    });

    it("should fail to unregister if not registered", async () => {
      const newAttendee = await request(app).post("/auth/register").send({
        email: "newattendee@test.com",
        password: "password123",
        firstName: "New",
        lastName: "Attendee",
        role: "attendee",
      });

      const response = await request(app)
        .delete(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${newAttendee.body.token}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("not registered");
    });
  });

  describe("GET /events/my-registrations", () => {
    let attendeeToken, eventId;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      const attendee = await request(app).post("/auth/register").send({
        email: "attendee@test.com",
        password: "password123",
        firstName: "Attendee",
        lastName: "User",
        role: "attendee",
      });

      attendeeToken = attendee.body.token;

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

      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);
    });

    it("should get user registrations", async () => {
      const response = await request(app)
        .get("/events/my-registrations")
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(1);
      expect(response.body.registrations[0].event.name).toBe(
        "Tech Conference 2024",
      );
    });
  });

  describe("GET /events/:id/participants", () => {
    let eventId, organizerToken, attendeeToken;

    beforeEach(async () => {
      const organizer = await request(app).post("/auth/register").send({
        email: "organizer@test.com",
        password: "password123",
        firstName: "Organizer",
        lastName: "User",
        role: "organizer",
      });

      organizerToken = organizer.body.token;

      const attendee = await request(app).post("/auth/register").send({
        email: "attendee@test.com",
        password: "password123",
        firstName: "Attendee",
        lastName: "User",
        role: "attendee",
      });

      attendeeToken = attendee.body.token;

      const eventResponse = await request(app)
        .post("/events")
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({
          name: "Tech Conference 2024",
          description: "Annual tech conference",
          date: "2024-06-15",
          time: "09:00",
          location: "New York",
        });

      eventId = eventResponse.body.event.id;

      await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${attendeeToken}`);
    });

    it("should get event participants as organizer", async () => {
      const response = await request(app)
        .get(`/events/${eventId}/participants`)
        .set("Authorization", `Bearer ${organizerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(1);
      expect(response.body.participants[0].email).toBe("attendee@test.com");
    });

    it("should fail to get participants as non-organizer", async () => {
      const response = await request(app)
        .get(`/events/${eventId}/participants`)
        .set("Authorization", `Bearer ${attendeeToken}`);

      expect(response.status).toBe(403);
    });
  });
});
