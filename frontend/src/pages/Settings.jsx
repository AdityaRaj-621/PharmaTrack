
import { useState } from "react";
import {
  Store,
  User,
  Bell,
  SlidersHorizontal,
  Save,
  Lock,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Package,
  RotateCcw,
  CheckCircle,
} from "lucide-react";

function Settings() {
  const [activeTab, setActiveTab] = useState("store");
  const [savedMessage, setSavedMessage] = useState("");

  const [storeData, setStoreData] = useState({
    storeName: "PharmaTrack Medical Store",
    ownerName: "Rahul Sharma",
    email: "pharmatrack@gmail.com",
    phone: "9876543210",
    address: "Kochi, Kerala, India",
  });

  const [accountData, setAccountData] = useState({
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] = useState({
    expiryAlerts: true,
    lowStockAlerts: true,
    returnAlerts: true,
    dailySummary: false,
  });

  const [preferences, setPreferences] = useState({
    currency: "INR",
    dateFormat: "DD/MM/YYYY",
    dashboardView: "OVERVIEW",
  });

  const tabs = [
    { id: "store", label: "Store Profile", icon: Store },
    { id: "account", label: "Account", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  ];

  const showSavedMessage = (message) => {
    setSavedMessage(message);

    window.setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  const handleStoreChange = (e) => {
    const { name, value } = e.target;

    setStoreData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAccountChange = (e) => {
    const { name, value } = e.target;

    setAccountData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNotificationChange = (name) => {
    setNotifications((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handlePreferenceChange = (e) => {
    const { name, value } = e.target;

    setPreferences((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAccountSave = (e) => {
    e.preventDefault();

    if (
      accountData.newPassword &&
      accountData.newPassword !== accountData.confirmPassword
    ) {
      setSavedMessage("New passwords do not match.");
      return;
    }

    if (
      accountData.newPassword &&
      accountData.newPassword.length < 8
    ) {
      setSavedMessage("Password must contain at least 8 characters.");
      return;
    }

    if (
      accountData.newPassword &&
      !accountData.currentPassword
    ) {
      setSavedMessage("Enter your current password first.");
      return;
    }

    setAccountData((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));

    showSavedMessage("Account settings saved successfully.");
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (activeTab === "store") {
      showSavedMessage("Store profile saved successfully.");
    } else if (activeTab === "preferences") {
      showSavedMessage("Preferences saved successfully.");
    } else if (activeTab === "notifications") {
      showSavedMessage("Notification settings saved successfully.");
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
          Manage your pharmacy information and application preferences.
        </p>
      </div>

      {/* Saved Message */}
      {savedMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3">
          <CheckCircle size={18} className="text-green-400" />
          <p className="text-sm text-green-400">
            {savedMessage}
          </p>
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
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSavedMessage("");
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

          {/* Store Profile */}
          {activeTab === "store" && (
            <form onSubmit={handleSave} className="space-y-6">

              <SectionHeading
                title="Store Profile"
                description="Manage your pharmacy's basic information."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <FormInput
                  label="Store Name"
                  name="storeName"
                  value={storeData.storeName}
                  onChange={handleStoreChange}
                  icon={<Store size={16} />}
                />

                <FormInput
                  label="Owner Name"
                  name="ownerName"
                  value={storeData.ownerName}
                  onChange={handleStoreChange}
                  icon={<User size={16} />}
                />

                <FormInput
                  label="Email Address"
                  name="email"
                  value={storeData.email}
                  onChange={handleStoreChange}
                  icon={<Mail size={16} />}
                  type="email"
                />

                <FormInput
                  label="Phone Number"
                  name="phone"
                  value={storeData.phone}
                  onChange={handleStoreChange}
                  icon={<Phone size={16} />}
                />

                <div className="md:col-span-2">
                  <FormInput
                    label="Store Address"
                    name="address"
                    value={storeData.address}
                    onChange={handleStoreChange}
                    icon={<MapPin size={16} />}
                  />
                </div>

              </div>

              <SaveButton />
            </form>
          )}

          {/* Account Settings */}
          {activeTab === "account" && (
            <form onSubmit={handleAccountSave} className="space-y-6">

              <SectionHeading
                title="Account Settings"
                description="Manage your personal account and password."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <FormInput
                  label="Full Name"
                  name="name"
                  value={accountData.name}
                  onChange={handleAccountChange}
                  icon={<User size={16} />}
                />

                <FormInput
                  label="Email Address"
                  name="email"
                  value={accountData.email}
                  onChange={handleAccountChange}
                  icon={<Mail size={16} />}
                  type="email"
                />

              </div>

              <div className="border-t border-white/10 pt-6 space-y-5">

                <div>
                  <h3 className="text-sm font-medium text-white">
                    Change Password
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Leave password fields empty if you do not want to change it.
                  </p>
                </div>

                <div className="space-y-4">

                  <FormInput
                    label="Current Password"
                    name="currentPassword"
                    value={accountData.currentPassword}
                    onChange={handleAccountChange}
                    type="password"
                    icon={<Lock size={16} />}
                  />

                  <FormInput
                    label="New Password"
                    name="newPassword"
                    value={accountData.newPassword}
                    onChange={handleAccountChange}
                    type="password"
                    icon={<Lock size={16} />}
                  />

                  <FormInput
                    label="Confirm New Password"
                    name="confirmPassword"
                    value={accountData.confirmPassword}
                    onChange={handleAccountChange}
                    type="password"
                    icon={<Lock size={16} />}
                  />

                </div>
              </div>

              <SaveButton />
            </form>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <form onSubmit={handleSave} className="space-y-6">

              <SectionHeading
                title="Notifications"
                description="Choose which alerts you want to receive."
              />

              <div className="space-y-3">

                <ToggleSetting
                  icon={<AlertTriangle size={18} />}
                  title="Medicine Expiry Alerts"
                  description="Get notified when medicine batches are nearing expiry."
                  checked={notifications.expiryAlerts}
                  onChange={() => handleNotificationChange("expiryAlerts")}
                />

                <ToggleSetting
                  icon={<Package size={18} />}
                  title="Low Stock Alerts"
                  description="Get notified when medicine quantities fall below the threshold."
                  checked={notifications.lowStockAlerts}
                  onChange={() => handleNotificationChange("lowStockAlerts")}
                />

                <ToggleSetting
                  icon={<RotateCcw size={18} />}
                  title="Return Request Alerts"
                  description="Receive notifications about pending medicine returns."
                  checked={notifications.returnAlerts}
                  onChange={() => handleNotificationChange("returnAlerts")}
                />

                <ToggleSetting
                  icon={<Mail size={18} />}
                  title="Daily Summary"
                  description="Receive a daily summary of inventory activity."
                  checked={notifications.dailySummary}
                  onChange={() => handleNotificationChange("dailySummary")}
                />

              </div>

              <SaveButton />
            </form>
          )}

          {/* Preferences */}
          {activeTab === "preferences" && (
            <form onSubmit={handleSave} className="space-y-6">

              <SectionHeading
                title="Application Preferences"
                description="Customize how information is displayed."
              />

              <div className="space-y-5">

                <SelectSetting
                  label="Currency"
                  description="Select the currency used for prices."
                  name="currency"
                  value={preferences.currency}
                  onChange={handlePreferenceChange}
                  options={[
                    { value: "INR", label: "Indian Rupee (₹)" },
                    { value: "USD", label: "US Dollar ($)" },
                    { value: "EUR", label: "Euro (€)" },
                  ]}
                />

                <SelectSetting
                  label="Date Format"
                  description="Choose how dates appear throughout the application."
                  name="dateFormat"
                  value={preferences.dateFormat}
                  onChange={handlePreferenceChange}
                  options={[
                    { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                    { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                    { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                  ]}
                />

                <SelectSetting
                  label="Dashboard View"
                  description="Choose the default dashboard layout."
                  name="dashboardView"
                  value={preferences.dashboardView}
                  onChange={handlePreferenceChange}
                  options={[
                    { value: "OVERVIEW", label: "Overview" },
                    { value: "INVENTORY", label: "Inventory Focus" },
                    { value: "ALERTS", label: "Alerts Focus" },
                  ]}
                />

              </div>

              <SaveButton />
            </form>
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
            Your account settings and access permissions will be protected
            through Django authentication and role-based permissions
            when backend integration is completed.
          </p>
        </div>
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
          className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 pr-4 text-sm text-white outline-none focus:border-white/30 ${
            icon ? "pl-10" : "pl-4"
          }`}
        />
      </div>
    </div>
  );
}

// Save button
function SaveButton() {
  return (
    <div className="flex justify-end pt-4 border-t border-white/10">
      <button
        type="submit"
        className="silver-btn flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium"
      >
        <Save size={16} />
        Save Changes
      </button>
    </div>
  );
}

// Toggle setting
function ToggleSetting({
  icon,
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-white/10 bg-white/5">

      <div className="flex items-start gap-3">
        <span className="text-gray-400 mt-1">
          {icon}
        </span>

        <div>
          <h3 className="text-sm text-white">
            {title}
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative w-11 h-6 shrink-0 rounded-full transition-colors ${
          checked ? "bg-white" : "bg-gray-700"
        }`}
      >
        <span
          className={`absolute top-1 w-4 h-4 rounded-full transition-all ${
            checked
              ? "left-6 bg-black"
              : "left-1 bg-white"
          }`}
        />
      </button>

    </div>
  );
}

// Reusable select setting
function SelectSetting({
  label,
  description,
  name,
  value,
  onChange,
  options,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h3 className="text-sm text-white">
          {label}
        </h3>

        <p className="text-xs text-gray-500 mt-1">
          {description}
        </p>
      </div>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none focus:border-white/30"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Settings;
