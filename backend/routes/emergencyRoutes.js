
const express = require('express');
const router = express.Router();
const { logEmergencyAlert } = require('../controllers/emergencyController');


router.post('/alert', logEmergencyAlert); 

module.exports = router;