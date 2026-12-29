
import { useEffect, useState } from "react";

import {
  Pill,
  Boxes,
  RotateCcw,
  AlertTriangle,
  Clock,
  Package,
} from "lucide-react";

import StatCard from "../components/common/StatCard";
import axiosInstance from "../api/axiosInstance";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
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
    };

    fetchDashboardData();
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
      description: "BELOW STOCK LIMIT",
      icon: Package,
    },
  ];

  return (
    <div className="space-y-10 animate-entry">

      {/* Welcome Section */}
      <section>
        <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-3">
          OVERVIEW / INVENTORY INTELLIGENCE
        </p>

        <h2 className="font-serif italic text-5xl">
          Store Overview.
        </h2>

        <p className="text-sm text-gray-400 mt-3">
          Monitor your medicine inventory and store operations.
        </p>
      </section>

      {/* Error Message */}
      {error && (
        <p className="text-sm text-red-400">
          {error}
        </p>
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

    </div>
  );
}

export default Dashboard;
