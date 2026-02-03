import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Dimensions } from 'react-native';
import { useLogin } from '@/hooks/useUser';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Lock, Loader2, Zap, ArrowRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const login = useLogin();

    const handleLogin = () => {
        login.mutate({ email, password });
    };

    return (
        <View className="flex-1 bg-background select-none">
            <StatusBar barStyle="light-content" backgroundColor="#09090b" />

            {/* Background ambient glow */}
            <View className="absolute top-0 left-0 right-0 h-[60%] overflow-hidden">
                <LinearGradient
                    colors={['rgba(22, 163, 74, 0.15)', 'transparent']}
                    className="w-full h-full"
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                />
            </View>

            <SafeAreaView className="flex-1">
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    className="flex-1"
                >
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                        showsVerticalScrollIndicator={false}
                        className="px-6"
                    >
                        {/* Logo / Header Section */}
                        <Animated.View entering={FadeInUp.delay(200).springify()} className="items-center mb-12">
                            <View className="w-20 h-20 bg-zinc-900 rounded-2xl items-center justify-center border border-zinc-800 shadow-2xl shadow-green-500/20 mb-6 rotate-3">
                                <Zap size={36} color="#22c55e" fill="#22c55e" />
                            </View>
                            <View>
                                <Text className="text-white text-3xl font-bold text-center">Welcome Back</Text>
                                <Text className="text-zinc-500 text-lg text-center mt-1">Sign in to continue</Text>
                            </View>
                        </Animated.View>

                        {/* Form Section */}
                        <Animated.View entering={FadeInDown.delay(400).springify()} className="space-y-4">

                            {/* Email Input */}
                            <View className="space-y-1.5">
                                <Text className="text-zinc-400 ml-1 text-sm font-medium">Email</Text>
                                <View className="flex-row items-center bg-zinc-900/80 border border-zinc-800 rounded-xl px-4 h-14 focus:border-green-500/50 transition-colors">
                                    <Mail size={20} color="#71717a" />
                                    <TextInput
                                        placeholder="name@example.com"
                                        placeholderTextColor="#52525b"
                                        className="flex-1 color-white ml-3 text-base font-medium"
                                        value={email}
                                        onChangeText={setEmail}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                    />
                                </View>
                            </View>

                            {/* Password Input */}
                            <View className="space-y-1.5 mt-4">
                                <Text className="text-zinc-400 ml-1 text-sm font-medium">Password</Text>
                                <View className="flex-row items-center bg-zinc-900/80 border border-zinc-800 rounded-xl px-4 h-14 focus:border-green-500/50 transition-colors">
                                    <Lock size={20} color="#71717a" />
                                    <TextInput
                                        placeholder="••••••••••••"
                                        placeholderTextColor="#52525b"
                                        className="flex-1 color-white ml-3 text-base font-medium"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry
                                    />
                                </View>
                                <TouchableOpacity className="self-end mt-2">
                                    <Text className="text-green-500 text-sm font-medium">Forgot Password?</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Error Message */}
                            {login.isError && (
                                <Animated.View entering={FadeInDown} className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg mt-2">
                                    <Text className="text-red-400 text-center text-sm">Invalid email or password.</Text>
                                </Animated.View>
                            )}

                            {/* Sign In Button */}
                            <TouchableOpacity
                                className="mt-6 shadow-lg shadow-green-500/20"
                                onPress={handleLogin}
                                disabled={login.isPending}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={['#16a34a', '#15803d']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    className="h-14 rounded-xl items-center justify-center flex-row space-x-2"
                                >
                                    {login.isPending ? (
                                        <Loader2 size={24} color="white" className="animate-spin" />
                                    ) : (
                                        <>
                                            <Text className="text-white font-bold text-lg">Sign In</Text>
                                            <ArrowRight size={20} color="white" strokeWidth={2.5} />
                                        </>
                                    )}
                                </LinearGradient>
                            </TouchableOpacity>

                        </Animated.View>

                        {/* Footer */}
                        <Animated.View entering={FadeInDown.delay(600)} className="flex-row justify-center mt-12">
                            <Text className="text-zinc-500">Don't have an account? </Text>
                            <TouchableOpacity>
                                <Text className="text-green-500 font-bold">Sign up</Text>
                            </TouchableOpacity>
                        </Animated.View>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}
