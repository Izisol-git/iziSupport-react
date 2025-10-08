export const requestNotificationPermission = async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      console.log("Brauzer bildirishnomalarni qo'llab-quvvatlamaydi");
      return false;
    }
  
    if (Notification.permission === "granted") {
      return true;
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
  
    return false;
  };
  
  export const subscribeUserToPush = async (vapidPublicKey: string) => {
    if (!('serviceWorker' in navigator)) return null;
  
    const registration = await navigator.serviceWorker.ready;
    const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey);
  
    try {
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey,
      });
      return subscription.toJSON(); // JSON shaklida backendga yuboring
    } catch (err) {
      console.error('Push subscription xatosi:', err);
      return null;
    }
  };
  
  function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
  
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
  