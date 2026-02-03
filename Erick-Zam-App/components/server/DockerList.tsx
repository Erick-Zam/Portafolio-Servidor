import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Box } from 'lucide-react-native';
import { Container } from '@/types';

interface DockerListProps {
    containers?: Container[];
    onPress: (item: Container) => void;
}

export function DockerList({ containers, onPress }: DockerListProps) {
    if (!containers || containers.length === 0) {
        return (
            <View className="p-4 items-center">
                <Text className="text-zinc-500">No containers found</Text>
            </View>
        );
    }

    return (
        <View style={{ gap: 12 }}>
            {containers.map((c) => (
                <TouchableOpacity
                    key={c.id}
                    onPress={() => onPress(c)}
                    activeOpacity={0.7}
                    className="bg-zinc-900/40 border border-white/5 p-4 rounded-2xl flex-row items-center justify-between"
                >
                    <View className="flex-row items-center gap-4">
                        <View className="p-3 bg-blue-500/10 rounded-xl">
                            <Box color="#3b82f6" size={20} />
                        </View>
                        <View>
                            <Text className="text-white font-semibold text-base">{c.name.replace(/^\//, '')}</Text>
                            <Text className="text-zinc-500 text-xs capitalize">{c.state}</Text>
                        </View>
                    </View>
                    <View className={`w-3 h-3 rounded-full shadow-lg ${c.state === 'running' ? 'bg-green-500 shadow-green-500/50' : 'bg-red-500 shadow-red-500/50'}`} />
                </TouchableOpacity>
            ))}
        </View>
    );
}
