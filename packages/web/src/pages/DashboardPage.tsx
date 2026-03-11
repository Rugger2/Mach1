import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

interface StatCardProps {
  label: string;
  value: number | string;
  color: string;
}

function StatCard({ label, value, color }: StatCardProps) {
  return (
    <div className={`bg-white rounded-lg p-6 border-l-4 ${color} shadow-sm`}>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data: users } = useQuery({
    queryKey: ['users', 'dashboard'],
    queryFn: () => api.get('/users?limit=1').then((r) => r.data),
  });

  const { data: apps } = useQuery({
    queryKey: ['apps', 'dashboard'],
    queryFn: () => api.get('/apps?limit=1').then((r) => r.data),
  });

  const { data: rules } = useQuery({
    queryKey: ['rules', 'dashboard'],
    queryFn: () => api.get('/rules?limit=1').then((r) => r.data),
  });

  const { data: connectors } = useQuery({
    queryKey: ['hr-connectors', 'dashboard'],
    queryFn: () => api.get('/hr-connectors?limit=1').then((r) => r.data),
  });

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={users?.total ?? '—'} color="border-blue-500" />
        <StatCard label="Applications" value={apps?.total ?? '—'} color="border-green-500" />
        <StatCard label="Access Rules" value={rules?.total ?? '—'} color="border-purple-500" />
        <StatCard label="HR Connectors" value={connectors?.total ?? '—'} color="border-orange-500" />
      </div>
      <div className="mt-8 bg-white rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">System Status</h3>
        <p className="text-sm text-gray-500">Mach1 IAM Platform is running.</p>
      </div>
    </div>
  );
}
