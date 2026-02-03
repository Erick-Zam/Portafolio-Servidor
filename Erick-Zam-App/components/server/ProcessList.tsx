import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Activity } from 'lucide-react-native';
import { Pm2Process } from '@/types';

interface ProcessListProps {
    processes?: Pm2Process[];
    onPress: (item: Pm2Process) => void;
}

export function ProcessList({ processes, onPress }: ProcessListProps) {
    if (!processes || processes.length === 0) {
        return (
            <View className="p-4 items-center">
                <Text className="text-zinc-500">No processes found</Text>
            </View>
        );
    }

    return (
        <View style={{ gap: 12 }}>
            {processes.map((p) => (
                <TouchableOpacity
                    key={p.id}
                    onPress={() => onPress(p)}
                    activeOpacity={0.7}
                    className="bg-zinc-900/40 border border-white/5 p-4 rounded-2xl flex-row items-center justify-between"
                >
                    <View className="flex-row items-center gap-4">
                        <View className="p-3 bg-yellow-500/10 rounded-xl">
                            <Activity color="#eab308" size={20} />
                        </View>
                        <View>
                            <Text className="text-white font-semibold text-base">{p.name}</Text>
                            <Text className="text-zinc-500 text-xs">ID: {p.id}</Text>
                        </View>
                    </View>
                    <View className={`px-2 py-1 rounded-md border ${p.status === 'online' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                        <Text className={`text-[10px] font-bold ${p.status === 'online' ? 'text-green-500' : 'text-red-500'}`}>
                            {p.status.toUpperCase()}
                        </Text>
                    </View>
                </TouchableOpacity>
            ))}
        </View>
    );
}
