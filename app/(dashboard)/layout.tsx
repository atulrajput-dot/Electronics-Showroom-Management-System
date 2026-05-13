import Sidebar from "../components/shared/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="lg:ml-64 pt-16 lg:pt-4 p-4">
        {children}
      </main>
    </div>
  );
}