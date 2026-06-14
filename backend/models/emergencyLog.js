const mongoose = require('mongoose');

const EmergencyLogSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['UrgentHelpNeeded', 'ConfirmedCall', 'UrgentNotLifeThreatening'],
        default: 'UrgentHelpNeeded',
    },
    location: {
        type: {
            lat: { type: Number },
            lon: { type: Number },
        },
        required: false,
    },
    ip: {
        type: String,
        required: false,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const EmergencyLog = mongoose.model('EmergencyLog', EmergencyLogSchema);

module.exports = EmergencyLog;