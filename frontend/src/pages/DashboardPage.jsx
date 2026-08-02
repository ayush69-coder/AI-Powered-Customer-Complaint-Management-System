import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats } from '../features/complaints/complaintSlice';
import StatsCard from '../components/dashboard/StatsCard';
import CategoryChart from '../components/dashboard/CategoryChart';
import RiskChart from '../components/dashboard/RiskChart';
import MonthlyChart from '../components/dashboard/MonthlyChart';
import StatusChart from '../components/dashboard/StatusChart';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import {
  ClipboardList,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';

function DashboardPage() {
  const dispatch = useDispatch();
  const { dashboardStats, isLoading } = useSelector((state) => state.complaints);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (isLoading || !dashboardStats) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <LoadingSkeleton type="card" count={4} />
        <LoadingSkeleton type="table" count={5} />
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Complaints',
      value: dashboardStats.total_complaints,
      icon: ClipboardList,
      color: 'primary',
      subtitle: 'All time',
    },
    {
      title: 'Open Complaints',
      value: dashboardStats.open_complaints,
      icon: Clock,
      color: 'yellow',
      subtitle: 'Pending review',
    },
    {
      title: 'High Risk',
      value: dashboardStats.high_risk_complaints,
      icon: AlertTriangle,
      color: 'red',
      subtitle: 'Requires immediate attention',
    },
    {
      title: 'Closed Complaints',
      value: dashboardStats.closed_complaints,
      icon: CheckCircle,
      color: 'green',
      subtitle: 'Resolved',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of complaint management system
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart data={dashboardStats.category_distribution} />
        <RiskChart data={dashboardStats.risk_distribution} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyChart data={dashboardStats.monthly_complaints} />
        <StatusChart data={dashboardStats.status_distribution} />
      </div>
    </div>
  );
}

export default DashboardPage;
