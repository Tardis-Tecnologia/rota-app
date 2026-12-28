import { AuthNavigationSync } from '@/components/AuthNavigationSync';
import { ThemeSyncOnNavigation } from '@/components/ThemeSyncOnNavigation';
import WelcomeGate from '@/components/WelcomeGate';
import { AppThemeProvider } from '@/contexts/AppThemeContext';
import { CityBrandProvider } from '@/contexts/CityBrandContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ForumModerationProvider } from '@/contexts/ForumModerationContext';
import { VisitanteLoginDialogProvider } from '@/contexts/VisitanteLoginDialogContext';
import { ConversationsProvider } from '@/contexts/ConversationsContext';
import { configureGoogleSignIn } from '@/services/googleAuth';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CityBrandProvider>
        <WelcomeGate>
        <ForumModerationProvider>
        <VisitanteLoginDialogProvider>
        <AppThemeProvider>
        <AuthNavigationSync />
        <ThemeSyncOnNavigation />
        <ConversationsProvider>
          <ThemeProvider value={DefaultTheme}>
            <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="notifications"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="HealthService"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="SearchTab" options={{ headerShown: false }} />

          <Stack.Screen name="PublicTransportation" options={{ headerShown: false }} />
          <Stack.Screen
            name="ServicesAndProfessionals"
            options={{ title: 'Serviços e Profissionais', headerShown: false }}
          />
          <Stack.Screen name="guia" options={{ headerShown: false }} />
          <Stack.Screen name="directions" options={{ headerShown: false }} />
          <Stack.Screen name="EducationTab" options={{ headerShown: false }} />
          <Stack.Screen name="education" options={{ headerShown: false }} />
          <Stack.Screen name="saude/agendar" options={{ headerShown: false }} />
          <Stack.Screen name="saude/agendamentos" options={{ headerShown: false }} />
          <Stack.Screen name="saude/exames" options={{ headerShown: false }} />
          <Stack.Screen name="saude/fila" options={{ headerShown: false }} />
          <Stack.Screen name="saude/teleconsulta" options={{ headerShown: false }} />
          <Stack.Screen name="saude/unidades" options={{ headerShown: false }} />
          <Stack.Screen name="JobsTab" options={{ headerShown: false }} />
          <Stack.Screen name="EditalDetail" options={{ headerShown: false }} />
          <Stack.Screen name="JobDetailTab" options={{ headerShown: false }} />
          <Stack.Screen name="JobCandidateProfile" options={{ headerShown: false }} />
          <Stack.Screen name="CertificadosMedalhas" options={{ headerShown: false }} />
          <Stack.Screen name="ProfileProviderTab" options={{ headerShown: false }} />
          <Stack.Screen name="ChatTab" options={{ headerShown: false }} />
          <Stack.Screen name="Profile" options={{ headerShown: false }} />
          <Stack.Screen name="edit-account" options={{ headerShown: false }} />
          <Stack.Screen name="missions" options={{ headerShown: false }} />
          <Stack.Screen name="comerciante" options={{ headerShown: false }} />
          <Stack.Screen name="forum" options={{ headerShown: false }} />
          <Stack.Screen name="evento" options={{ headerShown: false }} />
          <Stack.Screen name="novidade" options={{ headerShown: false }} />
          <Stack.Screen name="enquetes" options={{ headerShown: false }} />
          <Stack.Screen name="marketplace" options={{ headerShown: false }} />
          <Stack.Screen name="works" options={{ headerShown: false }} />
          <Stack.Screen name="chamados" options={{ headerShown: false }} />
          <Stack.Screen name="demands" options={{ headerShown: false }} />
          <Stack.Screen name="turismo" options={{ headerShown: false }} />
        </Stack>
            <StatusBar style="dark" />
          </ThemeProvider>
        </ConversationsProvider>
        </AppThemeProvider>
        </VisitanteLoginDialogProvider>
        </ForumModerationProvider>
        </WelcomeGate>
        </CityBrandProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
