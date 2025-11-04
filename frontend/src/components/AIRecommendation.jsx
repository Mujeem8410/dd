import React, { useState } from "react";
import API from "../utils/api";
import { toast } from "react-toastify";

const AIRecommendation = ({ onDoctorsFound }) => {
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRecommendation = async () => {
    if (!symptoms.trim()) {
      toast.error("Please describe your symptoms");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/chat/ai-recommendation", { symptoms });
      
      setResult(res.data);
      onDoctorsFound(res.data.recommendedDoctors);
      
      toast.success(`Found ${res.data.symptomsCount} ${res.data.specialization} doctors`);
    } catch (err) {
        console.error(err);
      toast.error("Failed to get recommendation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-blue-200 mb-6">
      <h3 className="text-xl font-bold text-blue-700 mb-2">
         Smart Doctor Recommendation
      </h3>
      
      <div className="space-y-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Describe your symptoms:
          </label>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Example: I have fever, headache and cough for 3 days. Also feeling chest pain sometimes..."
            className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="2"
          />
          <p className="text-xs text-gray-500 mt-1">
            💡 Tip: Be specific about your symptoms for better recommendation
          </p>
        </div>

        <button
          onClick={handleRecommendation}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Analyzing Symptoms...
            </>
          ) : (
            "Find Right Doctor"
          )}
        </button>

        {result && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-100 p-2 rounded-full">
                <span className="text-green-600">💡</span>
              </div>
              <div>
                <p className="text-green-800 font-semibold">
                  Recommended: <span className="capitalize text-blue-600">{result.specialization}</span>
                </p>
                <p className="text-green-700 text-sm">{result.reason}</p>
              </div>
            </div>
            <p className="text-green-600 text-sm">
              Found {result.symptomsCount} specialist doctors for you
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIRecommendation;