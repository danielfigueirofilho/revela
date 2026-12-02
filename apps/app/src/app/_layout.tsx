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
import { cor } from '../tema';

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
      {/* As telas do protótipo não têm cabeçalho: cada uma traz a sua moldura (`Tela`). */}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cor.fundo } }}>
        <Stack.Screen name="index" options={{ title: 'Revela!' }} />
        <Stack.Screen name="equipes" options={{ title: 'Equipes' }} />
        <Stack.Screen name="passe" options={{ title: 'Passe o celular' }} />
        <Stack.Screen name="dica" options={{ title: 'Dica' }} />
        <Stack.Screen name="solo" options={{ title: 'Solo Scripturas' }} />
        <Stack.Screen name="roubo" options={{ title: 'Roubo' }} />
        <Stack.Screen name="revelacao" options={{ title: 'Revelação' }} />
        <Stack.Screen name="tabuleiro" options={{ title: 'Tabuleiro' }} />
        <Stack.Screen name="mapa" options={{ title: 'Mapa' }} />
        <Stack.Screen name="vitoria" options={{ title: 'Vitória' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cor.fundo },
});
