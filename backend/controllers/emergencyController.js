const { sendEmergencySMS } = require('../utils/sendSMSAlert');
const EmergencyLog = require('../models/emergencyLog'); 

exports.logEmergencyAlert = async (req, res) => {
    const { type, latitude, longitude } = req.body; 
    const ipAddress = req.ip; 
     console.log("ipAdress",ipAddress)
    let newLog = null;
    let smsSuccess = false;

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const isLocationValid = !isNaN(lat) && !isNaN(lon);

    
    try {
        newLog = await EmergencyLog.create({
            type: type || 'UrgentHelpNeeded',
            location: isLocationValid ? { lat: lat, lon: lon } : null,
            ip: ipAddress,
            timestamp: new Date(),
        });
        console.log(`[DB Log] New emergency entry created: ${newLog._id}`);
        
    } catch (dbError) {
        console.error("CRITICAL: Failed to save emergency log to DB:", dbError.message);
    }

    
    try {
        const smsResult = await sendEmergencySMS(
            isLocationValid ? lat : null, 
            isLocationValid ? lon : null
        );
        smsSuccess = smsResult.success;
        if (!smsSuccess) {
            console.warn(`SMS Dispatch failed, but platform continues. Error: ${smsResult.error}`);
        }
    } catch (smsError) {
        console.error("SMS Dispatch Failed (Unhandled Error):", smsError.message);
    }
    
    
    if (!newLog && !smsSuccess) {
        return res.status(500).json({ 
            message: "Critical error: Alert failed to log and dispatch. Check server logs.",
            logAttempted: true 
        });
    }

    res.status(200).json({ 
        message: "Emergency alert sent and logged successfully.",
        logId: newLog?._id,
        smsSent: smsSuccess
    });

    // Emit notification
    global.io.emit('notification', { 
      message: `Emergency alert triggered: ${type || 'UrgentHelpNeeded'}`, 
      type: 'error' 
    });
};