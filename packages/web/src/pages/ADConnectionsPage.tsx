import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

export default function ADConnectionsPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['ad-connections', page],
    queryFn: () => api.get(`/ad-connections?page=${page}&limit=20`).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, string | number>) => api.post('/ad-connections', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ad-connections'] });
      setIsCreateOpen(false);
    },
  });

  const testMutation = useMutation({
    mutationFn: (configId: string) => api.post(`/ad-connections/${configId}/test`),
  });

  const columns = [
    { key: 'connectionName', label: 'Connection Name' },
    { key: 'targetType', label: 'Target Type' },
    { key: 'host', label: 'Host' },
    { key: 'port', label: 'Port' },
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
        <button onClick={() => testMutation.mutate(row.configId)} className="text-xs text-blue-600 hover:text-blue-800">
          Test Connection
        </button>
      ),
    },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const values: Record<string, string | number> = {};
    formData.forEach((v, k) => { values[k] = k === 'port' ? parseInt(String(v), 10) : String(v); });
    createMutation.mutate(values);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">AD Connections</h2>
        <button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
          Add Connection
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

      <Modal title="Add AD Connection" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Connection Name</label>
            <input type="text" name="connectionName" required className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Type</label>
            <select name="targetType" className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="windows_ad">Windows AD</option>
              <option value="azure_entra">Azure Entra ID</option>
            </select>
          </div>
          {[
            { name: 'host', label: 'Host / Base URL' },
            { name: 'port', label: 'Port (LDAP)' },
            { name: 'baseDn', label: 'Base DN' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
              <input type="text" name={field.name} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={createMutation.isPending} className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {createMutation.isPending ? 'Adding...' : 'Add Connection'}
            </button>
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
