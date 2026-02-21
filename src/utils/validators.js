// Validation utilities for input validation

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidDate = (dateString) => {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

const isValidTime = (timeString) => {
  const timeRegex = /^\d{2}:\d{2}$/;
  if (!timeRegex.test(timeString)) return false;
  const [hours, minutes] = timeString.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
};

const isValidPassword = (password) => {
  return password && password.length >= 6;
};

const isValidName = (name) => {
  return name && name.trim().length > 0;
};

module.exports = {
  isValidEmail,
  isValidDate,
  isValidTime,
  isValidPassword,
  isValidName,
};
