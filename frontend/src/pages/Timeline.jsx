import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useReportStore } from "../store/useReportStore";
import { useVitalsStore } from "../store/useVitalsStore";
import { FileText, Activity, Calendar, Sparkles } from "lucide-react";

const Timeline = () => {
  const { reports, fetchReports, isLoading: reportsLoading } = useReportStore();
  const { vitals, fetchVitals, isLoading: vitalsLoading } = useVitalsStore();
  const [filter, setFilter] = useState("all"); // all, reports, vitals
  const [timelineItems, setTimelineItems] = useState([]);

  useEffect(() => {
    fetchReports();
    fetchVitals(100);
  }, []);

  useEffect(() => {
    // Combine and sort reports and vitals by date
    const items = [];

    if (filter === "all" || filter === "reports") {
      reports.forEach((report) => {
        items.push({
          type: "report",
          date: new Date(report.createdAt), // Use createdAt for when uploaded
          reportDate: new Date(report.reportDate), // Actual report date
          data: report,
        });
      });
    }

    if (filter === "all" || filter === "vitals") {
      vitals.forEach((vital) => {
        items.push({
          type: "vitals",
          date: new Date(vital.date),
          data: vital,
        });
      });
    }

    // Sort by date (newest first)
    items.sort((a, b) => b.date - a.date);

    // Group by month
    const grouped = items.reduce((acc, item) => {
      const monthYear = item.date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
      if (!acc[monthYear]) {
        acc[monthYear] = [];
      }
      acc[monthYear].push(item);
      return acc;
    }, {});

    setTimelineItems(grouped);
  }, [reports, vitals, filter]);

  const isLoading = reportsLoading || vitalsLoading;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Health Timeline</h1>
        <p className="text-gray-600">Apni complete health history dekhen</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-md p-2 mb-6 flex gap-2 border border-gray-100">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("reports")}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
            filter === "reports"
              ? "bg-blue-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          Reports
        </button>
        <button
          onClick={() => setFilter("vitals")}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
            filter === "vitals"
              ? "bg-blue-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          Vitals
        </button>
      </div>

      {/* Timeline */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : Object.keys(timelineItems).length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No records found</p>
          <p className="text-sm text-gray-500 mb-6">
            Start adding reports or vitals to see your health timeline
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              to="/upload"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload Report
            </Link>
            <Link
              to="/add-vitals"
              className="px-6 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Add Vitals
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(timelineItems).map(([monthYear, items]) => (
            <div key={monthYear}>
              {/* Month Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">{monthYear}</h2>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              {/* Timeline Items */}
              <div className="ml-5 border-l-2 border-gray-200 pl-8 space-y-6">
                {items.map((item, index) => (
                  <div key={index} className="relative">
                    {/* Timeline Dot */}
                    <div
                      className={`absolute -left-[41px] w-4 h-4 rounded-full border-4 border-white ${
                        item.type === "report" ? "bg-blue-600" : "bg-purple-600"
                      }`}
                    ></div>

                    {/* Item Card */}
                    {item.type === "report" ? (
                      <Link
                        to={`/report/${item.data._id}`}
                        className="block bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition-shadow border border-gray-100"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900 truncate">
                                {item.data.title}
                              </h3>
                              {item.data.aiAnalyzed && (
                                <Sparkles className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              {item.date.toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                {item.data.reportType.replace("_", " ")}
                              </span>
                              {item.data.hospitalName && (
                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                                  {item.data.hospitalName}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Activity className="w-6 h-6 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              Health Vitals
                            </h3>
                            <p className="text-sm text-gray-600 mb-3">
                              {item.date.toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              {item.data.bloodPressure && (
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">BP:</span>
                                  <span className="font-medium text-gray-900">
                                    {item.data.bloodPressure.systolic}/
                                    {item.data.bloodPressure.diastolic}
                                  </span>
                                </div>
                              )}
                              {item.data.bloodSugar && (
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">Sugar:</span>
                                  <span className="font-medium text-gray-900">
                                    {item.data.bloodSugar.value} mg/dL
                                  </span>
                                </div>
                              )}
                              {item.data.weight && (
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">Weight:</span>
                                  <span className="font-medium text-gray-900">
                                    {item.data.weight} kg
                                  </span>
                                </div>
                              )}
                              {item.data.heartRate && (
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">HR:</span>
                                  <span className="font-medium text-gray-900">
                                    {item.data.heartRate} BPM
                                  </span>
                                </div>
                              )}
                            </div>
                            {item.data.symptoms && item.data.symptoms.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1">
                                {item.data.symptoms.map((symptom, i) => (
                                  <span
                                    key={i}
                                    className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full"
                                  >
                                    {symptom}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Timeline;