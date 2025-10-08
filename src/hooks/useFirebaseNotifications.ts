import { useEffect } from 'react';
import { messaging, getToken, onMessage } from '../firebase/firebase';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';

export const useFirebaseNotifications = () => {
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token || !user) return;

    const initializeFirebase = async () => {
      try {
        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
          const fcmToken = await getToken(messaging, {
            vapidKey: 'BMbOpPqFO47g3i1lvh3aL_LyOozwrAMhr8b9S1vYUnlv0bf5zAkz44bINzIlRSewP1pw0WJEHsXWj1V_5bRNqTE'
          });

          if (fcmToken) {
            console.log('FCM Token:', fcmToken);

            await sendTokenToServer(fcmToken);
          }
        } else {
          console.log('Notification permission denied');
        }
      } catch (error) {
        console.error('Error initializing Firebase:', error);
      }
    };
    //@ts-ignore
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Received foreground message:', payload);

      toast.info(payload.notification?.title || 'Yangi bildirishnoma!', {
        autoClose: 5000,
      });

      if (document.hidden && payload.notification) {
        new Notification(payload.notification.title || 'Yangi bildirishnoma', {
          body: payload.notification.body,
          icon: '/firebase-logo.png'
        });
      }
    });

    initializeFirebase();

    return () => {
      unsubscribe();
    };
  }, [token, user]);

  const sendTokenToServer = async (fcmToken: string) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/fcm/token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          fcm_token: fcmToken,
        }),
      });

      console.log(fcmToken)
    } catch (error) {
      console.error('Error sending FCM token to server:', error);
    }
  };
};