// tools/createAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  await mongoose.connect("mongodb+srv://AdminMujeem:Mujeem8410@cluster0.hxx95ji.mongodb.net/");

  const hashedPassword = await bcrypt.hash("Mujeem@$$8410", 10);

  const admin = new User({
    name: "Saiftech",
    email: "saiftech@gmail.com",
    password: hashedPassword,
    role: "admin",
  });

  await admin.save();
  console.log("Admin created");
  process.exit();
};

createAdmin();
