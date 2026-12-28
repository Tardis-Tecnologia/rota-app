import { AppColors } from '@/constants/theme';
import {
  getMyUrbanReport,
  URBAN_REPORT_STATUS_LABEL,
  type UrbanReportResponseDto,
} from '@/services/urbanReportsApi';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChamadoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<UrbanReportResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setItem(await getMyUrbanReport(String(id)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível abrir o chamado.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Voltar">
          <Ionicons name="chevron-back" size={24} color={AppColors.text.primary} />
        </Pressable>
        <Text style={styles.title}>Chamado</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={AppColors.primary} />
        </View>
      ) : error || !item ? (
        <Text style={styles.error}>{error ?? 'Chamado não encontrado.'}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.reportTitle}>{item.title}</Text>
          <Text style={styles.status}>{URBAN_REPORT_STATUS_LABEL[item.status] ?? item.status}</Text>
          <View style={styles.block}>
            <Text style={styles.label}>Descrição</Text>
            <Text style={styles.value}>{item.description}</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Data de abertura</Text>
            <Text style={styles.value}>{formatDate(item.createdAt)}</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Data de aceite</Text>
            <Text style={styles.value}>{formatDate(item.acceptedAt)}</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Data de resolução</Text>
            <Text style={styles.value}>{formatDate(item.resolvedAt)}</Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background.default },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '700', color: AppColors.text.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { padding: 20, color: AppColors.status.error },
  content: { padding: 16, gap: 12 },
  reportTitle: { fontSize: 22, fontWeight: '700', color: AppColors.text.primary },
  status: { fontSize: 16, fontWeight: '700', color: AppColors.primary },
  block: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: { fontSize: 12, fontWeight: '700', color: AppColors.text.secondary, textTransform: 'uppercase' },
  value: { marginTop: 6, fontSize: 15, color: AppColors.text.primary },
});
