import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

export default function RulesPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['rules', page],
    queryFn: () => api.get(`/rules?page=${page}&limit=20`).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => api.post('/rules', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] });
      setIsCreateOpen(false);
    },
  });

  const columns = [
    { key: 'ruleName', label: 'Rule Name' },
    { key: 'triggerEvent', label: 'Trigger Event' },
    { key: 'priority', label: 'Priority' },
    {
      key: 'isActive',
      label: 'Status',
      render: (row: { isActive: boolean }) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    createMutation.mutate({
      ruleName: formData.get('ruleName'),
      triggerEvent: formData.get('triggerEvent'),
      priority: parseInt(String(formData.get('priority') ?? '100'), 10),
      conditions: JSON.parse(String(formData.get('conditions') ?? '[]')),
      actions: JSON.parse(String(formData.get('actions') ?? '[]')),
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Access Rules</h2>
        <button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
          Create Rule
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

      <Modal title="Create Access Rule" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
            <input type="text" name="ruleName" required className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Trigger Event</label>
            <select name="triggerEvent" className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="user.created">user.created</option>
              <option value="user.updated">user.updated</option>
              <option value="user.status.changed">user.status.changed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <input type="number" name="priority" defaultValue="100" className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Conditions (JSON)</label>
            <textarea name="conditions" defaultValue="[]" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Actions (JSON)</label>
            <textarea name="actions" defaultValue="[]" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={createMutation.isPending} className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {createMutation.isPending ? 'Creating...' : 'Create Rule'}
            </button>
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
