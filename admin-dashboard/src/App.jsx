import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Navbar from './components/Navbar';
import DashboardOverview from './components/DashboardOverview';
import EmergencyReports from './components/EmergencyReports';
import LiveMap from './components/LiveMap';
import RescuersManagement from './components/RescuersManagement';
import CaseManagement from './components/CaseManagement';
import AnalyticsView from './components/AnalyticsView';
import AdoptionManagement from './components/AdoptionManagement';

import { 
  subscribeToCases, 
  subscribeToRescuers, 
  subscribeToOrganizations,
  updateCaseStatus,
  assignRescuerToCase,
  updateRescuerStatus,
  registerRescuer,
  addOrganization
} from './services/dbService';

import { Loader2 } from 'lucide-react';

function DashboardContent() {
  const { user, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'reports' | 'map' | 'rescuers' | 'cases' | 'analytics'

  // Firestore Real-Time Data State
  const [cases, setCases] = useState([]);
  const [rescuers, setRescuers] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  useEffect(() => {
    if (isAdmin) {
      const unsubCases = subscribeToCases(setCases);
      const unsubRescuers = subscribeToRescuers(setRescuers);
      const unsubOrgs = subscribeToOrganizations(setOrganizations);

      return () => {
        unsubCases && unsubCases();
        unsubRescuers && unsubRescuers();
        unsubOrgs && unsubOrgs();
      };
    }
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Verifying Control Center Authorization...</p>
      </div>
    );
  }

  // If not authenticated as Admin, show Login portal
  if (!user || !isAdmin) {
    return <Login />;
  }

  const handleUpdateStatus = async (caseId, nextStatus, noteText) => {
    await updateCaseStatus(caseId, nextStatus, noteText);
  };

  const handleAssignRescuer = async (caseId, rescuer) => {
    await assignRescuerToCase(caseId, rescuer);
  };

  const handleApproveRescuer = async (id) => {
    await updateRescuerStatus(id, 'Approved');
  };

  const handleRejectRescuer = async (id) => {
    await updateRescuerStatus(id, 'Rejected');
  };

  const handleRegisterRescuer = async (formData) => {
    await registerRescuer(formData);
  };

  const handleAddOrganization = async (orgData) => {
    await addOrganization(orgData);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf7]">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Body Container */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <DashboardOverview 
            cases={cases} 
            rescuers={rescuers} 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'adoptions' && (
          <AdoptionManagement />
        )}

        {activeTab === 'reports' && (
          <EmergencyReports 
            cases={cases} 
            rescuers={rescuers}
            onUpdateStatus={handleUpdateStatus} 
            onAssignRescuer={handleAssignRescuer} 
          />
        )}

        {activeTab === 'map' && (
          <LiveMap 
            cases={cases} 
            onSelectCase={(c) => setActiveTab('reports')} 
          />
        )}

        {activeTab === 'rescuers' && (
          <RescuersManagement 
            rescuers={rescuers}
            organizations={organizations}
            onApproveRescuer={handleApproveRescuer}
            onRejectRescuer={handleRejectRescuer}
            onRegisterRescuer={handleRegisterRescuer}
            onAddOrganization={handleAddOrganization}
          />
        )}

        {activeTab === 'cases' && (
          <CaseManagement 
            cases={cases}
            rescuers={rescuers}
            onUpdateStatus={handleUpdateStatus}
            onAssignRescuer={handleAssignRescuer}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView cases={cases} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 mt-auto">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 AniCare Administrator Control Center. Standalone Application.</p>
          <div className="flex items-center gap-2 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Running on Port 5174</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
