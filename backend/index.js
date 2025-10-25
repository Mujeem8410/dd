const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const payment  = require("./routes/paymentRoutes")
const bodyParser = require("body-parser");
const exportController = require("./routes/adminExportRoutes")
const chatRoutes = require("./routes/chatRoutes");  


const morgan = require('morgan');

const app = express();
app.use(cors());
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => res.send('DocMeet API is running...'));


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error(err));

  process.on("uncaughtException", (err) => {
  console.log("Uncaught Exception 💥", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.log("Unhandled Rejection 💥", err);
});


app.use("/api", authRoutes);
app.use("/api/admin/export",exportController)
app.use("/api/chat",chatRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/patient", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment",payment)



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
