import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiPlusCircle, FiFolder, FiCheck, FiClock, FiArrowRight, FiMapPin, FiCalendar } from 'react-icons/fi';

const statusConfig = {
  LEAD: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400', border: 'border-amber-500/20' },
  APPROVED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  SITE_VISIT: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400', border: 'border-blue-500/20' },
  MEASUREMENT: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-400', border: 'border-violet-500/20' },
  INSTALLATION: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-400', border: 'border-orange-500/20' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  REJECTED: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400', border: 'border-red-500/20' },
};

export default function SalesDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await API.get('/projects');
        setProjects(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const stats = {
    total: projects.length,
    approved: projects.filter((p) => p.status === 'APPROVED').length,
    pending: projects.filter((p) => p.status === 'LEAD').length,
  };

  const statCards = [
    { label: 'Total Leads', value: stats.total, icon: FiFolder, gradient: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-200/50' },
    { label: 'Approved', value: stats.approved, icon: FiCheck, gradient: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-200/50' },
    { label: 'Pending', value: stats.pending, icon: FiClock, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-200/50' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-[3px] border-indigo-100"></div>
          <div className="absolute top-0 left-0 w-14 h-14 rounded-full border-[3px] border-transparent border-t-indigo-600 animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">Sales Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Track your leads and project pipeline</p>
        </div>
        <Link
          to="/sales/create-project"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-indigo-200/50 active:scale-[0.98] self-start"
        >
          <FiPlusCircle size={16} />
          Create New Lead
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200/60 text-red-600 rounded-xl text-sm font-medium animate-fade-in">{error}</div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8 stagger-children">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-5 hover:shadow-md transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{s.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2 tracking-tight">{s.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:${s.shadow} transition-all duration-300 group-hover:scale-110`}>
                <s.icon className="text-white" size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Leads List */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">My Leads</h2>
            <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{projects.length}</span>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center mx-auto mb-4">
              <FiFolder className="text-gray-300" size={28} />
            </div>
            <p className="text-gray-500 font-medium mb-1">No leads yet</p>
            <p className="text-gray-400 text-sm mb-4">Start building your pipeline</p>
            <Link
              to="/sales/create-project"
              className="inline-flex items-center gap-1.5 text-sm text-indigo-500 font-semibold hover:text-indigo-700 transition-colors"
            >
              Create your first lead
              <FiArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {projects.map((project) => {
              const sc = statusConfig[project.status] || statusConfig.LEAD;
              return (
                <div key={project._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors group">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors">{project.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiFolder size={11} />
                        {project.clientName}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiMapPin size={11} />
                        {project.location || 'No location'}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiCalendar size={11} />
                        {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border self-start ${sc.bg} ${sc.text} ${sc.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}></span>
                    {project.status}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
