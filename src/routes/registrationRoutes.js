const express = require("express");
const {
  registerForEvent,
  unregisterFromEvent,
  getMyRegistrations,
  getEventParticipants,
} = require("../controllers/registrationController");
const { authenticate } = require("../middlewares/auth");

const router = express.Router();

// Protected routes
router.post("/:id/register", authenticate, registerForEvent);
router.delete("/:id/register", authenticate, unregisterFromEvent);
router.get("/my-registrations", authenticate, getMyRegistrations);
router.get("/:id/participants", authenticate, getEventParticipants);

module.exports = router;
