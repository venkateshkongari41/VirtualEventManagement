const { v4: uuidv4 } = require("uuid");
const db = require("../models/database");

const createEvent = (req, res) => {
  try {
    const { name, description, date, time, location, maxParticipants } =
      req.body;

    // Validation
    if (!name || !description || !date || !time || !location) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user is an organizer
    if (req.user.role !== "organizer") {
      return res
        .status(403)
        .json({ message: "Only organizers can create events" });
    }

    // Create event
    const event = {
      id: uuidv4(),
      name,
      description,
      date,
      time,
      location,
      maxParticipants: maxParticipants || 100,
      organizerId: req.userId,
      participants: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    db.events.push(event);

    res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to create event", error: error.message });
  }
};

const getEvents = (req, res) => {
  try {
    const events = db.events.map((event) => ({
      ...event,
      participantCount: event.participants.length,
    }));

    res.json({
      message: "Events retrieved successfully",
      total: events.length,
      events,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch events", error: error.message });
  }
};

const getEventById = (req, res) => {
  try {
    const { id } = req.params;
    const event = db.events.find((e) => e.id === id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      message: "Event retrieved successfully",
      event: {
        ...event,
        participantCount: event.participants.length,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch event", error: error.message });
  }
};

const updateEvent = (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, date, time, location, maxParticipants } =
      req.body;

    const event = db.events.find((e) => e.id === id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check authorization (only organizer can update their event)
    if (event.organizerId !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only update your own events" });
    }

    // Update event
    if (name) event.name = name;
    if (description) event.description = description;
    if (date) event.date = date;
    if (time) event.time = time;
    if (location) event.location = location;
    if (maxParticipants) event.maxParticipants = maxParticipants;
    event.updatedAt = new Date();

    res.json({
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update event", error: error.message });
  }
};

const deleteEvent = (req, res) => {
  try {
    const { id } = req.params;
    const eventIndex = db.events.findIndex((e) => e.id === id);

    if (eventIndex === -1) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = db.events[eventIndex];

    // Check authorization
    if (event.organizerId !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only delete your own events" });
    }

    db.events.splice(eventIndex, 1);

    // Remove related registrations
    db.registrations = db.registrations.filter((r) => r.eventId !== id);

    res.json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete event", error: error.message });
  }
};

const getMyEvents = (req, res) => {
  try {
    const myEvents = db.events
      .filter((e) => e.organizerId === req.userId)
      .map((event) => ({
        ...event,
        participantCount: event.participants.length,
      }));

    res.json({
      message: "Your events retrieved successfully",
      total: myEvents.length,
      events: myEvents,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch your events", error: error.message });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
};
