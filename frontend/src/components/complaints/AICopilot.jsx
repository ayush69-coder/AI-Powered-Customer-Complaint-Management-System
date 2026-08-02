import { useSelector } from 'react-redux';
import { Brain, AlertTriangle, CheckCircle, FileText, AlertCircle, Loader } from 'lucide-react';

function AICopilot() {
  const { summary, risk, duplicate, capa, isProcessing } = useSelector(
    (state) => state.ai
  );

  return (
    <div className="card sticky top-6">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200">
        <Brain className="text-primary-600" size={22} />
        <h3 className="text-lg font-semibold text-gray-900">AI Copilot</h3>
        {isProcessing && (
          <Loader size={16} className="text-primary-500 animate-spin ml-auto" />
        )}
      </div>

      <div className="space-y-4">
        {/* Summary */}
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <FileText size={14} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-800 uppercase">
              Summary
            </span>
          </div>
          <p className="text-sm text-blue-900">
            {summary?.summary || 'No summary generated yet'}
          </p>
        </div>

        {/* Risk Assessment */}
        <div className="p-3 bg-orange-50 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={14} className="text-orange-600" />
            <span className="text-xs font-semibold text-orange-800 uppercase">
              Risk Assessment
            </span>
          </div>
          {risk ? (
            <>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    risk.risk === 'High' || risk.risk === 'Critical'
                      ? 'bg-red-100 text-red-800'
                      : risk.risk === 'Medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {risk.risk}
                </span>
                <span className="text-xs text-gray-500">
                  Score: {risk.score}/10
                </span>
              </div>
              <p className="text-xs text-orange-900 mt-1">{risk.reason}</p>
            </>
          ) : (
            <p className="text-xs text-orange-700">
              No risk assessment available
            </p>
          )}
        </div>

        {/* CAPA */}
        <div className="p-3 bg-purple-50 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={14} className="text-purple-600" />
            <span className="text-xs font-semibold text-purple-800 uppercase">
              CAPA Recommendation
            </span>
          </div>
          <p className="text-xs text-purple-900 whitespace-pre-line">
            {capa?.capa || 'No CAPA recommendation yet'}
          </p>
        </div>

        {/* Completeness */}
        <div className="p-3 bg-green-50 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle size={14} className="text-green-600" />
            <span className="text-xs font-semibold text-green-800 uppercase">
              Completeness Check
            </span>
          </div>
          <p className="text-xs text-green-900">
            All required fields pending review
          </p>
        </div>

        {/* Duplicate Check */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle size={14} className="text-gray-600" />
            <span className="text-xs font-semibold text-gray-800 uppercase">
              Duplicate Check
            </span>
          </div>
          {duplicate ? (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                  duplicate.is_duplicate
                    ? 'bg-red-100 text-red-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {duplicate.is_duplicate ? 'Duplicate Found' : 'No Duplicate'}
              </span>
              {duplicate.confidence && (
                <span className="text-xs text-gray-500">
                  {(duplicate.confidence * 100).toFixed(0)}% confidence
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-600">
              No duplicate check performed yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AICopilot;
