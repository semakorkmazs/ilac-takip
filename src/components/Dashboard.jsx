import React from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function Dashboard({ medications, logs, onLogAction }) {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  // Helper to get status of a med at a specific time today
  const getStatus = (medId, time) => {
    const log = logs.find(l => l.medId === medId && l.date === todayStr && l.scheduledTime === time);
    return log ? log.status : null; // 'taken', 'missed', 'pending', or null
  };

  // Helper to check if a time is in the future today
  const isTimeInFuture = (timeStr) => {
    if (!timeStr || !timeStr.includes(':')) return false;
    const [medHour, medMin] = timeStr.split(':').map(Number);
    const nowHour = now.getHours();
    const nowMin = now.getMinutes();

    if (medHour > nowHour) return true;
    if (medHour === nowHour && medMin > nowMin) return true;
    return false;
  };

  return (
    <div className="animate-slide-up">
      <h2 className="mb-4 text-xl font-bold">Bugünün İlaçları</h2>
      
      {medications.length === 0 ? (
        <div className="glass-panel text-center text-gray-400 py-10">
          <p>Henüz ilaç eklemediniz.</p>
          <p className="text-sm mt-2">Reçete tarayarak hemen başlayın.</p>
        </div>
      ) : (
        medications.map(med => (
          <div key={med.id}>
            {med.times.map((timeObj, idx) => {
              const status = getStatus(med.id, timeObj.time);
              const isFuture = isTimeInFuture(timeObj.time);
              
              return (
                <div key={`${med.id}-${idx}`} className="glass-panel med-card">
                  <div className="med-header">
                    <div>
                      <h3 className="med-title">{med.name}</h3>
                      <span className="med-dose">{med.dosage}</span>
                    </div>
                    {status === 'taken' && <span className="status-badge taken">Alındı</span>}
                    {status === 'missed' && <span className="status-badge missed">Atlandı</span>}
                    {status === 'pending' && <span className="status-badge pending">Bekleniyor</span>}
                  </div>
                  
                  <div className="med-time">
                    <Clock size={20} className="inline mr-2 text-primary" />
                    {timeObj.time}
                  </div>

                  {(!status || status === 'pending') && (
                    isFuture ? (
                      <div className="text-sm text-gray-400 mt-3 p-2 bg-black/20 rounded-lg text-center">
                        ⏳ Saatinin gelmesi bekleniyor...
                      </div>
                    ) : (
                      <div className="med-actions">
                        <button 
                          onClick={() => onLogAction(med.id, timeObj.time, 'taken')}
                          className="btn btn-success flex-1"
                        >
                          <CheckCircle size={18} /> İçtim
                        </button>
                        <button 
                          onClick={() => onLogAction(med.id, timeObj.time, 'missed')}
                          className="btn btn-danger flex-1"
                        >
                          <XCircle size={18} /> İçmedim
                        </button>
                      </div>
                    )
                  )}
                  
                  {status === 'missed' && med.delayToleranceHours > 0 && (
                    <div className="text-xs text-warning mt-2">
                      Sistem size {med.delayToleranceHours} saat içinde tekrar hatırlatacaktır.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}
