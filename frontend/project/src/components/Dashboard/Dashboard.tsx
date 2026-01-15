import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { DashboardTab } from './DashboardTab';
import { ContentTab } from './ContentTab';
import { UsersTab } from './UsersTab';
import { SettingsTab } from './SettingsTab';

export function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" dir="rtl">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="mr-64 p-8">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'content' && <ContentTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}
