import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { extractComplaint, clearUpload } from '../features/upload/uploadSlice';
import {
  generateSummary,
  assessRisk,
  checkDuplicate,
  recommendCAPA,
  clearAIResults,
} from '../features/ai/aiSlice';
import FileUploader from '../components/complaints/FileUploader';
import AICopilot from '../components/complaints/AICopilot';
import { toast } from 'react-toastify';
import { Loader, CheckCircle, ArrowRight } from 'lucide-react';

function UploadComplaintPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isProcessing, extractionResult, error } = useSelector(
    (state) => state.upload
  );
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    dispatch(clearUpload());
    dispatch(clearAIResults());
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    dispatch(clearUpload());
    dispatch(clearAIResults());
  };

  const handleProcess = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    try {
      const result = await dispatch(extractComplaint(selectedFile)).unwrap();
      toast.success('Complaint processed successfully!');

      // Run AI analysis on the extracted text
      const text = result.complaint?.description || '';
      if (text) {
        dispatch(generateSummary(text));
        dispatch(assessRisk(text));
        dispatch(checkDuplicate(text));
        dispatch(recommendCAPA(text));
      }
    } catch (err) {
      toast.error(err || 'Failed to process complaint');
    }
  };

  const handleViewComplaint = () => {
    if (extractionResult?.complaint_id) {
      navigate(`/complaints/${extractionResult.complaint_id}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Upload Complaint
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload a PDF, image, or email text for AI-powered processing
          </p>
        </div>

        {/* File Uploader */}
        <FileUploader
          onFileSelect={handleFileSelect}
          selectedFile={selectedFile}
          onClear={handleClearFile}
          isProcessing={isProcessing}
        />

        {/* Processing Status */}
        {isProcessing && (
          <div className="card">
            <div className="flex items-center gap-3">
              <Loader size={20} className="text-primary-600 animate-spin" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Processing complaint...
                </p>
                <p className="text-xs text-gray-500">
                  AI is extracting data, analyzing risk, and generating recommendations
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success Result */}
        {extractionResult && !isProcessing && (
          <div className="card border-2 border-green-200 bg-green-50">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle size={24} className="text-green-600" />
              <div>
                <p className="text-sm font-semibold text-green-900">
                  Complaint Processed Successfully
                </p>
                <p className="text-xs text-green-700">
                  Complaint #{extractionResult.complaint_id} has been created
                </p>
              </div>
            </div>
            <button
              onClick={handleViewComplaint}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <ArrowRight size={16} />
              View Complaint Details
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Process Button */}
        {selectedFile && !isProcessing && !extractionResult && (
          <button
            onClick={handleProcess}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            <Loader size={18} />
            Process with AI
          </button>
        )}

        {/* Instructions */}
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            Supported Formats
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-blue-50 rounded-lg text-center">
              <p className="text-sm font-medium text-blue-800">PDF</p>
              <p className="text-xs text-blue-600 mt-1">
                Complaint forms, letters
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-center">
              <p className="text-sm font-medium text-purple-800">Images</p>
              <p className="text-xs text-purple-600 mt-1">
                PNG, JPG, TIFF (OCR)
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg text-center">
              <p className="text-sm font-medium text-green-800">Text</p>
              <p className="text-xs text-green-600 mt-1">
                Email, plain text
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Copilot Panel */}
      <div className="lg:col-span-1">
        <AICopilot />
      </div>
    </div>
  );
}

export default UploadComplaintPage;
