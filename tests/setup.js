const request = require("supertest");
const app = require("../src/app");
const db = require("../src/models/database");

// Helper to clear database
const clearDatabase = () => {
  db.users = [];
  db.events = [];
  db.registrations = [];
};

// Helper to create a test user
const createTestUser = (role = "attendee") => {
  const user = {
    id: `user-${Date.now()}`,
    email: `user${Date.now()}@test.com`,
    password: "hashedPassword123",
    firstName: "Test",
    lastName: "User",
    role,
    createdAt: new Date(),
  };
  db.users.push(user);
  return user;
};

module.exports = {
  request,
  app,
  db,
  clearDatabase,
  createTestUser,
};
