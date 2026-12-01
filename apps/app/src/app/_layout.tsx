import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: '#fbf6ec' } }}>
        <Stack.Screen name="index" options={{ title: 'Revela!' }} />
        <Stack.Screen name="dica" options={{ title: 'Dica' }} />
      </Stack>
    </>
  );
}
