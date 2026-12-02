import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { usePartida } from '../partida/usePartida';
import { registrarServiceWorker } from '../pwa/registrarServiceWorker';

export default function RootLayout() {
  useEffect(() => {
    registrarServiceWorker();
    void usePartida.getState().carregarPartidaSalva();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: '#fbf6ec' } }}>
        <Stack.Screen name="index" options={{ title: 'Revela!' }} />
        <Stack.Screen name="equipes" options={{ title: 'Equipes' }} />
        <Stack.Screen name="passe" options={{ title: 'Passe o celular' }} />
        <Stack.Screen name="dica" options={{ title: 'Dica' }} />
        <Stack.Screen name="solo" options={{ title: 'Solo Scripturas' }} />
        <Stack.Screen name="roubo" options={{ title: 'Roubo' }} />
        <Stack.Screen name="revelacao" options={{ title: 'Revelação' }} />
        <Stack.Screen name="vitoria" options={{ title: 'Vitória' }} />
      </Stack>
    </>
  );
}
