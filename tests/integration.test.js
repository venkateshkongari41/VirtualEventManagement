const { request, app, db, clearDatabase } = require("./setup");

describe("Integration Tests - Complete User Flow", () => {
  beforeEach(() => {
    clearDatabase();
  });

  it("should complete full workflow: register, create event, register for event, view participants", async () => {
    // 1. Register as organizer
    const organizerRes = await request(app).post("/auth/register").send({
      email: "organizer@test.com",
      password: "password123",
      firstName: "Event",
      lastName: "Organizer",
      role: "organizer",
    });

    expect(organizerRes.status).toBe(201);
    const organizerToken = organizerRes.body.token;
    const organizerId = organizerRes.body.user.id;

    // 2. Register as attendee
    const attendeeRes = await request(app).post("/auth/register").send({
      email: "attendee@test.com",
      password: "password123",
      firstName: "Event",
      lastName: "Attendee",
      role: "attendee",
    });

    expect(attendeeRes.status).toBe(201);
    const attendeeToken = attendeeRes.body.token;
    const attendeeId = attendeeRes.body.user.id;

    // 3. Organizer creates event
    const eventRes = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        name: "Web Development Workshop",
        description: "Learn modern web development",
        date: "2024-03-20",
        time: "14:00",
        location: "Tech Hub",
        maxParticipants: 50,
      });

    expect(eventRes.status).toBe(201);
    const eventId = eventRes.body.event.id;

    // 4. Attendee registers for event
    const registerRes = await request(app)
      .post(`/events/${eventId}/register`)
      .set("Authorization", `Bearer ${attendeeToken}`);

    expect(registerRes.status).toBe(201);

    // 5. Organizer views participants
    const participantsRes = await request(app)
      .get(`/events/${eventId}/participants`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(participantsRes.status).toBe(200);
    expect(participantsRes.body.total).toBe(1);
    expect(participantsRes.body.participants[0].email).toBe(
      "attendee@test.com",
    );

    // 6. Attendee views their registrations
    const myRegistrationsRes = await request(app)
      .get("/events/my-registrations")
      .set("Authorization", `Bearer ${attendeeToken}`);

    expect(myRegistrationsRes.status).toBe(200);
    expect(myRegistrationsRes.body.total).toBe(1);
    expect(myRegistrationsRes.body.registrations[0].event.name).toBe(
      "Web Development Workshop",
    );

    // 7. Attendee unregisters
    const unregisterRes = await request(app)
      .delete(`/events/${eventId}/register`)
      .set("Authorization", `Bearer ${attendeeToken}`);

    expect(unregisterRes.status).toBe(200);

    // 8. Verify unregistration
    const emptyParticipantsRes = await request(app)
      .get(`/events/${eventId}/participants`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(emptyParticipantsRes.status).toBe(200);
    expect(emptyParticipantsRes.body.total).toBe(0);
  });

  it("should handle multiple attendees registering for same event", async () => {
    // Register organizer
    const organizerRes = await request(app).post("/auth/register").send({
      email: "organizer@test.com",
      password: "password123",
      firstName: "Event",
      lastName: "Organizer",
      role: "organizer",
    });

    const organizerToken = organizerRes.body.token;

    // Create event
    const eventRes = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        name: "Webinar",
        description: "Informative webinar",
        date: "2024-03-25",
        time: "10:00",
        location: "Online",
        maxParticipants: 100,
      });

    const eventId = eventRes.body.event.id;

    // Register 5 attendees
    const tokens = [];
    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post("/auth/register")
        .send({
          email: `attendee${i}@test.com`,
          password: "password123",
          firstName: "Attendee",
          lastName: `${i}`,
          role: "attendee",
        });
      tokens.push(res.body.token);
    }

    // All attendees register for event
    for (let token of tokens) {
      const res = await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(201);
    }

    // Verify all are registered
    const participantsRes = await request(app)
      .get(`/events/${eventId}/participants`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(participantsRes.status).toBe(200);
    expect(participantsRes.body.total).toBe(5);
  });

  it("should prevent event capacity overflow", async () => {
    // Register organizer
    const organizerRes = await request(app).post("/auth/register").send({
      email: "organizer@test.com",
      password: "password123",
      firstName: "Event",
      lastName: "Organizer",
      role: "organizer",
    });

    const organizerToken = organizerRes.body.token;

    // Create event with small capacity
    const eventRes = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        name: "Limited Event",
        description: "Small event",
        date: "2024-03-30",
        time: "15:00",
        location: "Room 101",
        maxParticipants: 2,
      });

    const eventId = eventRes.body.event.id;

    // Register 3 attendees
    const tokens = [];
    for (let i = 0; i < 3; i++) {
      const res = await request(app)
        .post("/auth/register")
        .send({
          email: `attendee${i}@test.com`,
          password: "password123",
          firstName: "Attendee",
          lastName: `${i}`,
          role: "attendee",
        });
      tokens.push(res.body.token);
    }

    // First two should succeed
    for (let i = 0; i < 2; i++) {
      const res = await request(app)
        .post(`/events/${eventId}/register`)
        .set("Authorization", `Bearer ${tokens[i]}`);
      expect(res.status).toBe(201);
    }

    // Third should fail due to capacity
    const failRes = await request(app)
      .post(`/events/${eventId}/register`)
      .set("Authorization", `Bearer ${tokens[2]}`);

    expect(failRes.status).toBe(400);
    expect(failRes.body.message).toContain("full capacity");
  });

  it("should handle authorization properly", async () => {
    // Organizer 1 creates event
    const org1Res = await request(app).post("/auth/register").send({
      email: "org1@test.com",
      password: "password123",
      firstName: "Org",
      lastName: "1",
      role: "organizer",
    });

    const org1Token = org1Res.body.token;

    // Organizer 2
    const org2Res = await request(app).post("/auth/register").send({
      email: "org2@test.com",
      password: "password123",
      firstName: "Org",
      lastName: "2",
      role: "organizer",
    });

    const org2Token = org2Res.body.token;

    // Org1 creates event
    const eventRes = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${org1Token}`)
      .send({
        name: "Org1 Event",
        description: "Event by org1",
        date: "2024-04-01",
        time: "09:00",
        location: "Office",
        maxParticipants: 50,
      });

    const eventId = eventRes.body.event.id;

    // Org2 should not be able to update org1's event
    const updateRes = await request(app)
      .put(`/events/${eventId}`)
      .set("Authorization", `Bearer ${org2Token}`)
      .send({
        name: "Modified Name",
      });

    expect(updateRes.status).toBe(403);
    expect(updateRes.body.message).toContain("own events");
  });
});
