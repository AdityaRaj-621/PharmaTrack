import { useCallback, useEffect, useState } from "react";

import {
  Pill,
  Boxes,
  RotateCcw,
  AlertTriangle,
  Clock,
  Package,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/common/StatCard";
import axiosInstance from "../api/axiosInstance";

function formatDate(value) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN");
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("dashboard/");
      setDashboardData(response.data);
    } catch (err) {
      console.error("Dashboard API Error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    axiosInstance
      .get("dashboard/")
      .then((response) => {
        if (!active) return;
        setDashboardData(response.data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Dashboard API Error:", err);
        setError("Unable to load dashboard statistics.");
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const statistics = [
    {
      title: "Total Medicines",
      value: dashboardData?.total_medicines ?? 0,
      description: "REGISTERED MEDICINES",
      icon: Pill,
    },
    {
      title: "Total Batches",
      value: dashboardData?.total_batches ?? 0,
      description: "INVENTORY BATCHES",
      icon: Boxes,
    },
    {
      title: "Pending Returns",
      value: dashboardData?.pending_returns ?? 0,
      description: "AWAITING APPROVAL",
      icon: RotateCcw,
    },
    {
      title: "Expired Batches",
      value: dashboardData?.expired_batches ?? 0,
      description: "REQUIRES ATTENTION",
      icon: AlertTriangle,
    },
    {
      title: "Expiring Soon",
      value: dashboardData?.expiring_soon ?? 0,
      description: "WITHIN 30 DAYS",
      icon: Clock,
    },
    {
      title: "Low Stock",
      value: dashboardData?.low_stock ?? 0,
      description: "BELOW 20 UNITS",
      icon: Package,
    },
  ];

  const expiringBatches = dashboardData?.expiring_batches ?? [];
  const expiredBatchDetails = dashboardData?.expired_batch_details ?? [];
  const lowStockBatches = dashboardData?.low_stock_batches ?? [];

  return (
    <div className="space-y-10 animate-entry">

      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-3">
            OVERVIEW / INVENTORY INTELLIGENCE
          </p>

          <h2 className="font-serif italic text-5xl">
            Store Overview.
          </h2>

          <p className="text-sm text-gray-400 mt-3">
            Monitor your medicine inventory and store operations.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardData}
          disabled={loading}
          className="glass flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono text-gray-300 hover:text-white transition disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Error Message */}
      {error && (
        <div className="border border-red-500/20 bg-red-500/5 rounded-xl p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Statistics Grid */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

          {statistics.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={loading ? "..." : item.value}
              description={item.description}
              icon={item.icon}
            />
          ))}

        </div>
      </section>

      {/* Expiring Soon Table */}
      <section className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-yellow-400 mb-1">
              EXPIRY ALERTS
            </p>
            <h3 className="font-serif text-2xl">
              Expiring Within 30 Days
            </h3>
          </div>
          <span className="font-mono text-xs text-gray-400">
            {loading ? "..." : `${expiringBatches.length} BATCHES`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-max">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] tracking-widest text-gray-500">
                <th className="py-3 pr-4">MEDICINE</th>
                <th className="py-3 pr-4">BATCH NUMBER</th>
                <th className="py-3 pr-4">EXPIRY DATE</th>
                <th className="py-3">QUANTITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-10 text-center text-sm text-gray-500">
                    Loading expiring batches...
                  </td>
                </tr>
              ) : expiringBatches.length > 0 ? (
                expiringBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-white/5 transition">
                    <td className="py-4 pr-4 text-sm font-medium text-white">
                      {batch.medicine__name}
                    </td>
                    <td className="py-4 pr-4 text-xs font-mono text-gray-400">
                      {batch.batch_number}
                    </td>
                    <td className="py-4 pr-4 text-sm text-yellow-400">
                      {formatDate(batch.expiry_date)}
                    </td>
                    <td className="py-4 text-sm text-gray-300">
                      {batch.quantity} units
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-10 text-center text-sm text-gray-500">
                    {error
                      ? "Expiring batches could not be loaded."
                      : "No batches expiring within 30 days."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expired & Low Stock Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Expired Batches */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-red-400 mb-1">
                EXPIRED
              </p>
              <h3 className="font-serif text-2xl">
                Expired Batches
              </h3>
            </div>
            <span className="font-mono text-xs text-gray-400">
              {loading ? "..." : `${expiredBatchDetails.length} BATCHES`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-max">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[10px] tracking-widest text-gray-500">
                  <th className="py-3 pr-4">MEDICINE</th>
                  <th className="py-3 pr-4">BATCH</th>
                  <th className="py-3 pr-4">EXPIRED ON</th>
                  <th className="py-3">QTY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-sm text-gray-500">
                      Loading expired batches...
                    </td>
                  </tr>
                ) : expiredBatchDetails.length > 0 ? (
                  expiredBatchDetails.map((batch) => (
                    <tr key={batch.id} className="hover:bg-white/5 transition">
                      <td className="py-3.5 pr-4 text-sm text-white">
                        {batch.medicine__name}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-mono text-gray-400">
                        {batch.batch_number}
                      </td>
                      <td className="py-3.5 pr-4 text-sm text-red-400">
                        {formatDate(batch.expiry_date)}
                      </td>
                      <td className="py-3.5 text-sm text-gray-300">
                        {batch.quantity}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-sm text-gray-500">
                      {error
                        ? "Expired batches could not be loaded."
                        : "No expired batches in stock."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Batches */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-orange-400 mb-1">
                REORDER
              </p>
              <h3 className="font-serif text-2xl">
                Low Stock Batches
              </h3>
            </div>
            <span className="font-mono text-xs text-gray-400">
              {loading ? "..." : `${lowStockBatches.length} BATCHES`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-max">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[10px] tracking-widest text-gray-500">
                  <th className="py-3 pr-4">MEDICINE</th>
                  <th className="py-3 pr-4">BATCH</th>
                  <th className="py-3">QTY LEFT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-sm text-gray-500">
                      Loading low stock batches...
                    </td>
                  </tr>
                ) : lowStockBatches.length > 0 ? (
                  lowStockBatches.map((batch) => (
                    <tr key={batch.id} className="hover:bg-white/5 transition">
                      <td className="py-3.5 pr-4 text-sm text-white">
                        {batch.medicine__name}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-mono text-gray-400">
                        {batch.batch_number}
                      </td>
                      <td className="py-3.5 text-sm text-orange-400">
                        {batch.quantity} units
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-sm text-gray-500">
                      {error
                        ? "Low stock batches could not be loaded."
                        : "No low stock batches."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </section>

    </div>
  );
}

export default Dashboard;
