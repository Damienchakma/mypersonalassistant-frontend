import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUserStore } from '@/src/store/userStore';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
    const { profile, isHydrated } = useUserStore();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const performCheck = async () => {
            try {
                console.log('🔍 [Index] Starting persistence check...');
                const storageValue = await AsyncStorage.getItem('HAS_COMPLETED_ONBOARDING');
                console.log('🔍 [Index] Read from storage:', storageValue);

                if (storageValue === 'true') {
                    console.log('✅ [Index] Onboarding complete. Navigating to tabs.');
                    // Attempt to sync store if needed, but prioritize navigation
                    useUserStore.getState().completeOnboarding();
                    router.replace('/(tabs)');
                } else {
                    console.log('⚠️ [Index] Onboarding NOT complete. Navigating to onboarding.');
                    router.replace('/onboarding');
                }
            } catch (err) {
                console.error('❌ [Index] Storage error:', err);
                router.replace('/onboarding');
            } finally {
                setIsChecking(false);
            }
        };

        performCheck();
    }, []);

    if (isChecking) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
                <ActivityIndicator size="large" color="#ffffff" />
            </View>
        );
    }

    return null;
}
