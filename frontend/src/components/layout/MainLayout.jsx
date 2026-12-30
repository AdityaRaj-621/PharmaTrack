import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

const ROUTE_TITLES = {
  "/": "Dashboard",
  "/medicines": "Medicines",
  "/inventory": "Inventory",
  "/suppliers": "Suppliers",
  "/returns": "Returns",
  "/staff": "Staff",
  "/settings": "Settings",
};

function MainLayout({ children, title }) {
  const location = useLocation();
  const resolvedTitle = title || ROUTE_TITLES[location.pathname] || "Dashboard";

  return (
    <div className="min-h-screen bg-obsidian text-white flex">

      <Sidebar />

      <main className="flex-1 min-w-0 p-8">

        <Header title={resolvedTitle} />

        {children}

      </main>

    </div>
  );
}

export default MainLayout;
