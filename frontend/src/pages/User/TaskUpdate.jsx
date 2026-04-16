import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiArrowLeft, FiMapPin, FiUpload, FiCheck, FiSend, FiFileText, FiLayers, FiMessageSquare, FiImage } from 'react-icons/fi';

const taskStatusConfig = {
  PENDING: { bg: 'bg-amber-500/10', text: 'text-amber-600', dot: 'bg-amber-400', border: 'border-amber-500/20' },
  IN_PROGRESS: { bg: 'bg-blue-500/10', text: 'text-blue-600', dot: 'bg-blue-400', border: 'border-blue-500/20' },
  COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-400', border: 'border-emerald-500/20' },
};

export default function TaskUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '' });

  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [images, setImages] = useState([]);
  const [gps, setGps] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    fetchTask();
  }, [id]);

  const fetchTask = async () => {
    try {
      const res = await API.get(`/tasks/${id}`);
      setTask(res.data);
      setStatus(res.data.status || 'PENDING');
      setRemarks(res.data.remarks || '');
    } catch {
      showToast('Failed to load task', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3000);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGps({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGpsLoading(false);
        showToast('Location captured successfully');
      },
      (err) => {
        showToast(`Location error: ${err.message}`, 'error');
        setGpsLoading(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('status', status);
      formData.append('remarks', remarks);

      if (gps) {
        formData.append('gpsLocation', JSON.stringify(gps));
      }

      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }

      await API.put(`/tasks/${id}/update`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Task updated successfully');
      setTimeout(() => navigate('/user/dashboard'), 1500);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update task', 'error');
    } finally {
      setSubmitting(false);
    }
  };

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

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <FiFileText className="text-gray-400" size={24} />
        </div>
        <p className="text-gray-500 font-medium">Task not found</p>
        <Link to="/user/dashboard" className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const currentStatus = taskStatusConfig[task.status] || taskStatusConfig.PENDING;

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

      {/* Back Link */}
      <Link
        to="/user/dashboard"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 font-medium mb-6 transition-colors group"
      >
        <FiArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Tasks
      </Link>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Task Details Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6">
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                <FiFileText className="text-white" size={18} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">{task.title}</h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/60">
              <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center">
                <FiLayers size={14} className="text-gray-400" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Project</p>
                <p className="text-sm text-gray-800 font-medium">{task.projectId?.title || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/60">
              <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center">
                <div className={`w-3 h-3 rounded-full ${currentStatus.dot}`}></div>
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Current Status</p>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border mt-0.5 ${currentStatus.bg} ${currentStatus.text} ${currentStatus.border}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot}`}></span>
                  {task.status?.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>

          {task.description && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
            </div>
          )}
        </div>

        {/* Update Form Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <FiSend className="text-white" size={14} />
            </div>
            Update Task
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</label>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(taskStatusConfig).map(([key, config]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatus(key)}
                    className={`px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider border-2 transition-all duration-200 ${
                      status === key
                        ? `${config.bg} ${config.text} ${config.border} ring-2 ring-offset-2 ring-${key === 'COMPLETED' ? 'emerald' : key === 'IN_PROGRESS' ? 'blue' : 'amber'}-200`
                        : 'bg-gray-50 text-gray-400 border-gray-100 hover:border-gray-200 hover:text-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${status === key ? config.dot : 'bg-gray-300'}`}></span>
                      {key.replace('_', ' ')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Upload Images</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all duration-200 group">
                <div className="w-10 h-10 rounded-xl bg-gray-50 group-hover:bg-indigo-100/50 flex items-center justify-center mb-2 transition-colors">
                  <FiUpload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={20} />
                </div>
                <span className="text-sm text-gray-500 group-hover:text-indigo-500 font-medium transition-colors">
                  {images.length > 0 ? `${images.length} file(s) selected` : 'Click to upload images'}
                </span>
                <span className="text-xs text-gray-400 mt-0.5">PNG, JPG up to 10MB each</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImages(Array.from(e.target.files))}
                />
              </label>
              {images.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {images.map((file, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-medium border border-indigo-100">
                      <FiImage size={12} />
                      {file.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* GPS Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">GPS Location</label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={gpsLoading}
                className={`flex items-center gap-3 px-4 py-3 border-2 rounded-xl text-sm transition-all duration-200 ${
                  gps
                    ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-gray-700'
                } disabled:opacity-50`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${gps ? 'bg-emerald-100' : 'bg-gray-50'}`}>
                  {gps ? (
                    <FiCheck className="text-emerald-500" size={16} />
                  ) : (
                    <FiMapPin className={`${gpsLoading ? 'text-indigo-500 animate-pulse-soft' : 'text-gray-400'}`} size={16} />
                  )}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-xs">
                    {gpsLoading ? 'Getting location...' : gps ? 'Location captured' : 'Get Current Location'}
                  </p>
                  {gps && (
                    <p className="text-[11px] text-emerald-600/70 mt-0.5">
                      {gps.latitude.toFixed(6)}, {gps.longitude.toFixed(6)}
                    </p>
                  )}
                </div>
              </button>
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Remarks</label>
              <div className="relative">
                <div className="absolute top-3 left-3.5 pointer-events-none">
                  <FiMessageSquare className="text-gray-400" size={15} />
                </div>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none resize-none text-gray-800 transition-all duration-200 hover:border-gray-300 placeholder:text-gray-400"
                  rows={4}
                  placeholder="Add your remarks here..."
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md hover:shadow-indigo-200/50 active:scale-[0.98]"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <FiSend size={16} />
                    Submit Update
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/user/dashboard')}
                className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
