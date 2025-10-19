// controllers/aiController.js
import ai, { modelName } from "../config/gemini.js";
import { generateMedicalReportPrompt } from "../utils/geminiPrompts.js";
import AiInsight from "../models/AiInsight.js";
import Report from "../models/Report.js";
import axios from "axios";

export const analyzeReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const userId = req.user._id;

    // 1️⃣ Fetch report from DB
    const report = await Report.findOne({ _id: reportId, user: userId });
    if (!report) return res.status(404).json({ message: "Report not found" });

    // 2️⃣ Check if already analyzed
    const existingInsight = await AiInsight.findOne({ report: reportId });
    if (existingInsight)
      return res.json({ message: "Report already analyzed", insight: existingInsight });

    // 3️⃣ Download report file
    const fileResponse = await axios.get(report.fileUrl, { responseType: "arraybuffer" });
    const base64File = Buffer.from(fileResponse.data).toString("base64");

    // 4️⃣ Determine MIME type
    const mimeMap = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };
    const mimeType = mimeMap[report.fileType.toLowerCase()] || "image/jpeg";

    const filePart = { inlineData: { data: base64File, mimeType } };

    // 5️⃣ Generate prompt
    const prompt = generateMedicalReportPrompt(report.reportType);

    // 6️⃣ Call Gemini API (latest SDK method)
    let aiResponseText;
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [prompt, filePart],
      });
      aiResponseText = response.text; // ✅ latest SDK property
    } catch (aiError) {
      console.error("❌ Gemini API Error:", aiError);
      return res.status(500).json({ message: "Gemini API request failed", error: aiError.message });
    }

    // 7️⃣ Clean response and parse JSON
    const cleanText = aiResponseText.replace(/```json\n?|```\n?/g, "").trim();
    let analysisData;
    try {
      analysisData = JSON.parse(cleanText);
    } catch (parseError) {
      console.error("❌ JSON Parse Error:", parseError);
      return res.status(500).json({
        message: "Failed to parse AI response",
        error: parseError.message,
        rawResponse: cleanText.substring(0, 500),
      });
    }

    // 8️⃣ Sanitize keyFindings
    if (analysisData.keyFindings?.length) {
      const validStatuses = ["normal", "high", "low", "critical", "unknown", "not_applicable"];
      analysisData.keyFindings = analysisData.keyFindings.map((finding) => {
        let status = finding.status?.toLowerCase().replace(/\s+/g, "_") || "normal";
        if (!validStatuses.includes(status)) status = "normal";
        return { ...finding, status };
      });
    }

    // 9️⃣ Save AI Insight to MongoDB
    const aiInsight = await AiInsight.create({
      report: reportId,
      user: userId,
      summaryEnglish: analysisData.summaryEnglish || "Analysis completed",
      summaryUrdu: analysisData.summaryUrdu || "Tahleel mukammal ho gayi",
      keyFindings: analysisData.keyFindings || [],
      recommendations: analysisData.recommendations || { english: [], urdu: [] },
      doctorQuestions: analysisData.doctorQuestions || { english: [], urdu: [] },
      suggestions: analysisData.suggestions || { foods: [], lifestyle: [], precautions: [] },
      healthScore: analysisData.healthScore || 70,
    });

    //  🔟 Mark report as analyzed
    report.aiAnalyzed = true;
    await report.save();

    res.json({ message: "Report analyzed successfully", insight: aiInsight });
  } catch (error) {
    console.error("❌ Analysis error:", error);
    res.status(500).json({ message: "Failed to analyze report", error: error.message });
  }
};

// ✅ Fetch single report insight
export const getReportInsight = async (req, res) => {
  try {
    const { reportId } = req.params;
    const userId = req.user._id;

    const insight = await AiInsight.findOne({ report: reportId, user: userId }).populate("report");
    if (!insight) return res.status(404).json({ message: "Analysis not found for this report" });

    res.json(insight);
  } catch (error) {
    console.error("❌ Get insight error:", error);
    res.status(500).json({ message: "Failed to get analysis", error: error.message });
  }
};

// ✅ Fetch all insights for user
export const getAllInsights = async (req, res) => {
  try {
    const userId = req.user._id;
    const insights = await AiInsight.find({ user: userId }).populate("report").sort({ createdAt: -1 });
    res.json(insights);
  } catch (error) {
    console.error("❌ Get all insights error:", error);
    res.status(500).json({ message: "Failed to get insights", error: error.message });
  }
};
