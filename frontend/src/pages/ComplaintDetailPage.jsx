import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchComplaintById,
  updateComplaint,
  deleteComplaint,
} from '../features/complaints/complaintSlice';
import {
  generateSummary,
  assessRisk,
  checkDuplicate,
  recommendCAPA,
  clearAIResults,
} from '../features/ai/aiSlice';
import Modal from '../components/common/Modal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import AICopilot from '../components/complaints/AICopilot';
import ComplaintForm from '../components/complaints/ComplaintForm';
import {
  formatDate,
  formatDateTime,
  getStatusBadgeClass,
  getRiskBadgeClass,
  getSeverityColor,
} from '../utils/helpers';
import {
  ArrowLeft,
  Edit3,
  Trash2,
  RefreshCw,
  FileText,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Pill,
  Download,
} from 'lucide-react';
import { toast } from 'react-toastify';

function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentComplaint, isLoading, isSubmitting } = useSelector(
    (state) => state.complaints
  );

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    dispatch(fetchComplaintById(id));
    dispatch(clearAIResults());
  }, [dispatch, id]);

  const handleRunAI = () => {
    const text = currentComplaint?.description || '';
    dispatch(generateSummary(text));
    dispatch(assessRisk(text));
    dispatch(checkDuplicate(text));
    dispatch(recommendCAPA(text));
    toast.info('AI analysis started...');
  };

  const handleUpdate = (data) => {
    dispatch(updateComplaint({ id, data }))
      .unwrap()
      .then(() => {
        setShowEditModal(false);
        toast.success('Complaint updated successfully');
      })
      .catch((err) => toast.error(err));
  };

  const handleDelete = () => {
    dispatch(deleteComplaint(id))
      .unwrap()
      .then(() => {
        navigate('/complaints');
        toast.success('Complaint deleted successfully');
      })
      .catch((err) => toast.error(err));
  };

  if (isLoading || !currentComplaint) {
    return <LoadingSkeleton type="detail" />;
  }

  const complaint = currentComplaint;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/complaints')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                Complaint #{complaint.id}
              </h1>
              <span className={getStatusBadgeClass(complaint.status)}>
                {complaint.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Created on {formatDateTime(complaint.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunAI}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Run AI Analysis
          </button>
          <button
            onClick={() => setShowEditModal(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Edit3 size={16} />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="btn-danger flex items-center gap-2"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                Customer
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {complaint.customer_name}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                Product
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {complaint.product_name}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                Batch Number
              </p>
              <p className="text-sm font-semibold text-gray-900 font-mono">
                {complaint.batch_number}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                Manufacturing Date
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {formatDate(complaint.manufacturing_date)}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                Complaint Date
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {formatDate(complaint.complaint_date)}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                AI Risk
              </p>
              <span className={getRiskBadgeClass(complaint.ai_risk)}>
                {complaint.ai_risk}
              </span>
            </div>
          </div>

          {/* Category & Severity */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50">
              <Pill size={16} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                {complaint.category}
              </span>
            </div>
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${getSeverityColor(
                complaint.severity
              )}`}
            >
              <AlertTriangle size={16} />
              <span className="text-sm font-medium">{complaint.severity}</span>
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Description
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>
          </div>

          {/* Summary */}
          {complaint.summary && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Summary
              </h3>
              <p className="text-sm text-gray-700">{complaint.summary}</p>
            </div>
          )}

          {/* CAPA */}
          {complaint.capa && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                CAPA Recommendation
              </h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {complaint.capa}
              </p>
            </div>
          )}

          {/* Files */}
          {complaint.files?.length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Attached Files
              </h3>
              <div className="space-y-2">
                {complaint.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {file.filename}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {file.file_type}
                        </p>
                      </div>
                    </div>
                    <button className="btn-secondary text-xs py-1 px-2">
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* AI Copilot Panel */}
        <div className="lg:col-span-1">
          <AICopilot />
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Complaint"
        size="xl"
      >
        <ComplaintForm
          initialData={complaint}
          onSubmit={handleUpdate}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Complaint"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
            <AlertCircle size={20} className="text-red-600" />
            <p className="text-sm text-red-700">
              Are you sure you want to delete this complaint? This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button onClick={handleDelete} className="btn-danger">
              Delete Complaint
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ComplaintDetailPage;
