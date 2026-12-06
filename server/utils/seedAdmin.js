const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

dotenv.config();

const parseArgs = () => {
  const args = process.argv.slice(2);
  const values = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (!arg.startsWith("--")) {
      continue;
    }

    const key = arg.slice(2);
    const value = args[index + 1];

    if (value && !value.startsWith("--")) {
      values[key] = value;
      index += 1;
    }
  }

  return values;
};

const connect = async () => {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not set in the environment");
  }

  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.MONGODB_DB || "test"
  });
};

const main = async () => {
  const args = parseArgs();
  const name = args.name || process.env.ADMIN_NAME || "Admin User";
  const username = (args.username || process.env.ADMIN_USERNAME || "").trim().toLowerCase();
  const email = (args.email || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = args.password || process.env.ADMIN_PASSWORD || "";

  if (!username || !email || !password) {
    throw new Error(
      "Provide --username, --email, and --password, or set ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD in your environment"
    );
  }

  if (password.length < 6) {
    throw new Error("Admin password must be at least 6 characters");
  }

  await connect();

  const hashedPassword = await bcrypt.hash(password, 10);
  let user = await User.findOne({
    $or: [{ email }, { username }]
  });

  if (user) {
    user.name = name;
    user.username = username;
    user.email = email;
    user.password = hashedPassword;
    user.isAdmin = true;
    await user.save();
    console.log(`Updated existing admin user: ${user.email}`);
  } else {
    user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      isAdmin: true
    });
    console.log(`Created admin user: ${user.email}`);
  }
};

main()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
