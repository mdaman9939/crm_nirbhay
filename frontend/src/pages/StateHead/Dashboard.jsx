import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiFolder, FiCheckSquare, FiClock, FiCheck, FiTrendingUp, FiEye, FiThumbsUp } from 'react-icons/fi';

const statusConfig = {
  LEAD: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400', border: 'border-amber-500/20' },
  APPROVED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  SITE_VISIT: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400', border: 'border-blue-500/20' },
  MEASUREMENT: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-400', border: 'border-violet-500/20' },
  INSTALLATION: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-400', border: 'border-orange-500/20' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  REJECTED: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400', border: 'border-red-500/20' },
};

export default function StateHeadDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ msg: '', type: '' });

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await API.get('/projects');
      setProjects(res.data);
    } catch { /* handled by empty state */ }
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    try {
      await API.put(`/projects/${id}/approve`, { action: 'approve' });
      setToast({ msg: 'Project approved!', type: 'success' });
      fetchProjects();
    } catch {
      setToast({ msg: 'Failed to approve', type: 'error' });
    }
    setTimeout(() => setToast({ msg: '', type: '' }), 3000);
  };

  const stats = {
    total: projects.length,
    approved: projects.filter((p) => p.status === 'APPROVED').length,
    pending: projects.filter((p) => p.status === 'LEAD').length,
    completed: projects.filter((p) => p.status === 'COMPLETED').length,
  };

  const statCards = [
    { label: 'Total Projects', value: stats.total, icon: FiFolder, gradient: 'from-indigo-600 to-purple-600', shadow: 'shadow-indigo-500/20' },
    { label: 'Approved', value: stats.approved, icon: FiCheck, gradient: 'from-emerald-600 to-teal-600', shadow: 'shadow-emerald-500/20' },
    { label: 'Pending Leads', value: stats.pending, icon: FiClock, gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/20' },
    { label: 'Completed', value: stats.completed, icon: FiCheckSquare, gradient: 'from-cyan-600 to-blue-600', shadow: 'shadow-cyan-500/20' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toast.msg && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-2xl shadow-2xl text-sm text-white animate-slide-in-right flex items-center gap-2 ${
          toast.type === 'error' ? 'bg-gradient-to-r from-red-600 to-rose-600' : 'bg-gradient-to-r from-emerald-600 to-teal-600'
        }`}>
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="animate-slide-up">
        <h1 className="text-3xl font-bold text-gray-900">
          Dashboard <span className="gradient-text">Overview</span>
        </h1>
        <p className="text-gray-500 mt-1">Monitor all projects and team performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
        {statCards.map((s) => (
          <div key={s.label} className="group card-hover bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-5 rounded-full -translate-x-8 -translate-y-8 group-hover:opacity-10 transition-opacity" />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{s.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{s.value}</p>
              </div>
              <div className={`bg-gradient-to-br ${s.gradient} p-3 rounded-xl shadow-lg ${s.shadow} group-hover:scale-110 transition-transform`}>
                <s.icon className="text-white" size={22} />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <FiTrendingUp size={12} />
              <span>Active</span>
            </div>
          </div>
        ))}
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-slide-up">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Projects</h2>
            <p className="text-xs text-gray-400 mt-0.5">{projects.length} total projects</p>
          </div>
        </div>

        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Project</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {projects.map((project, i) => {
                const sc = statusConfig[project.status] || statusConfig.LEAD;
                return (
                  <tr key={project._id} className="hover:bg-indigo-50/30 transition-colors group" style={{ animationDelay: `${i * 0.05}s` }}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{project.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{project.location || 'No location'}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{project.clientName}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${sc.bg} ${sc.text} border ${sc.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                        {project.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{new Date(project.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/state-head/projects/${project._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold hover:bg-indigo-100 transition-colors">
                          <FiEye size={12} /> View
                        </Link>
                        {project.status === 'LEAD' && (
                          <button onClick={() => handleApprove(project._id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors">
                            <FiThumbsUp size={12} /> Approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-50 stagger-children">
          {projects.map((project) => {
            const sc = statusConfig[project.status] || statusConfig.LEAD;
            return (
              <div key={project._id} className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{project.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Client: {project.clientName}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold ${sc.bg} ${sc.text} border ${sc.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                    {project.status}
                  </span>
                </div>
                <div className="flex gap-2 pt-1">
                  <Link to={`/state-head/projects/${project._id}`}
                    className="flex-1 text-center py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-semibold hover:bg-indigo-100 transition">
                    View Details
                  </Link>
                  {project.status === 'LEAD' && (
                    <button onClick={() => handleApprove(project._id)}
                      className="flex-1 text-center py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition">
                      Approve
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="p-16 text-center">
            <FiFolder className="mx-auto text-gray-200 mb-3" size={48} />
            <p className="text-gray-400 font-medium">No projects found</p>
          </div>
        )}
      </div>
    </div>
  );
}
