import { useState } from "react";
import {
  Store,
  User,
  Bell,
  SlidersHorizontal,
  Save,
  Lock,
  Mail,
  ShieldCheck,
  AlertTriangle,
  Package,
  RotateCcw,
  CheckCircle,
  Info,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

function getApiErrorMessage(error, fallback) {
  const data = error.response?.data;

  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages) ? messages.join(" ") : messages;
        return `${field}: ${message}`;
      })
      .join(" ");
  }

  return fallback;
}

function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("account");
  const [savedMessage, setSavedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "store", label: "Store Profile", icon: Store },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  ];

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrorMessage("");
    setSavedMessage("");
  };

  const handleAccountSave = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSavedMessage("");

    if (!passwordData.currentPassword || !passwordData.newPassword) {
      setErrorMessage("Please enter your current and new password.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrorMessage("New passwords do not match.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      const response = await axiosInstance.post("auth/change-password/", {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSavedMessage(
        response.data?.detail || "Password updated successfully."
      );
    } catch (error) {
      console.error("Change Password Error:", error);
      setErrorMessage(
        getApiErrorMessage(error, "Unable to update password.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-entry space-y-8">

      {/* Heading */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2">
          Administration / Settings
        </p>

        <h1 className="text-3xl font-serif italic text-white">
          Settings
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Manage your account credentials and review configuration status.
        </p>
      </div>

      {/* Feedback Messages */}
      {savedMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3">
          <CheckCircle size={18} className="text-green-400" />
          <p className="text-sm text-green-400">{savedMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
          <AlertTriangle size={18} className="text-red-400" />
          <p className="text-sm text-red-400">{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Sidebar Tabs */}
        <div className="glass rounded-2xl p-3 h-fit">

          <p className="px-3 py-3 text-xs uppercase tracking-widest text-gray-500 font-mono">
            Settings Menu
          </p>

          <div className="space-y-1">

            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSavedMessage("");
                    setErrorMessage("");
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                    activeTab === tab.id
                      ? "bg-white/10 text-white"
                      : "text-gray-500 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}

          </div>
        </div>

        {/* Main Settings Content */}
        <div className="lg:col-span-3 glass rounded-2xl p-6">

          {/* Account Settings */}
          {activeTab === "account" && (
            <form onSubmit={handleAccountSave} className="space-y-6">

              <SectionHeading
                title="Account Settings"
                description="Your authenticated profile is loaded from Django. Update your password below."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <FormInput
                  label="Username"
                  name="username"
                  value={user?.username || ""}
                  disabled
                  icon={<User size={16} />}
                />

                <FormInput
                  label="Role"
                  name="role"
                  value={user?.role || ""}
                  disabled
                  icon={<ShieldCheck size={16} />}
                />

                <div className="md:col-span-2">
                  <FormInput
                    label="Email Address"
                    name="email"
                    value={user?.email || "Not provided"}
                    disabled
                    icon={<Mail size={16} />}
                  />
                </div>

              </div>

              <div className="border-t border-white/10 pt-6 space-y-5">

                <div>
                  <h3 className="text-sm font-medium text-white">
                    Change Password
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Validated securely by Django password validators.
                  </p>
                </div>

                <div className="space-y-4">

                  <FormInput
                    label="Current Password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    type="password"
                    placeholder="Enter current password"
                    icon={<Lock size={16} />}
                    required
                  />

                  <FormInput
                    label="New Password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    type="password"
                    placeholder="Enter new password"
                    icon={<Lock size={16} />}
                    required
                  />

                  <FormInput
                    label="Confirm New Password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    type="password"
                    placeholder="Re-enter new password"
                    icon={<Lock size={16} />}
                    required
                  />

                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-white/10">
                <button
                  type="submit"
                  disabled={saving}
                  className="silver-btn flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          )}

          {/* Store Profile (Not yet persisted) */}
          {activeTab === "store" && (
            <div className="space-y-6">
              <SectionHeading
                title="Store Profile"
                description="Single medical store profile configuration."
              />

              <UnavailableBanner text="Store profile persistence is not implemented in the backend yet. No editable fields are saved here to avoid losing changes on refresh." />
            </div>
          )}

          {/* Notifications (Not yet persisted) */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <SectionHeading
                title="Notifications"
                description="Dashboard currently computes live alerts directly from inventory and return records."
              />

              <UnavailableBanner text="Notification preferences and email summaries are not yet backed by the API." />

              <div className="space-y-3 opacity-70">
                <ReadOnlyRow
                  icon={<AlertTriangle size={18} />}
                  title="Medicine Expiry Alerts"
                  description="Active on Dashboard for batches expiring within 30 days."
                />
                <ReadOnlyRow
                  icon={<Package size={18} />}
                  title="Low Stock Alerts"
                  description="Active on Dashboard for batches below 20 units."
                />
                <ReadOnlyRow
                  icon={<RotateCcw size={18} />}
                  title="Return Request Alerts"
                  description="Active on Dashboard for pending return requests."
                />
              </div>
            </div>
          )}

          {/* Preferences (Not yet persisted) */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              <SectionHeading
                title="Application Preferences"
                description="Current display defaults used across PharmaTrack."
              />

              <UnavailableBanner text="User-configurable display preferences are not persisted in the backend yet." />

              <div className="space-y-3 opacity-70">
                <ReadOnlyRow
                  icon={<SlidersHorizontal size={18} />}
                  title="Currency"
                  description="Indian Rupee (₹) — default."
                />
                <ReadOnlyRow
                  icon={<SlidersHorizontal size={18} />}
                  title="Date Format"
                  description="en-IN (DD/MM/YYYY) — default."
                />
                <ReadOnlyRow
                  icon={<SlidersHorizontal size={18} />}
                  title="Dashboard Thresholds"
                  description="Expiring soon: within 30 days · Low stock: below 20 units."
                />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Security Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-5">
        <ShieldCheck size={20} className="text-gray-400 mt-0.5" />

        <div>
          <h3 className="text-sm text-white font-medium">
            Account Security
          </h3>

          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Authentication uses Django REST Framework SimpleJWT with OWNER and
            STAFF role-based permissions enforced on the backend. Access and
            refresh tokens are stored in localStorage for local development;
            consider HttpOnly cookies before production deployment.
          </p>
        </div>
      </div>

    </div>
  );
}

function UnavailableBanner({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
      <Info size={18} className="text-gray-400 shrink-0 mt-0.5" />
      <p className="text-xs text-gray-400 leading-relaxed">{text}</p>
    </div>
  );
}

function ReadOnlyRow({ icon, title, description }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-white/5">
      <span className="text-gray-400 mt-0.5">{icon}</span>
      <div>
        <h3 className="text-sm text-white">{title}</h3>
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      </div>
    </div>
  );
}

// Section heading
function SectionHeading({ title, description }) {
  return (
    <div className="border-b border-white/10 pb-5">
      <h2 className="text-xl font-serif italic text-white">
        {title}
      </h2>

      <p className="text-xs text-gray-500 mt-2">
        {description}
      </p>
    </div>
  );
}

// Reusable form input
function FormInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon,
  disabled = false,
  required = false,
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-2">
        {label}
      </label>

      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </span>
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 pr-4 text-sm text-white outline-none focus:border-white/30 disabled:opacity-60 disabled:cursor-not-allowed ${
            icon ? "pl-10" : "pl-4"
          }`}
        />
      </div>
    </div>
  );
}

export default Settings;
