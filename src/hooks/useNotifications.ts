import { useEffect, useState } from 'react';
import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export function useNotifications() {
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!Capacitor.isNativePlatform()) {
        // For web, check if Notification API is available
        if ('Notification' in window) {
          const permission = Notification.permission;
          setPermissionGranted(permission === 'granted');
        }
        return;
      }

      try {
        const { display } = await LocalNotifications.checkPermissions();
        setPermissionGranted(display === 'granted');
      } catch (error) {
        console.log('Notification permissions check failed:', error);
      }
    };

    checkPermissions();
  }, []);

  const requestPermission = async () => {
    if (!Capacitor.isNativePlatform()) {
      // Web fallback
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        setPermissionGranted(permission === 'granted');
        return permission === 'granted';
      }
      return false;
    }

    try {
      const { display } = await LocalNotifications.requestPermissions();
      const granted = display === 'granted';
      setPermissionGranted(granted);
      return granted;
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  };

  const scheduleDailyReminder = async (hour: number = 9, minute: number = 0) => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Daily reminders not supported on web');
      return false;
    }

    try {
      // Cancel any existing daily reminder
      await LocalNotifications.cancel({ notifications: [{ id: 1 }] });

      const now = new Date();
      let scheduledTime = new Date(now);
      scheduledTime.setHours(hour, minute, 0, 0);

      // If the scheduled time has already passed today, schedule for tomorrow
      if (scheduledTime <= now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }

      const scheduleOptions: ScheduleOptions = {
        notifications: [
          {
            id: 1,
            title: '🎯 MentorAI Daily Check-in',
            body: 'Ready to boost your focus and productivity today? Open MentorAI for your daily motivation!',
            schedule: {
              at: scheduledTime,
              repeats: true,
              every: 'day',
            },
            sound: 'default',
            actionTypeId: 'OPEN_APP',
          },
        ],
      };

      await LocalNotifications.schedule(scheduleOptions);
      console.log('Daily reminder scheduled for', hour + ':' + minute);
      return true;
    } catch (error) {
      console.error('Failed to schedule daily reminder:', error);
      return false;
    }
  };

  const scheduleStudyReminder = async (message: string, delayMinutes: number = 25) => {
    if (!Capacitor.isNativePlatform()) {
      // Web fallback using Notification API
      if ('Notification' in window && Notification.permission === 'granted') {
        setTimeout(() => {
          new Notification('📚 Study Reminder', { body: message });
        }, delayMinutes * 60 * 1000);
      }
      return true;
    }

    try {
      const scheduledTime = new Date(Date.now() + delayMinutes * 60 * 1000);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Math.random() * 10000) + 100,
            title: '📚 Study Reminder',
            body: message,
            schedule: { at: scheduledTime },
            sound: 'default',
          },
        ],
      });
      return true;
    } catch (error) {
      console.error('Failed to schedule study reminder:', error);
      return false;
    }
  };

  const cancelAllNotifications = async () => {
    if (!Capacitor.isNativePlatform()) return;

    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel(pending);
      }
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  };

  return {
    permissionGranted,
    requestPermission,
    scheduleDailyReminder,
    scheduleStudyReminder,
    cancelAllNotifications,
  };
}
