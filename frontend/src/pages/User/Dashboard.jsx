import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiCheckSquare, FiArrowRight, FiLayers } from 'react-icons/fi';

const taskStatusConfig = {
  PENDING: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-400', border: 'border-amber-500/20', accent: 'border-l-amber-400' },
  IN_PROGRESS: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-400', border: 'border-blue-500/20', accent: 'border-l-blue-400' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-400', border: 'border-emerald-500/20', accent: 'border-l-emerald-400' },
};

export default function UserDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get('/tasks');
        setTasks(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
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
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">My Tasks</h1>
        <p className="text-gray-500 text-sm mt-1">View and update your assigned tasks</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200/60 text-red-600 rounded-xl text-sm font-medium animate-fade-in">{error}</div>
      )}

      {tasks.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center mx-auto mb-4">
            <FiCheckSquare className="text-gray-300" size={28} />
          </div>
          <p className="text-gray-500 font-medium">No tasks assigned to you yet</p>
          <p className="text-gray-400 text-sm mt-1">Tasks will appear here once assigned</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
          {tasks.map((task) => {
            const tc = taskStatusConfig[task.status] || taskStatusConfig.PENDING;
            return (
              <Link
                key={task._id}
                to={`/user/tasks/${task._id}`}
                className={`card-hover block bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 border-l-4 ${tc.accent} p-5 group`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 text-sm flex-1 min-w-0 mr-2 leading-snug group-hover:text-indigo-600 transition-colors">
                    {task.title}
                  </h3>
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border shrink-0 ${tc.bg} ${tc.text} ${tc.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`}></span>
                    {task.status?.replace('_', ' ')}
                  </div>
                </div>

                {/* Project */}
                <div className="flex items-center gap-1.5 mb-2">
                  <FiLayers size={12} className="text-gray-300" />
                  <p className="text-xs text-gray-400 font-medium">
                    {task.projectId?.title || 'N/A'}
                  </p>
                </div>

                {/* Description */}
                {task.description && (
                  <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed">{task.description}</p>
                )}

                {/* Footer */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-indigo-500 font-semibold group-hover:text-indigo-700 transition-colors">
                    Update Task
                    <FiArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
