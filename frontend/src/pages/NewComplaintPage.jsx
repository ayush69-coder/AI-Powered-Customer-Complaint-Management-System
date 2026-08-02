import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../features/complaints/complaintSlice';
import ComplaintForm from '../components/complaints/ComplaintForm';
import { toast } from 'react-toastify';

function NewComplaintPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isSubmitting } = useSelector((state) => state.complaints);

  const handleSubmit = async (data) => {
    try {
      const result = await dispatch(createComplaint(data)).unwrap();
      toast.success('Complaint created successfully');
      navigate(`/complaints/${result.id}`);
    } catch (err) {
      toast.error(err || 'Failed to create complaint');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Complaint</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manually create a new pharmaceutical complaint
        </p>
      </div>

      <div className="card">
        <ComplaintForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
    </div>
  );
}

export default NewComplaintPage;
