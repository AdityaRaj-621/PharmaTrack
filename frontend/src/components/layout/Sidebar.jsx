
import {
  LayoutDashboard,
  Pill,
  Boxes,
  Truck,
  PackageX,
  Users,
  Settings,
  LogOut,
  Cross,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/" },
      { name: "Medicines", icon: Pill, path: "/medicines" },
      { name: "Inventory", icon: Boxes, path: "/inventory" },
      { name: "Suppliers", icon: Truck, path: "/suppliers" },
      { name: "Returns", icon: PackageX, path: "/returns" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Staff", icon: Users, path: "/staff" },
      { name: "Settings", icon: Settings, path: "/settings" },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen border-r border-white/10 bg-[#0D0D0D] flex flex-col p-6">

      {/* Brand */}
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
          <Cross size={23} className="text-black" />
        </div>

        <div>
          <h1 className="font-mono text-sm font-bold tracking-widest">
            PHARMATRACK
          </h1>

          <p className="font-mono text-[9px] text-gray-500 tracking-widest">
            INVENTORY SYSTEM / 01
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-10">
        {navigation.map((section) => (
          <div key={section.title}>
            <p className="font-mono text-[10px] tracking-[0.25em] text-gray-500 mb-4">
              {section.title}
            </p>

            <div className="space-y-2">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-300 text-left ${
                        isActive
                          ? "bg-white text-black"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`
                    }
                  >
                    <Icon size={18} strokeWidth={1.6} />

                    <span className="font-sans text-sm">
                      {item.name}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Profile */}
      <div className="border-t border-white/10 pt-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
            <Users size={17} />
          </div>

          <div className="flex-1">
            <p className="text-sm font-medium">Store Owner</p>

            <p className="font-mono text-[9px] text-gray-500 tracking-widest">
              OWNER ACCOUNT
            </p>
          </div>

          <LogOut size={17} className="text-gray-500" />
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
