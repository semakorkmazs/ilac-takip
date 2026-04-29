import React, { useState, useEffect } from 'react';
import { Home, Camera, Calendar, Bell, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import CalendarView from './components/CalendarView';
import Auth from './components/Auth';
import { useLocalStorage } from './hooks/useLocalStorage';
import { requestNotificationPermission, checkAndSendNotifications } from './utils/notificationEngine';

function MainApp({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Isolate data by user email
  const [medications, setMedications] = useLocalStorage(`medications_${currentUser}`, []);
  const [logs, setLogs] = useLocalStorage(`logs_${currentUser}`, []);
  const [permissionsGranted, setPermissionsGranted] = useState(false);

  useEffect(() => {
    // Request permission on load
    requestNotificationPermission().then(granted => {
      setPermissionsGranted(granted);
    });

    // Check notifications every minute
    const interval = setInterval(() => {
      checkAndSendNotifications(medications, logs, setLogs);
      handleDelayedNotifications();
    }, 60000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medications, logs]);

  const handleDelayedNotifications = () => {
    // Delayed notifications logic (simplified)
  };

  const handleAddMedication = (newMed) => {
    setMedications(prev => [...prev, newMed]);
    setActiveTab('dashboard');
  };

  const handleLogAction = (medId, time, status) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    setLogs(prev => {
      const existingLogIndex = prev.findIndex(l => l.medId === medId && l.date === todayStr && l.scheduledTime === time);
      
      if (existingLogIndex >= 0) {
        const newLogs = [...prev];
        newLogs[existingLogIndex].status = status;
        return newLogs;
      } else {
        const med = medications.find(m => m.id === medId);
        return [...prev, {
          id: Date.now().toString(),
          medId,
          medName: med ? med.name : 'Bilinmeyen',
          dosage: med ? med.dosage : '',
          date: todayStr,
          scheduledTime: time,
          status,
          delayToleranceHours: med ? med.delayToleranceHours : 2
        }];
      }
    });
  };

  return (
    <>
      <header className="app-header">
        <div>
          <h1 className="header-title">İlaç Takip</h1>
          <span className="text-xs text-gray-400">{currentUser}</span>
        </div>
        
        <div className="flex gap-3">
          {!permissionsGranted && (
            <button 
              onClick={() => requestNotificationPermission().then(setPermissionsGranted)}
              className="text-warning flex items-center text-xs gap-1 border border-warning px-2 py-1 rounded"
            >
              <Bell size={14} /> İzin
            </button>
          )}
          <button onClick={onLogout} className="text-danger flex items-center text-xs gap-1 border border-danger px-2 py-1 rounded">
             <LogOut size={14} /> Çıkış
          </button>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard 
            medications={medications} 
            logs={logs} 
            onLogAction={handleLogAction} 
          />
        )}
        {activeTab === 'scanner' && (
          <Scanner onAddMedication={handleAddMedication} />
        )}
        {activeTab === 'calendar' && (
          <CalendarView logs={logs} medications={medications} />
        )}
      </main>

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <Home />
          <span>Ana Sayfa</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'scanner' ? 'active' : ''}`}
          onClick={() => setActiveTab('scanner')}
        >
          <Camera />
          <span>Tara & Ekle</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <Calendar />
          <span>Geçmiş</span>
        </button>
      </nav>
    </>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useLocalStorage('currentUser', null);

  const handleLogin = (email) => {
    setCurrentUser(email);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return <MainApp currentUser={currentUser} onLogout={handleLogout} />;
}
