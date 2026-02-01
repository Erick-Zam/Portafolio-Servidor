import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar } from 'react-native';
import { useLogin } from '@/hooks/useUser';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Lock, Loader2, Cpu } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const login = useLogin();

    const handleLogin = () => {
        login.mutate({ email, password });
    };

    return (
        <View className="flex-1 bg-black">
            <StatusBar barStyle="light-content" />

            {/* Ambient Background Gradient */}
            <LinearGradient
                colors={['#16a34a44', 'transparent']}
                style={{ position: 'absolute', width: '100%', height: '50%' }}
            />

            <SafeAreaView className="flex-1 justify-center px-8">

                {/* Header Icon & Text */}
                <Animated.View entering={FadeInDown.delay(100)} className="items-center mb-16">
                    <View className="relative mb-8">
                        <View className="absolute inset-0 bg-green-500 blur-2xl opacity-30 rounded-full" />
                        <View className="w-28 h-28 bg-zinc-900/80 rounded-3xl items-center justify-center border border-white/10 shadow-2xl shadow-green-500/30 transform rotate-3">
                            <Cpu size={48} color="#4ade80" />
                        </View>
                        <View className="absolute -bottom-2 -right-2 w-28 h-28 bg-zinc-900/80 rounded-3xl border border-white/5 -z-10 transform -rotate-6 opacity-50" />
                    </View>

                    <Text className="text-white text-4xl font-extrabold tracking-tight text-center">Welcome back,</Text>
                    <Text className="text-white text-4xl font-extrabold tracking-tight text-center text-green-500">Erick Villon.</Text>
                </Animated.View>

                {/* Form Inputs */}
                <Animated.View entering={FadeInDown.delay(200)} className="gap-5 w-full">

                    <View className="bg-zinc-900/50 border border-white/10 rounded-2xl px-4 py-1 h-16 flex-row items-center">
                        <Mail size={20} color="#71717a" />
                        <TextInput
                            placeholder="Email Address"
                            placeholderTextColor="#52525b"
                            className="flex-1 text-white ml-4 font-medium h-full text-base"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View className="bg-zinc-900/50 border border-white/10 rounded-2xl px-4 py-1 h-16 flex-row items-center">
                        <Lock size={20} color="#71717a" />
                        <TextInput
                            placeholder="Password"
                            placeholderTextColor="#52525b"
                            className="flex-1 text-white ml-4 font-medium h-full text-base"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    {/* Gradient Button */}
                    <TouchableOpacity
                        className={`mt-6 h-16 rounded-full overflow-hidden shadow-lg shadow-green-500/20 ${login.isPending ? 'opacity-80' : ''}`}
                        onPress={handleLogin}
                        disabled={login.isPending}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['#16a34a', '#15803d']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            className="w-full h-full items-center justify-center"
                        >
                            {login.isPending ? (
                                <Loader2 size={24} color="#fff" className="animate-spin" />
                            ) : (
                                <Text className="text-white font-bold text-lg tracking-wide">Sign In</Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    {login.isError && (
                        <View className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl mt-2">
                            <Text className="text-red-400 text-center font-medium">Invalid credentials. Please try again.</Text>
                        </View>
                    )}

                    <View className="flex-row justify-between mt-4">
                        <TouchableOpacity>
                            <Text className="text-zinc-500 font-medium">Forgot Password?</Text>
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Text className="text-white font-medium">Create Account</Text>
                        </TouchableOpacity>
                    </View>

                </Animated.View>
            </SafeAreaView>
        </View>
    );
}
