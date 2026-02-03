import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useServerLogs } from '@/hooks/useServerData';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ServerLogsScreen() {
    const params = useLocalSearchParams();
    const type = params.type as 'docker' | 'pm2';
    const id = params.id as string;
    const name = params.name as string;

    const { data: logs, isLoading, error } = useServerLogs(type, id);

    return (
        <View className="flex-1 bg-black">
            <Stack.Screen options={{
                title: `Logs: ${name || id}`,
                headerStyle: { backgroundColor: '#09090b' },
                headerTintColor: '#fff',
            }} />

            <SafeAreaView className="flex-1" edges={['bottom']}>
                <ScrollView
                    className="flex-1 px-4 py-2"
                    contentContainerStyle={{ paddingBottom: 20 }}
                >
                    {isLoading ? (
                        <View className="mt-10 items-center">
                            <ActivityIndicator size="large" color="#16a34a" />
                            <Text className="text-zinc-500 mt-4">Fetching logs...</Text>
                        </View>
                    ) : error ? (
                        <View className="mt-10 items-center">
                            <Text className="text-red-500">Failed to load logs.</Text>
                        </View>
                    ) : (
                        <Text className="text-green-500 font-mono text-xs leading-5">
                            {logs || "No logs available."}
                        </Text>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
