const { v4: uuidv4 } = require("uuid");
const { sendEventRegistrationEmail } = require("../utils/emailService");
const db = require("../models/database");

const registerForEvent = async (req, res) => {
  try {
    const { id: eventId } = req.params;
    const userId = req.userId;

    // Find event
    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is already registered
    if (event.participants.includes(userId)) {
      return res
        .status(400)
        .json({ message: "You are already registered for this event" });
    }

    // Check if event is full
    if (event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ message: "Event is at full capacity" });
    }

    // Register user
    event.participants.push(userId);

    // Create registration record
    const registration = {
      id: uuidv4(),
      userId,
      eventId,
      registeredAt: new Date(),
      status: "confirmed",
    };

    db.registrations.push(registration);

    // Send confirmation email
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      await sendEventRegistrationEmail(user.email, user.firstName, event.name);
    }

    res.status(201).json({
      message: "Successfully registered for the event",
      registration,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to register for event", error: error.message });
  }
};

const unregisterFromEvent = (req, res) => {
  try {
    const { id: eventId } = req.params;
    const userId = req.userId;

    // Find event
    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is registered
    const participantIndex = event.participants.indexOf(userId);
    if (participantIndex === -1) {
      return res
        .status(400)
        .json({ message: "You are not registered for this event" });
    }

    // Remove from participants
    event.participants.splice(participantIndex, 1);

    // Remove registration record
    db.registrations = db.registrations.filter(
      (r) => !(r.userId === userId && r.eventId === eventId),
    );

    res.json({
      message: "Successfully unregistered from the event",
    });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Failed to unregister from event",
        error: error.message,
      });
  }
};

const getMyRegistrations = (req, res) => {
  try {
    const userId = req.userId;

    const registrations = db.registrations
      .filter((r) => r.userId === userId)
      .map((registration) => {
        const event = db.events.find((e) => e.id === registration.eventId);
        return {
          ...registration,
          event: event
            ? {
                id: event.id,
                name: event.name,
                date: event.date,
                time: event.time,
                location: event.location,
                description: event.description,
              }
            : null,
        };
      });

    res.json({
      message: "Your registrations retrieved successfully",
      total: registrations.length,
      registrations,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Failed to fetch your registrations",
        error: error.message,
      });
  }
};

const getEventParticipants = (req, res) => {
  try {
    const { id: eventId } = req.params;

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check authorization (only event organizer can view participants)
    if (event.organizerId !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only view participants of your own events" });
    }

    const participants = event.participants.map((userId) => {
      const user = db.users.find((u) => u.id === userId);
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    });

    res.json({
      message: "Event participants retrieved successfully",
      total: participants.length,
      participants,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch participants", error: error.message });
  }
};

module.exports = {
  registerForEvent,
  unregisterFromEvent,
  getMyRegistrations,
  getEventParticipants,
};
