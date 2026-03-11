import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const navItems = [
  { path: '/', label: 'Dashboard', exact: true },
  { path: '/users', label: 'People Directory' },
  { path: '/hr-connectors', label: 'HR Connectors' },
  { path: '/applications', label: 'Applications' },
  { path: '/rules', label: 'Access Rules' },
  { path: '/ad-connections', label: 'AD Connections' },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-blue-400">Mach1 IAM</h1>
          <p className="text-xs text-gray-400 mt-1">Identity Access Management</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `block px-3 py-2 rounded text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="text-xs text-gray-400 mb-2">
            <div>{user?.username}</div>
            <div className="text-gray-500">{user?.role}</div>
          </div>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-red-400 hover:text-red-300"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
