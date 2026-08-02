/**
 * Format a date string for display.
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

/**
 * Format a datetime string for display.
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

/**
 * Get badge color class based on status.
 */
export const getStatusBadgeClass = (status) => {
  const classes = {
    Open: 'badge-open',
    'In Review': 'badge bg-blue-100 text-blue-800',
    Investigating: 'badge bg-purple-100 text-purple-800',
    'CAPA Initiated': 'badge bg-indigo-100 text-indigo-800',
    Closed: 'badge-closed',
    Rejected: 'badge bg-gray-100 text-gray-800',
  };
  return classes[status] || 'badge bg-gray-100 text-gray-800';
};

/**
 * Get badge color class based on risk level.
 */
export const getRiskBadgeClass = (risk) => {
  const classes = {
    Critical: 'badge bg-red-100 text-red-800',
    High: 'badge-high-risk',
    Medium: 'badge-medium-risk',
    Low: 'badge-low-risk',
    Unassessed: 'badge bg-gray-100 text-gray-800',
  };
  return classes[risk] || 'badge bg-gray-100 text-gray-800';
};

/**
 * Get severity color class.
 */
export const getSeverityColor = (severity) => {
  const colors = {
    Critical: 'text-red-600 bg-red-50',
    High: 'text-orange-600 bg-orange-50',
    Medium: 'text-yellow-600 bg-yellow-50',
    Low: 'text-blue-600 bg-blue-50',
  };
  return colors[severity] || 'text-gray-600 bg-gray-50';
};

/**
 * Truncate text to specified length.
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength) + '...';
};

/**
 * Get category icon color mapping.
 */
export const getCategoryColor = (category) => {
  const colors = {
    Quality: 'text-blue-600 bg-blue-50',
    Safety: 'text-red-600 bg-red-50',
    Packaging: 'text-green-600 bg-green-50',
    Labeling: 'text-purple-600 bg-purple-50',
    Contamination: 'text-orange-600 bg-orange-50',
    Efficacy: 'text-indigo-600 bg-indigo-50',
    'Adverse Reaction': 'text-pink-600 bg-pink-50',
    Other: 'text-gray-600 bg-gray-50',
  };
  return colors[category] || 'text-gray-600 bg-gray-50';
};
