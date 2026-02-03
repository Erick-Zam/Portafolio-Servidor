import React, { useState } from 'react';
import { ScrollView, Text, View, RefreshControl, TouchableOpacity } from 'react-native';
import { useContainers, usePm2, useStats } from '@/hooks/useServerData';
import { LinearGradient } from 'expo-linear-gradient';
import { ServerResourceCard } from '@/components/server/ServerResourceCard';
import { DockerList } from '@/components/server/DockerList';
import { ProcessList } from '@/components/server/ProcessList';
import { useNavigation } from 'expo-router';
import { Container, Pm2Process } from '@/types';

export default function ServerScreen() {
  // Use a simpler state management
  const [section, setSection] = useState<'containers' | 'processes'>('containers');

  const { data: containers, isLoading: loadingDocker, refetch: refetchDocker } = useContainers();
  const { data: pm2, isLoading: loadingPm2, refetch: refetchPm2 } = usePm2();
  const { data: stats, isLoading: loadingStats, refetch: refetchStats } = useStats();

  // Lift navigation context to the parent component only
  const navigation = useNavigation();

  const onRefresh = () => {
    refetchDocker();
    refetchPm2();
    refetchStats();
  };

  const activeLoading = loadingDocker || loadingPm2 || loadingStats;

  const handleDockerPress = (item: Container) => {
    // @ts-ignore
    navigation.navigate('server-control', {
      type: 'docker',
      id: item.id,
      name: item.name.replace(/^\//, ''),
      status: item.state
    });
  };

  const handleProcessPress = (item: Pm2Process) => {
    // @ts-ignore
    navigation.navigate('server-control', {
      type: 'pm2',
      id: item.id,
      name: item.name,
      status: item.status
    });
  };

  return (
    <View className="flex-1 bg-black">
      <LinearGradient
        colors={['#16a34a22', 'transparent']}
        style={{ position: 'absolute', width: '100%', height: '40%' }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={activeLoading} onRefresh={onRefresh} tintColor="#16a34a" />}
      >
        <View className="pt-16 pb-6 px-6">
          <Text className="text-zinc-400 text-sm font-medium tracking-widest uppercase mb-1">Server Monitor</Text>
          <Text className="text-white text-3xl font-extrabold tracking-tight mb-8">Infrastructure</Text>

          {/* Resources */}
          <View className="flex-row gap-4 mb-8">
            <ServerResourceCard title="CPU" value={stats?.cpu || 0} type="cpu" />
            <ServerResourceCard title="RAM" value={stats?.memory || 0} type="memory" />
          </View>

          {/* New Segmented Control Style */}
          <View className="flex-row bg-zinc-900 border border-zinc-800 rounded-lg p-1 mb-6">
            <TouchableOpacity
              className={`flex-1 py-2 items-center rounded-md ${section === 'containers' ? 'bg-zinc-800' : ''}`}
              onPress={() => setSection('containers')}
            >
              <Text className={`font-semibold ${section === 'containers' ? 'text-white' : 'text-zinc-500'}`}>Docker</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`flex-1 py-2 items-center rounded-md ${section === 'processes' ? 'bg-zinc-800' : ''}`}
              onPress={() => setSection('processes')}
            >
              <Text className={`font-semibold ${section === 'processes' ? 'text-white' : 'text-zinc-500'}`}>PM2</Text>
            </TouchableOpacity>
          </View>

          {/* Conditional content */}
          {section === 'containers' ? (
            <DockerList containers={containers} onPress={handleDockerPress} />
          ) : (
            <ProcessList processes={pm2} onPress={handleProcessPress} />
          )}

        </View>
      </ScrollView>
    </View>
  );
}
