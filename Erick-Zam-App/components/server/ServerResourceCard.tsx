import React from 'react';
import { View, Text } from 'react-native';
import { Cpu, Database } from 'lucide-react-native';

interface ServerResourceCardProps {
    title: string;
    value: number;
    type: 'cpu' | 'memory';
}

export function ServerResourceCard({ title, value, type }: ServerResourceCardProps) {
    const color = type === 'cpu' ? '#4ade80' : '#3b82f6'; // Green for CPU, Blue for RAM
    const Icon = type === 'cpu' ? Cpu : Database;

    return (
        <View className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl overflow-hidden">
            <View className="flex-row items-center gap-2 mb-4">
                <Icon size={16} color={color} />
                <Text className="text-zinc-400 text-xs font-bold">{title}</Text>
            </View>
            <View className="h-[60px] justify-center">
                <Text className="text-white text-2xl font-bold">{value}%</Text>
                <View className="h-1 bg-zinc-800 mt-2 rounded-full overflow-hidden">
                    <View
                        className="h-full"
                        style={{
                            width: `${value}%`,
                            backgroundColor: color
                        }}
                    />
                </View>
            </View>
        </View>
    );
}
