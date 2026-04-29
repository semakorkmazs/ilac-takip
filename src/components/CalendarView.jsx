import React from 'react';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { CheckCircle, XCircle } from 'lucide-react';

export default function CalendarView({ logs, medications }) {
  // Sort logs by date descending
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));

  // Group by date
  const groupedLogs = sortedLogs.reduce((acc, log) => {
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date].push(log);
    return acc;
  }, {});

  const dates = Object.keys(groupedLogs);

  const getMedName = (medId) => {
    const med = medications.find(m => m.id === medId);
    return med ? med.name : 'Silinmiş İlaç';
  };

  return (
    <div className="animate-slide-up pb-8">
      <h2 className="mb-4 text-xl font-bold">Geçmiş & Analiz</h2>

      {dates.length === 0 ? (
        <div className="glass-panel text-center text-gray-400 py-10">
          <p>Henüz bir ilaç geçmişiniz bulunmuyor.</p>
        </div>
      ) : (
        dates.map(dateStr => (
          <div key={dateStr} className="mb-6">
            <h3 className="font-semibold text-primary mb-3 pl-2 border-l-4 border-primary">
              {format(parseISO(dateStr), 'dd MMMM yyyy, EEEE', { locale: tr })}
            </h3>
            
            <div className="space-y-3">
              {groupedLogs[dateStr].map((log, idx) => (
                <div key={idx} className="glass-panel flex items-center justify-between !py-3">
                  <div>
                    <div className="font-semibold">{log.medName || getMedName(log.medId)}</div>
                    <div className="text-xs text-gray-400">Planlanan Saat: {log.scheduledTime}</div>
                  </div>
                  
                  <div>
                    {log.status === 'taken' && (
                      <span className="status-badge taken">
                        <CheckCircle size={14} className="mr-1" /> Alındı
                      </span>
                    )}
                    {log.status === 'missed' && (
                      <span className="status-badge missed">
                        <XCircle size={14} className="mr-1" /> Atlandı
                      </span>
                    )}
                    {log.status === 'pending' && (
                      <span className="status-badge pending">Bekleniyor</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
