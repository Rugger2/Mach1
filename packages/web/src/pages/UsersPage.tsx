import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

interface User {
  userId: string;
  username: string;
  displayName: string;
  companyEmail: string;
  department: string;
  employeeStatus: string;
  role: string;
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => {
      const url = search
        ? `/users/search?q=${encodeURIComponent(search)}&page=${page}&limit=20`
        : `/users?page=${page}&limit=20`;
      return api.get(url).then((r) => r.data);
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, string>) => api.post('/users', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsCreateOpen(false);
    },
  });

  const columns = [
    { key: 'displayName', label: 'Name' },
    { key: 'username', label: 'Username' },
    { key: 'companyEmail', label: 'Email' },
    { key: 'department', label: 'Department' },
    {
      key: 'employeeStatus',
      label: 'Status',
      render: (row: User) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
          row.employeeStatus === 'Active' ? 'bg-green-100 text-green-700' :
          row.employeeStatus === 'Terminated' ? 'bg-red-100 text-red-700' :
          'bg-yellow-100 text-yellow-700'
        }`}>
          {row.employeeStatus}
        </span>
      ),
    },
    { key: 'role', label: 'Role' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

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
        <h2 className="text-2xl font-bold text-gray-900">People Directory</h2>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          Add User
        </button>
      </div>

      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search users..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="px-4 py-2 bg-gray-800 text-white rounded-md text-sm hover:bg-gray-700">
          Search
        </button>
        {search && (
          <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900">
            Clear
          </button>
        )}
      </form>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.total ?? 0}
        page={page}
        limit={20}
        onPageChange={setPage}
        isLoading={isLoading}
      />

      <Modal title="Add User" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          {createMutation.isError && (
            <div className="text-red-600 text-sm">
              {(createMutation.error as { response?: { data?: { error?: string; field?: string } } })?.response?.data?.error ?? 'An error occurred'}
            </div>
          )}
          {[
            { name: 'username', label: 'Username', required: true },
            { name: 'firstName', label: 'First Name', required: true },
            { name: 'lastName', label: 'Last Name', required: true },
            { name: 'companyEmail', label: 'Company Email', required: true },
            { name: 'displayName', label: 'Display Name', required: true },
            { name: 'department', label: 'Department' },
            { name: 'title', label: 'Title' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
              <input
                type={field.name === 'companyEmail' ? 'email' : 'text'}
                name={field.name}
                required={field.required}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create User'}
            </button>
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
