const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not set in the environment");
  }

  try {
    await mongoose.connect(process.env.MONGODB_URL, {
      dbName: process.env.MONGODB_DB || "test"
    });
    console.log(`MongoDB Connected (database: ${mongoose.connection.name})`);
  } catch (error) {
    console.error("MongoDB connection failed.");
    console.error("Check that your Atlas cluster is running, your IP is allowed, and your database credentials are correct.");
    console.error(error.message);
    throw error;
  }
};

module.exports = connectDB;
