import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchComplaints } from '../features/complaints/complaintSlice';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import { formatDate, getStatusBadgeClass, getRiskBadgeClass, truncateText } from '../utils/helpers';
import { Search, Filter, Plus, Download } from 'lucide-react';

const statuses = ['', 'Open', 'In Review', 'Investigating', 'CAPA Initiated', 'Closed', 'Rejected'];
const categories = ['', 'Quality', 'Safety', 'Packaging', 'Labeling', 'Contamination', 'Efficacy', 'Adverse Reaction', 'Other'];

function ComplaintListPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { complaints, total, page, totalPages, isLoading } = useSelector(
    (state) => state.complaints
  );

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    category: '',
    sort_by: 'created_at',
    sort_order: 'desc',
  });

  const [showFilters, setShowFilters] = useState(false);

  const loadComplaints = useCallback(() => {
    dispatch(fetchComplaints({ page, page_size: 10, ...filters }));
  }, [dispatch, page, filters]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleSort = (column) => {
    setFilters((prev) => ({
      ...prev,
      sort_by: column,
      sort_order: prev.sort_by === column && prev.sort_order === 'desc' ? 'asc' : 'desc',
    }));
  };

  const handleSearch = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '80px',
      render: (row) => (
        <span className="text-primary-600 font-medium">#{row.id}</span>
      ),
    },
    {
      key: 'customer_name',
      label: 'Customer',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.customer_name}</p>
          <p className="text-xs text-gray-500">{row.product_name}</p>
        </div>
      ),
    },
    {
      key: 'batch_number',
      label: 'Batch',
      render: (row) => (
        <span className="text-sm font-mono">{row.batch_number}</span>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => (
        <span className="text-sm">{row.category}</span>
      ),
    },
    {
      key: 'severity',
      label: 'Severity',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            row.severity === 'Critical' || row.severity === 'High'
              ? 'bg-red-50 text-red-700'
              : row.severity === 'Medium'
              ? 'bg-yellow-50 text-yellow-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {row.severity}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span className={getStatusBadgeClass(row.status)}>{row.status}</span>
      ),
    },
    {
      key: 'ai_risk',
      label: 'Risk',
      render: (row) => (
        <span className={getRiskBadgeClass(row.ai_risk)}>{row.ai_risk}</span>
      ),
    },
    {
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <span className="text-sm text-gray-500">{formatDate(row.created_at)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Complaints</h1>
          <p className="text-sm text-gray-500 mt-1">
            {total} total complaints found
          </p>
        </div>
        <button
          onClick={() => navigate('/new-complaint')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          New Complaint
        </button>
      </div>

      {/* Search & Filters */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search complaints by customer, product, or batch..."
              value={filters.search}
              onChange={handleSearch}
              className="input-field pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${
              showFilters ? 'bg-primary-50 border-primary-300 text-primary-700' : ''
            }`}
          >
            <Filter size={18} />
            Filters
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Download size={18} />
            Export
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, status: e.target.value }))
                }
                className="input-field"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s || 'All Statuses'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, category: e.target.value }))
                }
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c || 'All Categories'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <LoadingSkeleton type="table" count={5} />
      ) : (
        <div className="card p-0 overflow-hidden">
          <DataTable
            columns={columns}
            data={complaints}
            onSort={handleSort}
            sortBy={filters.sort_by}
            sortOrder={filters.sort_order}
            onRowClick={(id) => navigate(`/complaints/${id}`)}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={(p) =>
              dispatch(fetchComplaints({ page: p, page_size: 10, ...filters }))
            }
          />
        </div>
      )}
    </div>
  );
}

export default ComplaintListPage;
