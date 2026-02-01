import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useUser, useLogout } from '@/hooks/useUser';
import { LogOut, User, Mail, Shield, ChevronRight, Settings, Bell, Edit3 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function ProfileScreen() {
    const { data: user, isLoading } = useUser();
    const logout = useLogout();

    if (isLoading) {
        return (
            <View className="flex-1 bg-black items-center justify-center">
                <Text className="text-zinc-500">Loading...</Text>
            </View>
        );
    }

    if (!user) {
        return (
            <View className="flex-1 bg-black items-center justify-center p-6">
                <Text className="text-white text-xl font-bold mb-4">No Session Found</Text>
                <TouchableOpacity
                    className="bg-green-600 px-6 py-3 rounded-2xl shadow-lg shadow-green-600/20"
                    onPress={() => router.push('/login')}
                >
                    <Text className="text-white font-bold">Log In</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const menuItems = [
        { icon: Edit3, label: 'Edit Profile', delay: 200 },
        { icon: Settings, label: 'Settings', delay: 300 },
        { icon: Bell, label: 'Notifications', delay: 400 },
    ];

    return (
        <View className="flex-1 bg-black">
            {/* Background Ambience */}
            <LinearGradient
                colors={['#16a34a22', 'transparent']}
                style={{ position: 'absolute', width: '100%', height: '50%' }}
            />

            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Profile Header */}
                <View className="items-center justify-center pt-24 pb-12">

                    {/* Avatar Container with Glow */}
                    <Animated.View
                        entering={FadeInDown.delay(100)}
                        className="relative"
                    >
                        <View className="absolute inset-0 bg-green-500 rounded-full blur-2xl opacity-40" />
                        <View className="w-32 h-32 rounded-full bg-zinc-900 items-center justify-center border-4 border-green-500/50 mb-6 overflow-hidden shadow-2xl shadow-green-500/50">
                            {user.avatar ? (
                                <Image source={{ uri: `https://erickvillon.dev${user.avatar}` }} className="w-full h-full" />
                            ) : (
                                <User size={60} color="#e4e4e7" />
                            )}
                        </View>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(200)} className="items-center">
                        <Text className="text-white text-3xl font-bold tracking-tight mb-2">{user.name}</Text>
                        <View className="bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20">
                            <Text className="text-green-400 font-semibold text-xs uppercase tracking-widest">{user.role}</Text>
                        </View>
                    </Animated.View>
                </View>


                {/* Menu Options */}
                <View className="px-6 gap-4">
                    {menuItems.map((item, index) => (
                        <Animated.View
                            key={index}
                            entering={FadeInDown.delay(item.delay)}
                        >
                            <TouchableOpacity
                                className="bg-zinc-900/40 border border-white/5 p-5 rounded-2xl flex-row items-center justify-between active:bg-zinc-800/60"
                                onPress={() => { }}
                            >
                                <View className="flex-row items-center gap-4">
                                    <View className="bg-zinc-800/80 p-2.5 rounded-xl border border-white/5">
                                        <item.icon size={20} color="#16a34a" />
                                    </View>
                                    <Text className="text-white font-medium text-lg">{item.label}</Text>
                                </View>
                                <ChevronRight size={20} color="#52525b" />
                            </TouchableOpacity>
                        </Animated.View>
                    ))}

                    <Animated.View entering={FadeInDown.delay(500)}>
                        <TouchableOpacity
                            className="flex-row items-center justify-center bg-red-500/10 border border-red-500/30 p-5 rounded-2xl mt-8 active:bg-red-500/20"
                            onPress={() => logout.mutate()}
                        >
                            <Text className="text-red-400 font-bold text-lg mr-2">Logout</Text>
                            <LogOut size={20} color="#f87171" />
                        </TouchableOpacity>
                    </Animated.View>
                </View>

                <View className="items-center mt-12 mb-6">
                    <Text className="text-zinc-800 text-xs font-mono">v1.2.0 • Build 2024</Text>
                </View>

            </ScrollView>
        </View>
    );
}
