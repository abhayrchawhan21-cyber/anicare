/**
 * AniCare AI Vision Assessment Service
 * Real-time vision analysis connecting to:
 * 1. Local PyTorch FastAPI ML Model Backend (http://localhost:8080/predict or http://localhost:8000/predict)
 * 2. Gemini Vision API (if VITE_GEMINI_API_KEY is configured)
 */

export const AI_CONFIG = {
  mlServerUrls: [
    import.meta.env.VITE_ML_SERVER_URL || "http://localhost:8080/predict",
    "http://localhost:8000/predict"
  ],
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY || "",
};

/**
 * Analyzes an image of an injured animal using real ML inference backend
 */
export async function analyzeAnimalImage(imageInput, userNotes = "", customApiKey = "") {
  // 1. Try FastAPI PyTorch ML Server endpoints
  for (const url of AI_CONFIG.mlServerUrls) {
    try {
      const mlResult = await callFastApiMlServer(imageInput, url);
      if (mlResult) return mlResult;
    } catch (err) {
      console.warn(`PyTorch ML server call to ${url} failed:`, err.message);
    }
  }

  // 2. Try Gemini Vision API if key is provided
  const activeGeminiKey = customApiKey || AI_CONFIG.geminiApiKey;
  if (activeGeminiKey) {
    try {
      const geminiResult = await callGeminiVisionApi(imageInput, userNotes, activeGeminiKey);
      return geminiResult;
    } catch (err) {
      console.warn("Gemini Vision API call failed:", err.message);
    }
  }

  // 3. Honest unavailable state if no ML model or API is connected
  return {
    probableCategory: "Classification Unavailable",
    visibleInjuries: userNotes ? [userNotes] : ["Visual examination required"],
    urgencyLevel: "Medium",
    confidenceScore: null,
    analysisMode: "AI assessment unavailable — model not configured.",
    isConfigured: false,
    timestamp: new Date().toISOString(),
    disclaimer: "⚠️ AI assessment unavailable — model not configured. Emergency reports can still be submitted directly to rescuers."
  };
}

/**
 * Call FastAPI PyTorch Inference Backend
 */
async function callFastApiMlServer(imageInput, endpointUrl) {
  let fileBlob;

  if (typeof imageInput === "string" && imageInput.startsWith("data:")) {
    const res = await fetch(imageInput);
    fileBlob = await res.blob();
  } else if (imageInput instanceof File || imageInput instanceof Blob) {
    fileBlob = imageInput;
  } else {
    return null;
  }

  const formData = new FormData();
  formData.append("file", fileBlob, "animal_report.jpg");

  const response = await fetch(endpointUrl, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (errData.detail && errData.detail.validation) {
      const val = errData.detail.validation;
      return {
        is_valid: false,
        validation: val,
        reason_code: val.reason_code,
        validation_message: val.message,
        probableCategory: "Unrecognized Image",
        visibleInjuries: ["Validation failed — no supported animal detected"],
        urgencyLevel: "Urgency assessment unavailable",
        confidenceScore: null,
        analysisMode: "PyTorch AI Image Validation Gate",
        isConfigured: true,
        timestamp: new Date().toISOString(),
        disclaimer: val.message
      };
    }
    throw new Error(errData.detail?.message || errData.detail || `ML Server status ${response.status}`);
  }

  const data = await response.json();
  const val = data.validation || {};
  return {
    is_valid: val.is_valid !== undefined ? val.is_valid : true,
    validation: val,
    reason_code: val.reason_code || null,
    validation_message: val.message || null,
    probableCategory: data.probableCategory || "Street Animal",
    animalDetectionConfidence: data.animalDetectionConfidence || null,
    visibleInjuries: data.visibleInjuries || ["Injury assessment inconclusive"],
    urgencyLevel: data.urgencyLevel || "Urgency assessment unavailable",
    confidenceScore: data.injuryConfidenceScore || null,
    analysisMode: data.analysisMode || "PyTorch ML Vision Model",
    warningMessage: data.warningMessage || null,
    isConfigured: data.isConfigured !== undefined ? data.isConfigured : true,
    timestamp: new Date().toISOString(),
    disclaimer: data.disclaimer || "⚠️ DISCLAIMER: Preliminary computer vision triaging assistance only. Does NOT replace certified veterinary diagnosis."
  };
}

/**
 * Call Gemini Vision API
 */
async function callGeminiVisionApi(imageInput, userNotes, apiKey) {
  let base64Data = "";
  if (typeof imageInput === "string" && imageInput.startsWith("data:")) {
    base64Data = imageInput.split(",")[1];
  } else if (imageInput instanceof File) {
    base64Data = await fileToBase64(imageInput);
    base64Data = base64Data.split(",")[1];
  } else {
    throw new Error("Invalid image format for Gemini API");
  }

  const prompt = `Analyze this image of a street animal for emergency response. 
Citizen notes: "${userNotes}".
Return ONLY valid JSON:
{
  "probableCategory": "string",
  "visibleInjuries": ["array of injury strings"],
  "urgencyLevel": "Low" | "Medium" | "High",
  "confidenceScore": number between 0.50 and 0.99
}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: "image/jpeg", data: base64Data } }
        ]
      }]
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API error (Status ${response.status})`);
  }

  const data = await response.json();
  const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleanedJson = textResponse.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleanedJson);

  return {
    probableCategory: parsed.probableCategory || "Street Animal",
    visibleInjuries: parsed.visibleInjuries || ["Observed physical trauma"],
    urgencyLevel: parsed.urgencyLevel || "Medium",
    confidenceScore: parsed.confidenceScore || 0.90,
    analysisMode: "Live Gemini 1.5 Vision API",
    isConfigured: true,
    timestamp: new Date().toISOString(),
    disclaimer: "⚠️ DISCLAIMER: Preliminary computer vision triaging assistance only. Does NOT replace certified veterinary diagnosis."
  };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}
