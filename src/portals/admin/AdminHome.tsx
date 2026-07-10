import { useState } from "react";

import { LoginGate } from "../../components/LoginGate";
import { GhostButton } from "../../components/ui";
import { useAuth } from "../../lib/auth";
import GamesTab from "./tabs/GamesTab";
import InsightsTab from "./tabs/InsightsTab";
import QrTab from "./tabs/QrTab";
import SettingsTab from "./tabs/SettingsTab";
import StaffTab from "./tabs/StaffTab";

const TABS = ["Games", "Staff", "Insights", "QR", "Settings"] as const;
type Tab = (typeof TABS)[number];

export default function AdminHome() {
  return (
    <LoginGate role="shop_admin" title="Shop Admin">
      <AdminDashboard />
    </LoginGate>
  );
}

function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>("Games");

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Shop Admin</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{profile?.email}</span>
          <GhostButton onClick={() => signOut()}>Sign out</GhostButton>
        </div>
      </header>

      <nav className="flex gap-2 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === "Games" && <GamesTab />}
      {tab === "Staff" && <StaffTab />}
      {tab === "Insights" && <InsightsTab />}
      {tab === "QR" && <QrTab />}
      {tab === "Settings" && <SettingsTab />}
    </div>
  );
}
