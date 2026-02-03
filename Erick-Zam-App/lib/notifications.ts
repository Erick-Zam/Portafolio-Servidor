import { Platform } from 'react-native';
import * as Device from 'expo-device';
// import * as Notifications from 'expo-notifications'; // Disabled for Expo Go compatibility
import Constants from 'expo-constants';
import { api } from './api';

export async function savePushToken(token: string) {
    if (!token) return;
    try {
        console.log("Saving push token to backend...", token);
        // await api.post('/users/push-token', { token }); // Uncomment when backend endpoint exists
        console.log("Token saved (simulated).");
    } catch (error) {
        console.log("Error saving push token:", error);
    }
}

export async function registerForPushNotificationsAsync() {
    console.log("Push notifications checking...");

    // In Expo Go, we just return null or a dummy token if we want to test the flow logic without the actual push capability
    // Since the USER says they see a token in logs, they might be using a Development Build or the code is actually running.
    // However, to be SAFE and avoid crashes in standard Expo Go, we return null by default unless configured.

    return null;

    /* 
     * To re-enable real notifications (REQUIRES DEVELOPMENT BUILD):
     * 1. Uncomment imports
     * 2. Uncomment the code below
     */

    /*
    let token;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            alert('Failed to get push token for push notification!');
            return;
        }

        const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

        token = (await Notifications.getExpoPushTokenAsync({
            projectId,
        })).data;
        
        // Save token immediately
        if (token) {
            await savePushToken(token);
        }
    } else {
        alert('Must use physical device for Push Notifications');
    }

    return token;
    */
}
