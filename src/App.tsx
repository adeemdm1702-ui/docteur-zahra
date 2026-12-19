import React, { useState } from 'react';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { CinematicIntro } from './components/CinematicIntro';
import { PublicWebsite } from './components/PublicWebsite';
import { DoctorLogin } from './components/DoctorLogin';
import { DashboardLayout } from './components/DashboardLayout';
import { LuxuryAtmosphere } from './components/LuxuryAtmosphere';

const AppContent: React.FC = () => {
  const { viewMode, isAuthenticated, language } = useClinic();
  const [introDone, setIntroDone] = useState(false);

  return (
    <>
      <LuxuryAtmosphere />
      {viewMode === 'public' && !introDone && (
        <CinematicIntro language={language} onComplete={() => setIntroDone(true)} />
      )}

      {viewMode === 'public' && <PublicWebsite />}
      {viewMode === 'login' && <DoctorLogin />}
      {viewMode === 'admin' && isAuthenticated && <DashboardLayout />}
      {viewMode === 'admin' && !isAuthenticated && <DoctorLogin />}
    </>
  );
};

export default function App() {
  return (
    <ClinicProvider>
      <AppContent />
    </ClinicProvider>
  );
}
