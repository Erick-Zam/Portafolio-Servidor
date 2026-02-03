import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { useContainers, usePm2, useStats } from '@/hooks/useServerData';
import { Box, Server as ServerIcon, Play, Square, Activity, Cpu, Database } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import Svg, { Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');

const CircularProgress = ({ value, radius = 60, strokeWidth = 10, color = "#16a34a" }) => {
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (value / 100) * circumference;

  return (
    <View className="items-center justify-center">
      <View className="absolute">
        <View className="w-40 h-40 bg-green-500 rounded-full blur-3xl opacity-20" />
      </View>
      <Svg width={radius * 2 + strokeWidth} height={radius * 2 + strokeWidth}>
        <Circle
          cx={radius + strokeWidth / 2}
          cy={radius + strokeWidth / 2}
          r={radius}
          stroke="#3f3f46"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeOpacity={0.3}
        />
        <Circle
          cx={radius + strokeWidth / 2}
          cy={radius + strokeWidth / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={progressOffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${radius + strokeWidth / 2}, ${radius + strokeWidth / 2}`}
        />
      </Svg>
      <View className="absolute items-center">
        <Text className="text-white text-3xl font-bold">{value}%</Text>
        <Text className="text-green-400 text-xs font-medium uppercase tracking-widest mt-1">Uptime</Text>
      </View>
    </View>
  );
};

export default function ServerScreen() {
  const [activeTab, setActiveTab] = useState<'docker' | 'pm2'>('docker');
  const { data: containers, isLoading: loadingDocker, refetch: refetchDocker } = useContainers();
  const { data: pm2, isLoading: loadingPm2, refetch: refetchPm2 } = usePm2();
  const { data: stats } = useStats();

  // Mock data for charts since real-time history isn't in the hook yet
  const chartData = {
    labels: ["12:00", "12:05", "12:10", "12:15", "12:20", "12:25"],
    datasets: [
      {
        data: [20, 45, 28, 80, 50, stats?.cpu || 43],
        color: (opacity = 1) => `rgba(22, 163, 74, ${opacity})`, // optional
        strokeWidth: 2
      }
    ],
  };

  const onRefresh = () => {
    refetchDocker();
    refetchPm2();
  };

  return (
    <View className="flex-1 bg-black">
      <LinearGradient
        colors={['#16a34a22', 'transparent']}
        style={{ position: 'absolute', width: '100%', height: '40%' }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={loadingDocker || loadingPm2} onRefresh={onRefresh} tintColor="#16a34a" />}
      >
        <View className="pt-16 pb-6 px-6">
          <Text className="text-zinc-400 text-sm font-medium tracking-widest uppercase mb-1">Monitoring</Text>
          <Text className="text-white text-3xl font-extrabold tracking-tight mb-8">Server Status</Text>

          {/* Circular Gauge Section */}
          <View className="items-center mb-10">
            {/* <CircularProgress value={98.5} /> */}
            <View className="w-40 h-40 bg-zinc-900 rounded-full items-center justify-center border border-zinc-800">
              <Text className="text-white font-bold">98.5%</Text>
            </View>
            <View className="mt-6 flex-row gap-2 items-center bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20">
              <View className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <Text className="text-green-400 font-bold text-sm">SYSTEM ONLINE</Text>
            </View>
          </View>

          {/* Performance Charts */}
          <View className="flex-row gap-4 mb-8">
            <View className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl overflow-hidden">
              <View className="flex-row items-center gap-2 mb-4">
                <Cpu size={16} color="#4ade80" />
                <Text className="text-zinc-400 text-xs font-bold">CPU LOAD</Text>
              </View>
              {/* <LineChart
                data={{ ...chartData, datasets: [{ data: [30, 40, 35, 50, 45, stats?.cpu || 30] }] }}
                width={width / 2.5}
                height={100}
                withDots={false}
                withInnerLines={false}
                withOuterLines={false}
                withVerticalLabels={false}
                withHorizontalLabels={false}
                chartConfig={{
                  backgroundGradientFrom: "#1e1e1e",
                  backgroundGradientFromOpacity: 0,
                  backgroundGradientTo: "#1e1e1e",
                  backgroundGradientToOpacity: 0,
                  color: (opacity = 1) => `rgba(74, 222, 128, ${opacity})`,
                  strokeWidth: 2,
                }}
                bezier
                style={{ paddingRight: 0 }}
              /> */}
              <View className="h-[100px] bg-zinc-800/50 rounded-lg items-center justify-center">
                <Text className="text-zinc-600">Chart Placeholder</Text>
              </View>
            </View>

            <View className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl overflow-hidden">
              <View className="flex-row items-center gap-2 mb-4">
                <Database size={16} color="#3b82f6" />
                <Text className="text-zinc-400 text-xs font-bold">RAM USAGE</Text>
              </View>
              {/* <LineChart
                data={{ ...chartData, datasets: [{ data: [60, 65, 62, 70, 68, stats?.memory || 65] }] }}
                width={width / 2.5}
                height={100}
                withDots={false}
                withInnerLines={false}
                withOuterLines={false}
                withVerticalLabels={false}
                withHorizontalLabels={false}
                chartConfig={{
                  backgroundGradientFrom: "#1e1e1e",
                  backgroundGradientFromOpacity: 0,
                  backgroundGradientTo: "#1e1e1e",
                  backgroundGradientToOpacity: 0,
                  color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                  strokeWidth: 2,
                }}
                bezier
                style={{ paddingRight: 0 }}
              /> */}
              <View className="h-[100px] bg-zinc-800/50 rounded-lg items-center justify-center">
                <Text className="text-zinc-600">Chart Placeholder</Text>
              </View>
            </View>
          </View>

          {/* Services List */}
          <View className="mb-6">
            <View className="flex-row bg-zinc-900/80 p-1 rounded-xl border border-white/10 mb-6">
              <TouchableOpacity
                className={`flex-1 py-3 rounded-lg items-center ${activeTab === 'docker' ? 'bg-zinc-800 shadow-md' : ''}`}
                onPress={() => setActiveTab('docker')}
              >
                <Text className={`font-bold ${activeTab === 'docker' ? 'text-white' : 'text-zinc-500'}`}>Containers</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-3 rounded-lg items-center ${activeTab === 'pm2' ? 'bg-zinc-800 shadow-md' : ''}`}
                onPress={() => setActiveTab('pm2')}
              >
                <Text className={`font-bold ${activeTab === 'pm2' ? 'text-white' : 'text-zinc-500'}`}>Processes</Text>
              </TouchableOpacity>
            </View>

            {activeTab === 'docker' ? (
              <View className="gap-3">
                {containers?.map((c, i) => (
                  <Animated.View key={c.id} entering={FadeInDown.delay(i * 100)} className="bg-zinc-900/40 border border-white/5 p-4 rounded-2xl flex-row items-center justify-between">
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
                  </Animated.View>
                ))}
              </View>
            ) : (
              <View className="gap-3">
                {pm2?.map((p, i) => (
                  <Animated.View key={p.id} entering={FadeInDown.delay(i * 100)} className="bg-zinc-900/40 border border-white/5 p-4 rounded-2xl flex-row items-center justify-between">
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
                  </Animated.View>
                ))}
              </View>
            )}
          </View>

        </View>
      </ScrollView>
    </View>
  );
}
