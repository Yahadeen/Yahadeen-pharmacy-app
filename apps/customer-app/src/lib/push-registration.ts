import Constants from 'expo-constants';
import { Platform } from 'react-native';

type ExpoConstantsWithProjectId = typeof Constants & {
  expoConfig?: { extra?: { eas?: { projectId?: string } } };
  easConfig?: { projectId?: string };
};

export type PushRegistrationPayload = {
  token: string;
  platform: 'ios' | 'android' | 'web';
  deviceInfo: Record<string, unknown>;
};

export async function setupNotificationHandler() {
  if (Constants.appOwnership === 'expo') return;
  try {
    const Notifications = await import('expo-notifications');
    if (Notifications && typeof Notifications.setNotificationHandler === 'function') {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    }
  } catch (error) {
    console.warn('Failed to setup notification handler (non-fatal):', error);
  }
}

export async function requestPushRegistration(): Promise<PushRegistrationPayload | null> {
  // Push notifications are not supported in Expo Go on Android/iOS (SDK 53+)
  if (Constants.appOwnership === 'expo') {
    console.log('Skipping push registration in Expo Go.');
    return null;
  }

  try {
    const Device = await import('expo-device');
    if (!Device.isDevice) {
      console.log('Push notifications require a physical device');
      return null;
    }

    const Notifications = await import('expo-notifications');
    await setupNotificationHandler();

    if (Platform.OS === 'android') {
      const importance = Notifications.AndroidImportance?.MAX ?? 5;
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0036B6',
        sound: 'default',
      });
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Order updates',
        importance,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0036B6',
        sound: 'default',
      });
    }

    const permission = await Notifications.getPermissionsAsync();
    let finalStatus = permission.status;
    if (finalStatus !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permission not granted:', finalStatus);
      return null;
    }

    const expoConstants = Constants as ExpoConstantsWithProjectId;
    const projectId =
      expoConstants.expoConfig?.extra?.eas?.projectId ??
      expoConstants.easConfig?.projectId ??
      process.env.EXPO_PUBLIC_EXPO_PROJECT_ID ??
      '32382f78-5b52-4447-8ccf-a8b41a13aca0';

    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    console.log('Registered Expo Push Token successfully:', token.data);

    return {
      token: token.data,
      platform: Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web',
      deviceInfo: {
        platform: Platform.OS,
        osVersion: Platform.Version,
        manufacturer: Device.manufacturer,
        model: Device.modelName,
      },
    };
  } catch (error) {
    console.warn('Push registration skipped or failed (non-fatal in Expo Go):', error);
    return null;
  }
}

export async function getPushPermissionStatus(): Promise<string | 'unavailable'> {
  if (Constants.appOwnership === 'expo') return 'unavailable';
  try {
    const Device = await import('expo-device');
    if (!Device.isDevice) return 'unavailable';
    const Notifications = await import('expo-notifications');
    return (await Notifications.getPermissionsAsync()).status;
  } catch {
    return 'unavailable';
  }
}
