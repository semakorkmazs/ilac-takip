export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('This browser does not support desktop notification');
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

export const sendNotification = async (title, options) => {
  if (Notification.permission === 'granted') {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification(title, options);
      } catch (err) {
        new Notification(title, options);
      }
    } else {
      new Notification(title, options);
    }
  }
};

export const checkAndSendNotifications = (medications, logs, setLogs, onAlert) => {
  const now = new Date();
  
  const currentHour = now.getHours().toString().padStart(2, '0');
  const currentMinute = now.getMinutes().toString().padStart(2, '0');
  const timeString = `${currentHour}:${currentMinute}`;
  
  const todayStr = now.toISOString().split('T')[0];

  medications.forEach(med => {
    med.times.forEach(timeObj => {
      const time = timeObj.time;
      if (time === timeString) {
        const alreadyLogged = logs.some(log => 
          log.medId === med.id && 
          log.date === todayStr && 
          log.scheduledTime === time
        );
        
        if (!alreadyLogged) {
          // Send system notification
          sendNotification(`İlaç Vakti: ${med.name}`, {
            body: `Doz: ${med.dosage}. Lütfen ilacınızı alın.`,
            icon: '/vite.svg'
          });

          // Trigger In-App Alert
          if (onAlert) {
            onAlert({ name: med.name, dosage: med.dosage, time: time });
          }
          
          setLogs(prev => [...prev, {
            id: Date.now().toString() + Math.random().toString(),
            medId: med.id,
            medName: med.name,
            dosage: med.dosage,
            date: todayStr,
            scheduledTime: time,
            status: 'pending',
            delayToleranceHours: med.delayToleranceHours || 2
          }]);
        }
      }
    });
  });
};
