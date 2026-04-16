import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiFolder, FiCheckSquare, FiMapPin, FiCalendar, FiUser, FiArrowRight } from 'react-icons/fi';

const statusConfig = {
  LEAD: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400', border: 'border-amber-500/20' },
  APPROVED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  SITE_VISIT: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400', border: 'border-blue-500/20' },
  MEASUREMENT: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-400', border: 'border-violet-500/20' },
  INSTALLATION: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-400', border: 'border-orange-500/20' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
  REJECTED: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400', border: 'border-red-500/20' },
};

export default function DistrictHeadDashboard() {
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
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">My Projects</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and track your assigned projects</p>
        </div>
        <Link
          to="/district-head/tasks"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-indigo-200/50 active:scale-[0.98] self-start"
        >
          <FiCheckSquare size={16} />
          Manage Tasks
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200/60 text-red-600 rounded-xl text-sm font-medium animate-fade-in">{error}</div>
      )}

      {projects.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center mx-auto mb-4">
            <FiFolder className="text-gray-300" size={28} />
          </div>
          <p className="text-gray-500 font-medium">No projects assigned yet</p>
          <p className="text-gray-400 text-sm mt-1">Projects will appear here once assigned to you</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
          {projects.map((project) => {
            const sc = statusConfig[project.status] || statusConfig.LEAD;
            return (
              <div
                key={project._id}
                className="card-hover bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-5 group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 text-sm leading-snug flex-1 min-w-0 mr-2 group-hover:text-indigo-600 transition-colors">
                    {project.title}
                  </h3>
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border shrink-0 ${sc.bg} ${sc.text} ${sc.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}></span>
                    {project.status}
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <FiUser size={13} className="text-gray-400 shrink-0" />
                    <span className="truncate">{project.clientName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <FiMapPin size={13} className="text-gray-400 shrink-0" />
                    <span className="truncate">{project.location || 'No location'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <FiCalendar size={13} className="shrink-0" />
                    <span>{new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <FiCheckSquare size={13} />
                    <span>{project.taskCount || 0} tasks</span>
                  </div>
                  <Link
                    to="/district-head/tasks"
                    className="inline-flex items-center gap-1 text-xs text-indigo-500 font-semibold hover:text-indigo-700 transition-colors group/link"
                  >
                    View Tasks
                    <FiArrowRight size={12} className="group-hover/link:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
