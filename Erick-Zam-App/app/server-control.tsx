import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useDockerControl, usePm2Control } from '@/hooks/useServerData';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Play, Square, RotateCw, FileText } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';

export default function ServerControlScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const type = params.type as 'docker' | 'pm2';
    const id = params.id as string;
    const name = params.name as string;
    const status = params.status as string;

    const dockerControl = useDockerControl();
    const pm2Control = usePm2Control();

    const handleAction = (action: 'start' | 'stop' | 'restart') => {
        Alert.alert(
            `Confirm ${action}`,
            `Are you sure you want to ${action} this ${type} process? This action will be logged.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: () => {
                        const options = {
                            onSuccess: () => {
                                Toast.show({
                                    type: 'success',
                                    text1: 'Success',
                                    text2: `${type} ${action} command sent successfully.`
                                });
                            },
                            onError: (err: any) => {
                                console.error("Control Action Error", err);
                                const message = err.response?.data?.message || err.message || "Unknown error";
                                Toast.show({
                                    type: 'error',
                                    text1: 'Error',
                                    text2: `Failed: ${message}`
                                });
                            }
                        };

                        console.log(`Sending ${action} to ${type} ${id}`);
                        if (type === 'docker') {
                            dockerControl.mutate({ id, action }, options);
                        } else {
                            pm2Control.mutate({ id: id, action }, options);
                        }
                    }
                }
            ]
        );
    };

    const isPending = dockerControl.isPending || pm2Control.isPending;

    return (
        <View className="flex-1 bg-black">
            <Stack.Screen options={{
                title: name || 'Process Control',
                headerStyle: { backgroundColor: '#09090b' },
                headerTintColor: '#fff',
                presentation: 'modal'
            }} />

            <LinearGradient
                colors={['#16a34a22', 'transparent']}
                style={{ position: 'absolute', width: '100%', height: '40%' }}
            />

            <SafeAreaView className="flex-1 px-6 pt-8">

                {/* Status Card */}
                <View className="items-center mb-12">
                    <View className={`w-24 h-24 rounded-full items-center justify-center mb-4 ${status === 'online' || status === 'running' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                        <View className={`w-4 h-4 rounded-full shadow-lg shadow-black ${status === 'online' || status === 'running' ? 'bg-green-500' : 'bg-red-500'}`} />
                    </View>
                    <Text className="text-white text-2xl font-bold">{name}</Text>
                    <Text className="text-zinc-500 text-base uppercase tracking-widest mt-1">{type} • {status}</Text>
                </View>

                {/* Controls Grid */}
                <View className="flex-row flex-wrap gap-4 justify-center">

                    {/* Start Button */}
                    <TouchableOpacity
                        onPress={() => handleAction('start')}
                        disabled={isPending}
                        className="w-[45%] bg-zinc-900 border border-zinc-800 p-6 rounded-2xl items-center gap-2 active:bg-zinc-800"
                    >
                        <Play size={32} color={isPending ? "#52525b" : "#22c55e"} fill={isPending ? "transparent" : "#22c55e"} />
                        <Text className="text-white font-semibold">Start</Text>
                    </TouchableOpacity>

                    {/* Stop Button */}
                    <TouchableOpacity
                        onPress={() => handleAction('stop')}
                        disabled={isPending}
                        className="w-[45%] bg-zinc-900 border border-zinc-800 p-6 rounded-2xl items-center gap-2 active:bg-zinc-800"
                    >
                        <Square size={32} color={isPending ? "#52525b" : "#ef4444"} fill={isPending ? "transparent" : "#ef4444"} />
                        <Text className="text-white font-semibold">Stop</Text>
                    </TouchableOpacity>

                    {/* Restart Button */}
                    <TouchableOpacity
                        onPress={() => handleAction('restart')}
                        disabled={isPending}
                        className="w-[45%] bg-zinc-900 border border-zinc-800 p-6 rounded-2xl items-center gap-2 active:bg-zinc-800"
                    >
                        <RotateCw size={32} color={isPending ? "#52525b" : "#3b82f6"} />
                        <Text className="text-white font-semibold">Restart</Text>
                    </TouchableOpacity>

                    {/* Logs Button */}
                    <TouchableOpacity
                        onPress={() => router.push({ pathname: '/server-logs', params: { type, id, name } })}
                        className="w-[45%] bg-zinc-900 border border-zinc-800 p-6 rounded-2xl items-center gap-2 active:bg-zinc-800"
                    >
                        <FileText size={32} color="#fbbf24" />
                        <Text className="text-white font-semibold">Logs</Text>
                    </TouchableOpacity>

                </View>

                {isPending && (
                    <Text className="text-center text-zinc-500 mt-8 animate-pulse">Processing command...</Text>
                )}

            </SafeAreaView>
        </View>
    );
}
