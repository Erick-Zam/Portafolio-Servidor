import React from 'react';
import { ScrollView, Text, View, RefreshControl, Image } from 'react-native';
import { useStats, useContainers } from '@/hooks/useServerData';
import { Circle, Server, HardDrive, Activity, Folder, Box, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

export default function DashboardScreen() {
  const { data: stats, isLoading: loadingStats, refetch: refetchStats } = useStats();
  const { data: containers, isLoading: loadingContainers, refetch: refetchContainers } = useContainers();

  const activeContainers = containers?.filter(c => c.state === 'running').length || 0;

  const onRefresh = () => {
    refetchStats();
    refetchContainers();
  };

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience */}
      <LinearGradient
        colors={['#16a34a33', 'transparent']}
        style={{ position: 'absolute', width: '100%', height: '40%' }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={loadingStats || loadingContainers} onRefresh={onRefresh} tintColor="#16a34a" />}
      >
        <View className="p-6 pt-16">

          {/* Header */}
          <View className="flex-row justify-between items-start mb-8">
            <View>
              <Text className="text-zinc-400 text-sm font-medium tracking-widest uppercase mb-1">Welcome back</Text>
              <Text className="text-white text-4xl font-extrabold tracking-tight">Overview</Text>
            </View>
            <View className="bg-zinc-900/80 p-3 rounded-2xl border border-zinc-700/50 shadow-lg shadow-green-500/20">
              <Activity color="#16a34a" size={28} />
            </View>
          </View>

          {/* KPI Cards Grid */}
          <View className="flex-row gap-4 mb-6">
            {/* Total Projects Card */}
            <Animated.View entering={FadeInDown.delay(100)} className="flex-1">
              <LinearGradient
                colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                className="p-5 rounded-3xl border border-white/10 relative overflow-hidden h-40 justify-between"
              >
                <View className="flex-row justify-between items-start">
                  <View className="p-2 bg-green-500/10 rounded-xl">
                    <Folder size={20} color="#16a34a" />
                  </View>
                  <View className="w-2 h-2 rounded-full bg-green-500 shadow-lg shadow-green-500" />
                </View>

                <View>
                  <Text className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Projects</Text>
                  <Text className="text-white text-4xl font-bold">42</Text>
                </View>

                {/* Decorative Glow */}
                <View className="absolute -bottom-10 -right-10 w-24 h-24 bg-green-500/20 blur-2xl rounded-full" />
              </LinearGradient>
            </Animated.View>

            {/* Active Servers Card */}
            <Animated.View entering={FadeInDown.delay(200)} className="flex-1">
              <LinearGradient
                colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                className="p-5 rounded-3xl border border-white/10 relative overflow-hidden h-40 justify-between"
              >
                <View className="flex-row justify-between items-start">
                  <View className="p-2 bg-blue-500/10 rounded-xl">
                    <Server size={20} color="#3b82f6" />
                  </View>
                  <Activity size={16} color="#3b82f6" className="opacity-50" />
                </View>

                <View>
                  <Text className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Active Containers</Text>
                  <Text className="text-white text-4xl font-bold">{activeContainers}</Text>
                </View>

                {/* Decorative Glow */}
                <View className="absolute -bottom-10 -right-10 w-24 h-24 bg-blue-500/20 blur-2xl rounded-full" />
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Status Banner */}
          <Animated.View entering={FadeInDown.delay(300)} className="mb-8">
            <LinearGradient
              colors={['rgba(22, 163, 74, 0.1)', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="p-4 rounded-2xl border border-green-500/20 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3">
                <View className="w-3 h-3 rounded-full bg-green-500 shadow-md shadow-green-500 animate-pulse" />
                <View>
                  <Text className="text-white font-bold text-base">All Systems Operational</Text>
                  <Text className="text-green-400/70 text-xs">Uptime: {stats?.uptime || 'fetching...'}</Text>
                </View>
              </View>
              <ChevronRight color="#16a34a" size={20} className="opacity-50" />
            </LinearGradient>
          </Animated.View>

          {/* Recent Activity Section */}
          <View>
            <Text className="text-white text-xl font-bold mb-4">Recent Activity</Text>

            {/* Mock Activity List */}
            <View className="gap-3">
              {[
                { title: 'Project Alpha updated', time: '2 min ago', type: 'project', color: '#16a34a' },
                { title: 'Server Bravo restarted', time: '15 min ago', type: 'server', color: '#eab308' },
                { title: 'Database backup', time: '1 hour ago', type: 'db', color: '#3b82f6' },
                { title: 'New deployment', time: '3 hours ago', type: 'deploy', color: '#a855f7' }
              ].map((item, index) => (
                <Animated.View
                  entering={FadeInDown.delay(400 + (index * 100))}
                  key={index}
                  className="bg-zinc-900/50 border border-white/5 p-4 rounded-2xl flex-row items-center gap-4"
                >
                  <View className={`w-10 h-10 rounded-xl items-center justify-center bg-zinc-800 border border-white/5`}>
                    {item.type === 'project' && <Folder size={18} color={item.color} />}
                    {item.type === 'server' && <Server size={18} color={item.color} />}
                    {item.type === 'db' && <HardDrive size={18} color={item.color} />}
                    {item.type === 'deploy' && <Box size={18} color={item.color} />}
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-semibold text-base">{item.title}</Text>
                    <Text className="text-zinc-500 text-xs">{item.time}</Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}
