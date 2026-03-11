import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

export default function HRConnectorsPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['hr-connectors', page],
    queryFn: () => api.get(`/hr-connectors?page=${page}&limit=20`).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, string>) => api.post('/hr-connectors', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-connectors'] });
      setIsCreateOpen(false);
    },
  });

  const syncMutation = useMutation({
    mutationFn: (configId: string) => api.post(`/hr-connectors/${configId}/sync`),
  });

  const columns = [
    { key: 'platformName', label: 'Platform' },
    { key: 'authType', label: 'Auth Type' },
    { key: 'baseUrl', label: 'Base URL' },
    { key: 'syncSchedule', label: 'Sync Schedule' },
    {
      key: 'isActive',
      label: 'Status',
      render: (row: { isActive: boolean }) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'configId',
      label: 'Actions',
      render: (row: { configId: string }) => (
        <button
          onClick={() => syncMutation.mutate(row.configId)}
          className="text-xs text-blue-600 hover:text-blue-800"
        >
          Sync Now
        </button>
      ),
    },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const values: Record<string, string> = {};
    new FormData(form).forEach((v, k) => { values[k] = String(v); });
    createMutation.mutate(values);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">HR Connectors</h2>
        <button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
          Add Connector
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.total ?? 0}
        page={page}
        limit={20}
        onPageChange={setPage}
        isLoading={isLoading}
      />

      <Modal title="Add HR Connector" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          {[
            { name: 'platformName', label: 'Platform Name', required: true },
            { name: 'authType', label: 'Auth Type (oauth2/api_key/basic)', required: true },
            { name: 'baseUrl', label: 'Base URL' },
            { name: 'syncSchedule', label: 'Sync Schedule (cron)' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
              <input
                type="text"
                name={field.name}
                required={field.required}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={createMutation.isPending} className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {createMutation.isPending ? 'Creating...' : 'Create Connector'}
            </button>
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
