import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 via-white to-indigo-50/30">
      <Sidebar />
      <main className="flex-1 overflow-auto fancy-scroll">
        <div className="p-4 md:p-8 pt-16 md:pt-8 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
