// src/utils/sendSMSAlert.js

const twilio = require('twilio');

const PLATFORM_HELPLINE = '8410140108';

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

exports.sendEmergencySMS = async (lat, lon) => {
    
    const dispatchNumber = process.env.EMERGENCY_DISPATCH_NUMBER || '+918410140108'; 
    
    let locationMessage = "Loc not found. Call immediately.";
    
    if (lat && lon) {
    
        const mapLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
        locationMessage = `View Map: ${mapLink}`;
    }
    

    
    const smsContent = `
🚨 DOCMEET URGENT! 
Help needed.Time:${new Date().toLocaleTimeString().substring(0, 8)}.
${locationMessage} 
    `.trim();

    try {
        const message = await client.messages.create({
            body: smsContent,
            to: dispatchNumber,
            from: process.env.TWILIO_PHONE_NUMBER
        });
        
        console.log(`PRODUCTION SMS DISPATCHED: ${message.sid}. SENT TO: ${dispatchNumber}`);
        
        return { success: true, sid: message.sid };

    } catch (error) {
        console.error("TWILIO SMS DISPATCH FAILED:", error.message);
        return { success: false, error: error.message };
    }
};