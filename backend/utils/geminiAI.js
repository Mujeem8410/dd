const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeSymptoms = async (symptoms) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    Analyze these symptoms: "${symptoms}"
    
    Return ONLY the medical specialization needed in this format:
    "specialization: [cardiologist/neurologist/dermatologist/etc]"
    
    Choose from: cardiologist, neurologist, dermatologist, orthopedic, pediatrician, gastroenterologist, psychiatrist, general physician
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    
    const specializationMatch = text.match(/specialization:\s*(\w+)/i);
    return specializationMatch ? specializationMatch[1] : "general physician";
    
  } catch (error) {
    console.error("Gemini API error:", error);
    return "general physician";
  }
};

module.exports = { analyzeSymptoms };