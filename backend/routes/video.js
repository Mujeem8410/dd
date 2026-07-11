
const express = require('express');
const router = express.Router();
const VideoSession = require('../models/VideoSession');
const Appointment = require('../models/Appointment');
const auth = require('../middlewares/authMiddleware');

router.post('/create-session', auth, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

   
    const roomId = `docmeet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const videoSession = new VideoSession({
      appointment: appointmentId,
      doctor: appointment.doctor,
      patient: appointment.patient,
      roomId: roomId,
      status: 'scheduled'
    });

    await videoSession.save();

    
    appointment.roomId = roomId;
    await appointment.save();

    res.status(201).json({
      message: 'Video session created successfully',
      roomId: roomId,
      session: videoSession
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/room/:roomId', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ roomId: req.params.roomId })
      .populate('patient', 'name email')
      .populate('doctor', 'name email specialization');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.post('/complete-video-call/:roomId', auth, async (req, res) => {
  try {
    const { duration, notes } = req.body;
    
    const appointment = await Appointment.findOne({ roomId: req.params.roomId });
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.status = 'completed';
    appointment.notes = notes;
    await appointment.save();

    // Update video session
    await VideoSession.findOneAndUpdate(
      { roomId: req.params.roomId },
      {
        status: 'completed',
        endTime: new Date(),
        duration: duration,
        notes: notes
      }
    );

    res.json({ message: 'Video call completed successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if video call can be accessed
router.get('/check-access/:roomId', auth, async (req, res) => {
  try {
    const videoSession = await VideoSession.findOne({ roomId: req.params.roomId })
      .populate('appointment');

    if (!videoSession) {
      return res.status(404).json({ 
        accessible: false,
        message: 'Video session not found' 
      });
    }

    const appointment = videoSession.appointment;
    const currentTime = new Date();
    
    // Parse date and time to create appointment datetime
    const [year, month, day] = appointment.date.split('-').map(Number);
    const [startHours, startMinutes] = appointment.startTime.split(':').map(Number);
    
    // Create appointment time in UTC to match backend
    const appointmentTime = new Date(Date.UTC(year, month - 1, day, startHours, startMinutes, 0));
    
    // Get current time in UTC
    const currentTimeUTC = new Date();
    
    // Calculate difference in minutes
    const timeDiffMs = appointmentTime.getTime() - currentTimeUTC.getTime();
    const timeDiffMinutes = timeDiffMs / (1000 * 60);
    
    console.log(`📅 Appointment: ${appointment.date} ${appointment.startTime}`);
    console.log(`🕐 Current Time: ${currentTimeUTC.toISOString()}`);
    console.log(`⏱️  Time Difference (mins): ${timeDiffMinutes.toFixed(2)}`);
    
    // Can access 10 minutes before to 30 minutes after
    const canAccess = timeDiffMinutes <= 10 && timeDiffMinutes >= -30;
    
    res.json({
      accessible: canAccess,
      appointmentTime: appointment.startTime,
      appointmentDate: appointment.date,
      timeDifference: Math.round(timeDiffMinutes),
      currentTime: currentTimeUTC.toISOString(),
      message: canAccess 
        ? 'You can join the video call' 
        : `Video call will be available 10 minutes before your appointment time (${appointment.date} ${appointment.startTime})`
    });

  } catch (error) {
    console.error('Check-access error:', error);
    res.status(500).json({ 
      accessible: false,
      message: error.message 
    });
  }
});
module.exports = router;