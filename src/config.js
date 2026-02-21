// Development configuration for Virtual Event Management API
const config = {
  development: {
    port: 3000,
    jwtSecret: "dev-secret-key-change-in-production",
    jwtExpiration: "7d",
    nodeEnv: "development",
    emailService: {
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    },
  },
  test: {
    port: 3001,
    jwtSecret: "test-secret-key",
    jwtExpiration: "1h",
    nodeEnv: "test",
    emailService: {
      // Mock email service for testing
      mockMode: true,
    },
  },
  production: {
    port: process.env.PORT || 3000,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiration: process.env.JWT_EXPIRATION,
    nodeEnv: "production",
    emailService: {
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    },
  },
};

module.exports = config[process.env.NODE_ENV || "development"];
