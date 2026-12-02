import { Nunito_500Medium, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import {
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  Outfit_900Black,
} from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { usePartida } from '../partida/usePartida';
import { registrarServiceWorker } from '../pwa/registrarServiceWorker';

export default function RootLayout() {
  // Sem as fontes, o app segue com as do sistema: nunca fica preso numa tela vazia.
  useFonts({
    Nunito_500Medium,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    Outfit_900Black,
  });

  useEffect(() => {
    registrarServiceWorker();
    void usePartida.getState().carregarPartidaSalva();
  }, []);

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: '#fbf6ec' } }}>
        <Stack.Screen name="index" options={{ title: 'Revela!' }} />
        <Stack.Screen name="equipes" options={{ title: 'Equipes' }} />
        <Stack.Screen name="passe" options={{ title: 'Passe o celular' }} />
        <Stack.Screen name="dica" options={{ title: 'Dica' }} />
        <Stack.Screen name="solo" options={{ title: 'Solo Scripturas' }} />
        <Stack.Screen name="roubo" options={{ title: 'Roubo' }} />
        <Stack.Screen name="revelacao" options={{ title: 'Revelação' }} />
        <Stack.Screen name="tabuleiro" options={{ headerShown: false }} />
        <Stack.Screen name="vitoria" options={{ title: 'Vitória' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
});
