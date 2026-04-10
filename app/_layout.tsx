// app/_layout.tsx
import { Stack } from 'expo-router';

export default function Layout() {
    return (
        <Stack>
            {/* Ana ekranımızın (index) başlığını gizliyoruz ki oyun tam ekran olsun */}
            <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
    );
}