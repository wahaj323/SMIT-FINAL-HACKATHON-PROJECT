import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useReportStore } from "../store/useReportStore";
import { 
  FileText, 
  Sparkles, 
  ArrowLeft, 
  Calendar,
  Building2,
  User,
  Globe,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Trash2
} from "lucide-react";

const ViewReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    currentReport, 
    currentInsight, 
    getReportById, 
    analyzeReport, 
    getReportInsight,
    deleteReport,
    isLoading, 
    isAnalyzing 
  } = useReportStore();

  const [language, setLanguage] = useState("english"); // english or urdu
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      await getReportById(id);
      await getReportInsight(id);
    };
    fetchData();
  }, [id]);

  const handleAnalyze = async () => {
    const insight = await analyzeReport(id);
    // Insight automatically set ho jayega store mein
    // No need to manually fetch again
  };

  const handleDelete = async () => {
    await deleteReport(id);
    navigate("/dashboard");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "normal": return "text-green-600 bg-green-50 border-green-200";
      case "high": return "text-orange-600 bg-orange-50 border-orange-200";
      case "low": return "text-blue-600 bg-blue-50 border-blue-200";
      case "critical": return "text-red-600 bg-red-50 border-red-200";
      case "unknown": return "text-gray-600 bg-gray-50 border-gray-200";
      case "not_applicable": return "text-gray-500 bg-gray-50 border-gray-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "normal": return <CheckCircle className="w-5 h-5" />;
      case "high": return <TrendingUp className="w-5 h-5" />;
      case "low": return <TrendingUp className="w-5 h-5 rotate-180" />;
      case "critical": return <XCircle className="w-5 h-5" />;
      case "unknown": return <AlertCircle className="w-5 h-5" />;
      case "not_applicable": return <AlertCircle className="w-5 h-5" />;
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!currentReport) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">Report not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentReport.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(currentReport.reportDate).toLocaleDateString()}
              </div>
              {currentReport.hospitalName && (
                <div className="flex items-center gap-1">
                  <Building2 className="w-4 h-4" />
                  {currentReport.hospitalName}
                </div>
              )}
              {currentReport.doctorName && (
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {currentReport.doctorName}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Report Preview */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Report Preview</h2>
          
          {currentReport.fileType === "pdf" ? (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <FileText className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">PDF Document</p>
              <a
                href={currentReport.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Open PDF
              </a>
            </div>
          ) : (
            <div className="rounded-lg overflow-hidden border border-gray-200">
              <img
                src={currentReport.fileUrl}
                alt={currentReport.title}
                className="w-full h-auto"
              />
            </div>
          )}

          {currentReport.notes && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
              <p className="text-gray-600">{currentReport.notes}</p>
            </div>
          )}
        </div>

        {/* AI Analysis */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              AI Analysis
            </h2>
            {currentInsight && (
              <button
                onClick={() => setLanguage(language === "english" ? "urdu" : "english")}
                className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Globe className="w-4 h-4" />
                {language === "english" ? "Roman Urdu" : "English"}
              </button>
            )}
          </div>

          {!currentReport.aiAnalyzed ? (
            <div className="text-center py-8">
              <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Report not analyzed yet</p>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Analyzing... Please wait
                  </span>
                ) : (
                  "Analyze with AI"
                )}
              </button>
              {isAnalyzing && (
                <p className="text-sm text-gray-500 mt-3">
                  AI is reading your report... This may take 10-30 seconds
                </p>
              )}
            </div>
          ) : !currentInsight ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
              <p className="text-sm text-gray-500">Loading analysis...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2">Summary</h3>
                <p className="text-blue-800 text-sm leading-relaxed">
                  {language === "english" ? currentInsight.summaryEnglish : currentInsight.summaryUrdu}
                </p>
              </div>

              {/* Key Findings */}
              {currentInsight.keyFindings && currentInsight.keyFindings.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Key Findings</h3>
                  <div className="space-y-2">
                    {currentInsight.keyFindings.map((finding, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${getStatusColor(finding.status)}`}
                      >
                        <div className="flex items-start gap-3">
                          {getStatusIcon(finding.status)}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-medium">{finding.parameter}</p>
                              <span className="text-sm font-semibold">{finding.value}</span>
                            </div>
                            <p className="text-xs opacity-75 mb-1">Normal: {finding.normalRange}</p>
                            {finding.explanation && (
                              <p className="text-sm mt-2">{finding.explanation}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {currentInsight.recommendations && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Recommendations</h3>
                  <ul className="space-y-2">
                    {(language === "english" 
                      ? currentInsight.recommendations.english 
                      : currentInsight.recommendations.urdu
                    ).map((rec, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Doctor Questions */}
              {currentInsight.doctorQuestions && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Questions for Doctor</h3>
                  <ul className="space-y-2">
                    {(language === "english" 
                      ? currentInsight.doctorQuestions.english 
                      : currentInsight.doctorQuestions.urdu
                    ).map((question, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{question}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800">
                  ⚠️ {currentInsight.disclaimer}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Report?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this report? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewReport;