
import {
  Pill,
  Boxes,
  RotateCcw,
  AlertTriangle,
  Clock,
  Package
} from "lucide-react";

import StatCard from "../components/common/StatCard";

function Dashboard() {

  const statistics = [
    {
      title: "Total Medicines",
      value: "120",
      description: "REGISTERED MEDICINES",
      icon: Pill,
    },
    {
      title: "Total Batches",
      value: "248",
      description: "INVENTORY BATCHES",
      icon: Boxes,
    },
    {
      title: "Pending Returns",
      value: "08",
      description: "AWAITING APPROVAL",
      icon: RotateCcw,
    },
    {
      title: "Expired Batches",
      value: "03",
      description: "REQUIRES ATTENTION",
      icon: AlertTriangle,
    },
    {
      title: "Expiring Soon",
      value: "12",
      description: "WITHIN 30 DAYS",
      icon: Clock,
    },
    {
      title: "Low Stock",
      value: "05",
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

      {/* Statistics Grid */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

          {statistics.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={item.value}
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
