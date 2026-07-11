const { GoogleGenerativeAI } = require("@google/generative-ai");
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const verifyToken = require("../middlewares/authMiddleware");
const ChatHistory = require("../models/chatHistory");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const buildFallbackResponse = (userMessage = "") => {
  const lowerMessage = userMessage.toLowerCase();
  const isHindi = /[\u0900-\u097F]/.test(userMessage);

  if (lowerMessage.includes("fever")) {
    return isHindi
      ? "बुखार होने पर आराम करें, खूब पानी पिएं, और पैरासिटामोल ले सकते हैं। अगर बुखार 3 दिन से ज़्यादा रहे तो डॉक्टर से सलाह लें।"
      : "For fever, get plenty of rest, drink fluids, and you can take paracetamol. If fever persists more than 3 days, consult a doctor.";
  }

  if (lowerMessage.includes("headache")) {
    return isHindi
      ? "सिर दर्द के लिए आराम करें, कम रोशनी में बैठें, और पैरासिटामोल ले सकते हैं। अगर दर्द बना रहे तो डॉक्टर से मिलें।"
      : "For headache, rest in a dark room, stay hydrated, and you can take paracetamol. If pain persists, see a doctor.";
  }

  return isHindi
    ? "नमस्ते! मैं आपकी स्वास्थ्य संबंधी जानकारी के लिए यहां हूँ। कृपया अपने लक्षण बताएं।"
    : "Hello! I'm here to help with health information. Please describe your symptoms.";
};

const mapHistoryForClient = (history = []) =>
  history
    .map((item) => {
      const text = item.parts?.[0]?.text;

      if (!text) {
        return null;
      }

      return {
        text,
        sender: item.role === "model" ? "ai" : "user",
        timestamp: item.createdAt || null,
      };
    })
    .filter(Boolean);

router.get("/history", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const chatDoc = await ChatHistory.findOne({ userId });

    return res.json({
      history: mapHistoryForClient(chatDoc?.history || []),
    });
  } catch (err) {
    console.error("Chat history fetch error:", err);
    return res.status(500).json({ message: "Failed to fetch chat history" });
  }
});

router.post("/ai-chat", verifyToken, async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    let chatDoc = await ChatHistory.findOne({ userId });

    if (!chatDoc) {
      chatDoc = new ChatHistory({ userId, history: [] });
    }

    const currentHistory = chatDoc.history.map((item) => item.toObject());
    const systemInstruction =
      "You are a friendly health assistant. Provide helpful, empathetic, and concise health responses. Always maintain context from the previous messages.";

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction,
    });

    const chat = model.startChat({
      history: currentHistory,
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    chatDoc.history.push(
      { role: "user", parts: [{ text: message }], createdAt: new Date() },
      { role: "model", parts: [{ text }], createdAt: new Date() }
    );
    await chatDoc.save();

    return res.json({
      response: text,
      message: "AI response generated successfully",
    });
  } catch (err) {
    console.error("AI chat error:", err);

    try {
      const userId = req.user.id;
      const userMessage = req.body.message || "";
      const fallbackText = buildFallbackResponse(userMessage);
      let chatDoc = await ChatHistory.findOne({ userId });

      if (!chatDoc) {
        chatDoc = new ChatHistory({ userId, history: [] });
      }

      chatDoc.history.push(
        { role: "user", parts: [{ text: userMessage }], createdAt: new Date() },
        { role: "model", parts: [{ text: fallbackText }], createdAt: new Date() }
      );
      await chatDoc.save();

      return res.json({
        response: fallbackText,
        message: "Fallback health advice provided",
      });
    } catch (saveErr) {
      console.error("Fallback chat save error:", saveErr);
      return res.status(500).json({ message: "Failed to generate AI response" });
    }
  }
});

router.post("/ai-recommendation", async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms) {
      return res.status(400).json({ message: "Symptoms are required" });
    }

    const symptomLower = symptoms.toLowerCase();
    let specialization = "general physician";
    let reason = "";

    if (
      symptomLower.includes("heart") ||
      symptomLower.includes("chest") ||
      symptomLower.includes("bp") ||
      symptomLower.includes("blood pressure")
    ) {
      specialization = "cardiologist";
      reason = "Heart or chest related symptoms detected";
    } else if (
      symptomLower.includes("head") ||
      symptomLower.includes("brain") ||
      symptomLower.includes("memory") ||
      symptomLower.includes("migraine")
    ) {
      specialization = "neurologist";
      reason = "Neurological symptoms detected";
    } else if (
      symptomLower.includes("skin") ||
      symptomLower.includes("rash") ||
      symptomLower.includes("acne") ||
      symptomLower.includes("allergy")
    ) {
      specialization = "dermatologist";
      reason = "Skin related symptoms detected";
    } else if (
      symptomLower.includes("bone") ||
      symptomLower.includes("joint") ||
      symptomLower.includes("pain") ||
      symptomLower.includes("fracture")
    ) {
      specialization = "orthopedic";
      reason = "Bone or joint pain detected";
    } else if (
      symptomLower.includes("child") ||
      symptomLower.includes("baby") ||
      symptomLower.includes("pediatric")
    ) {
      specialization = "pediatrician";
      reason = "Child related health concern";
    } else if (
      symptomLower.includes("stomach") ||
      symptomLower.includes("digestion") ||
      symptomLower.includes("food") ||
      symptomLower.includes("constipation")
    ) {
      specialization = "gastroenterologist";
      reason = "Digestive system symptoms detected";
    } else if (
      symptomLower.includes("eye") ||
      symptomLower.includes("vision") ||
      symptomLower.includes("redness")
    ) {
      specialization = "ophthalmologist";
      reason = "Eye related symptoms detected";
    } else if (
      symptomLower.includes("ear") ||
      symptomLower.includes("nose") ||
      symptomLower.includes("throat") ||
      symptomLower.includes("sinus")
    ) {
      specialization = "ent";
      reason = "ENT related symptoms detected";
    } else if (
      symptomLower.includes("anxiety") ||
      symptomLower.includes("depression") ||
      symptomLower.includes("stress") ||
      symptomLower.includes("mental")
    ) {
      specialization = "psychiatrist";
      reason = "Mental health concerns detected";
    } else {
      reason = "General symptoms - recommending physician";
    }

    const recommendedDoctors = await User.find({
      role: "doctor",
      specialization: new RegExp(specialization, "i"),
      isApproved: true,
    }).select(
      "name specialization profileImage rating experience education availability clinicName clinicAddress city consultationFee"
    );

    console.log(`Found ${recommendedDoctors.length} ${specialization} doctors`);

    return res.json({
      specialization,
      recommendedDoctors,
      reason,
      message: `Based on your symptoms, we recommend ${specialization}`,
      symptomsCount: recommendedDoctors.length,
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    return res.status(500).json({ message: "Error getting recommendation" });
  }
});

module.exports = router;
