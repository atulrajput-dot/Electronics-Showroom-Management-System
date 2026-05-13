export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-4">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-500 text-sm">
            Total Products
          </h2>

          <p className="text-3xl font-bold mt-3">
            0
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-500 text-sm">
            Total Orders
          </h2>

          <p className="text-3xl font-bold mt-3">
            0
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-500 text-sm">
            Total Revenue
          </h2>

          <p className="text-3xl font-bold mt-3">
            $0
          </p>
        </div>

      </div>
    </div>
  );
}