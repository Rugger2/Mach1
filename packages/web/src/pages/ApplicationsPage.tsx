import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

export default function ApplicationsPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['apps', page],
    queryFn: () => api.get(`/apps?page=${page}&limit=20`).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, string>) => api.post('/apps', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
      setIsCreateOpen(false);
    },
  });

  const columns = [
    { key: 'appName', label: 'Application Name' },
    { key: 'description', label: 'Description' },
    { key: 'ssoType', label: 'SSO Type' },
    { key: 'fulfiller', label: 'Fulfiller' },
    {
      key: 'status',
      label: 'Status',
      render: (row: { status: string }) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
          row.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
        }`}>
          {row.status}
        </span>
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
        <h2 className="text-2xl font-bold text-gray-900">Applications</h2>
        <button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
          Register App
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

      <Modal title="Register Application" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          {[
            { name: 'appName', label: 'App Name', required: true },
            { name: 'description', label: 'Description' },
            { name: 'ssoType', label: 'SSO Type (oidc/saml2/none)' },
            { name: 'property', label: 'Property/Business Unit' },
            { name: 'fulfiller', label: 'Fulfiller Team' },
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
              {createMutation.isPending ? 'Registering...' : 'Register App'}
            </button>
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
