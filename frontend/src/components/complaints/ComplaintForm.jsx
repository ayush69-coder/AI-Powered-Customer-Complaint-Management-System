import { useState } from 'react';

const categories = [
  'Quality',
  'Safety',
  'Packaging',
  'Labeling',
  'Contamination',
  'Efficacy',
  'Adverse Reaction',
  'Other',
];

const severities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Review', 'Investigating', 'CAPA Initiated', 'Closed', 'Rejected'];

function ComplaintForm({ initialData, onSubmit, isSubmitting }) {
  const [formData, setFormData] = useState({
    customer_name: initialData?.customer_name || '',
    product_name: initialData?.product_name || '',
    batch_number: initialData?.batch_number || '',
    manufacturing_date: initialData?.manufacturing_date || '',
    complaint_date: initialData?.complaint_date || '',
    category: initialData?.category || 'Other',
    severity: initialData?.severity || 'Medium',
    description: initialData?.description || '',
    summary: initialData?.summary || '',
    ai_risk: initialData?.ai_risk || '',
    capa: initialData?.capa || '',
    status: initialData?.status || 'Open',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Customer Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Customer Name *
          </label>
          <input
            type="text"
            name="customer_name"
            value={formData.customer_name}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="e.g., MediCare Pharmacy"
          />
        </div>

        {/* Product Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Product Name *
          </label>
          <input
            type="text"
            name="product_name"
            value={formData.product_name}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="e.g., Amoxicillin 500mg"
          />
        </div>

        {/* Batch Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Batch Number *
          </label>
          <input
            type="text"
            name="batch_number"
            value={formData.batch_number}
            onChange={handleChange}
            required
            className="input-field"
            placeholder="e.g., AMX-2024-0847"
          />
        </div>

        {/* Manufacturing Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturing Date
          </label>
          <input
            type="date"
            name="manufacturing_date"
            value={formData.manufacturing_date}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        {/* Complaint Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Complaint Date *
          </label>
          <input
            type="date"
            name="complaint_date"
            value={formData.complaint_date}
            onChange={handleChange}
            required
            className="input-field"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="input-field"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Severity
          </label>
          <select
            name="severity"
            value={formData.severity}
            onChange={handleChange}
            className="input-field"
          >
            {severities.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        {initialData && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="input-field"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* AI Risk */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            AI Risk Level
          </label>
          <input
            type="text"
            name="ai_risk"
            value={formData.ai_risk}
            onChange={handleChange}
            className="input-field bg-gray-50"
            readOnly
            placeholder="Auto-filled by AI"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description *
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows={4}
          className="input-field"
          placeholder="Detailed description of the complaint..."
        />
      </div>

      {/* Summary */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Summary
        </label>
        <textarea
          name="summary"
          value={formData.summary}
          onChange={handleChange}
          rows={2}
          className="input-field bg-gray-50"
          placeholder="Auto-generated by AI..."
        />
      </div>

      {/* CAPA */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          CAPA Recommendation
        </label>
        <textarea
          name="capa"
          value={formData.capa}
          onChange={handleChange}
          rows={3}
          className="input-field bg-gray-50"
          placeholder="Auto-generated by AI..."
        />
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
        <button type="button" className="btn-secondary">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary flex items-center gap-2"
        >
          {isSubmitting && (
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {initialData ? 'Update Complaint' : 'Submit Complaint'}
        </button>
      </div>
    </form>
  );
}

export default ComplaintForm;
