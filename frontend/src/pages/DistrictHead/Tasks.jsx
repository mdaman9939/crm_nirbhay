import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FiPlus, FiX, FiCheckSquare, FiUser, FiFileText, FiLayers } from 'react-icons/fi';

const taskStatusConfig = {
  PENDING: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-400', border: 'border-amber-500/20', barColor: 'bg-amber-400', barWidth: 'w-[15%]' },
  IN_PROGRESS: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-400', border: 'border-blue-500/20', barColor: 'bg-blue-500', barWidth: 'w-1/2' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-400', border: 'border-emerald-500/20', barColor: 'bg-emerald-500', barWidth: 'w-full' },
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '' });
  const [fieldWorkers, setFieldWorkers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: '',
    assignedTo: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3000);
  };

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        API.get('/tasks'),
        API.get('/projects'),
        API.get('/auth/users'),
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
      setFieldWorkers(usersRes.data);
    } catch {
      showToastMsg('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/tasks', form);
      showToastMsg('Task created successfully');
      setShowForm(false);
      setForm({ title: '', description: '', projectId: '', assignedTo: '' });
      fetchData();
    } catch (err) {
      showToastMsg(err.response?.data?.message || 'Failed to create task', 'error');
    }
  };

  // Group tasks by project
  const groupedTasks = tasks.reduce((acc, task) => {
    const projectName = task.projectId?.title || 'Unassigned';
    if (!acc[projectName]) acc[projectName] = [];
    acc[projectName].push(task);
    return acc;
  }, {});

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
      {/* Toast */}
      {toast.message && (
        <div className="fixed top-6 right-6 z-50 animate-slide-in-right">
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg backdrop-blur-sm border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-500/90 border-red-400/30 text-white'
              : 'bg-emerald-500/90 border-emerald-400/30 text-white'
          }`}>
            <div className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-red-200' : 'bg-emerald-200'} animate-pulse-soft`}></div>
            {toast.message}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">Task Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create and manage tasks across your projects</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm active:scale-[0.98] self-start ${
            showForm
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
              : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 hover:shadow-md hover:shadow-indigo-200/50'
          }`}
        >
          {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
          {showForm ? 'Cancel' : 'New Task'}
        </button>
      </div>

      {/* Create Task Form */}
      {showForm && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6 mb-8 animate-slide-down">
          <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <FiPlus className="text-white" size={14} />
            </div>
            Create New Task
          </h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Title</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiFileText className="text-gray-400" size={15} />
                  </div>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none text-gray-800 transition-all duration-200 hover:border-gray-300 placeholder:text-gray-400"
                    placeholder="Task title"
                  />
                </div>
              </div>

              {/* Project */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Project</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FiLayers className="text-gray-400" size={15} />
                  </div>
                  <select
                    required
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none text-gray-800 bg-white transition-all duration-200 hover:border-gray-300 appearance-none"
                  >
                    <option value="">Select Project</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none resize-none text-gray-800 transition-all duration-200 hover:border-gray-300 placeholder:text-gray-400"
                rows={3}
                placeholder="Describe the task..."
              />
            </div>

            {/* Assign To */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Assign To</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FiUser className="text-gray-400" size={15} />
                </div>
                <select
                  value={form.assignedTo}
                  onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none text-gray-800 bg-white transition-all duration-200 hover:border-gray-300 appearance-none"
                >
                  <option value="">Select Field Worker</option>
                  {fieldWorkers.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-8 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-indigo-200/50 active:scale-[0.98]"
              >
                Create Task
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grouped Tasks */}
      {Object.keys(groupedTasks).length === 0 ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center mx-auto mb-4">
            <FiCheckSquare className="text-gray-300" size={28} />
          </div>
          <p className="text-gray-500 font-medium">No tasks found</p>
          <p className="text-gray-400 text-sm mt-1">Create one to get started</p>
        </div>
      ) : (
        <div className="space-y-6 stagger-children">
          {Object.entries(groupedTasks).map(([projectName, projectTasks]) => (
            <div key={projectName} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden hover:shadow-md transition-shadow duration-300">
              {/* Project Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <FiLayers className="text-white" size={12} />
                  </div>
                  <h3 className="text-sm font-bold text-gray-800">{projectName}</h3>
                  <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-1">{projectTasks.length}</span>
                </div>
              </div>

              {/* Tasks */}
              <div className="divide-y divide-gray-50">
                {projectTasks.map((task) => {
                  const tc = taskStatusConfig[task.status] || taskStatusConfig.PENDING;
                  return (
                    <div key={task._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-gray-400 mt-1 truncate">{task.description}</p>
                        )}
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <FiUser size={11} className="text-gray-300" />
                          <p className="text-xs text-gray-400">
                            {task.assignedTo?.name || 'Unassigned'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${tc.bg} ${tc.text} ${tc.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`}></span>
                          {task.status?.replace('_', ' ')}
                        </div>
                        <div className="w-20 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                          <div className={`h-full rounded-full ${tc.barColor} ${tc.barWidth} transition-all duration-700`}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
