import MapLibreMapaView, { type MapLibreMapaViewRef } from '@/components/MapLibreMapaView';
import { AppColors } from '@/constants/theme';
import { getTourismItinerary, tourismCategoryColor, type TourismItinerary } from '@/services/tourismApi';
import type { Localizacao, PontoInteresse } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TurismoRoteiroScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapLibreMapaViewRef | null>(null);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const itineraryId = String(id ?? '').trim();
  const [item, setItem] = useState<TourismItinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!itineraryId) {
        setError('Roteiro inválido');
        setLoading(false);
        return;
      }
      try {
        const next = await getTourismItinerary(itineraryId);
        if (mounted) setItem(next);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : 'Não foi possível carregar o roteiro.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, [itineraryId]);

  const mappedStops = useMemo(
    () =>
      (item?.stops ?? [])
        .map((stop) => stop.spot)
        .filter((spot): spot is NonNullable<typeof spot> => Boolean(spot?.latitude && spot?.longitude)),
    [item],
  );

  const pontos = useMemo<PontoInteresse[]>(
    () =>
      mappedStops.map((spot, index) => ({
        id: spot.id,
        titulo: `${index + 1}. ${spot.title}`,
        descricao: spot.neighborhood ?? '',
        latitude: spot.latitude as number,
        longitude: spot.longitude as number,
        markerColor: tourismCategoryColor(spot.category),
        photoUrl: spot.imageUrl ?? undefined,
      })),
    [mappedStops],
  );

  const localizacao = useMemo<Localizacao>(() => {
    if (mappedStops.length === 0) {
      return { latitude: -22.92, longitude: -42.82, latitudeDelta: 0.08, longitudeDelta: 0.08 };
    }
    const lats = mappedStops.map((spot) => spot.latitude as number);
    const lngs = mappedStops.map((spot) => spot.longitude as number);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(0.04, (maxLat - minLat) * 1.8 || 0.06),
      longitudeDelta: Math.max(0.04, (maxLng - minLng) * 1.8 || 0.06),
    };
  }, [mappedStops]);

  useEffect(() => {
    if (mappedStops.length < 2) {
      mapRef.current?.clearRoute();
      return;
    }
    mapRef.current?.setRoute({
      coordinates: mappedStops.map((spot) => [spot.longitude as number, spot.latitude as number]),
      origin: {
        latitude: mappedStops[0].latitude as number,
        longitude: mappedStops[0].longitude as number,
      },
      destination: {
        latitude: mappedStops[mappedStops.length - 1].latitude as number,
        longitude: mappedStops[mappedStops.length - 1].longitude as number,
        title: mappedStops[mappedStops.length - 1].title,
      },
    });
  }, [mappedStops]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back-outline" size={22} color="#334155" />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {item?.title ?? 'Roteiro'}
        </Text>
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={AppColors.primary} />
        </View>
      ) : error || !item ? (
        <View style={styles.state}>
          <Text style={styles.error}>{error || 'Roteiro não encontrado'}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.hero} /> : null}
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>
              {[item.durationLabel, `${item.stops.length} pontos`].filter(Boolean).join(' · ')}
            </Text>
            <Text style={styles.body}>{item.description || 'Sem descrição cadastrada.'}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Mapa do roteiro</Text>
            <View style={styles.mapBox}>
              <MapLibreMapaView
                ref={mapRef}
                localizacao={localizacao}
                pontos={pontos}
                viewMode="2d"
                markerVariant="dot"
                onMarkerPress={(ponto) => router.push(`/turismo/${ponto.id}`)}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Pontos do percurso</Text>
            {item.stops.map((stop, index) => {
              const spot = stop.spot;
              if (!spot) return null;
              return (
                <Pressable
                  key={stop.id}
                  style={styles.stop}
                  onPress={() => router.push(`/turismo/${spot.id}`)}
                >
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{index + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stopTitle}>{spot.title}</Text>
                    <Text style={styles.meta}>{stop.note || spot.neighborhood || spot.address}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: '#0F172A' },
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  hero: { width: '100%', height: 180, borderRadius: 16, backgroundColor: '#E2E8F0' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.9)',
    gap: 8,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 13, color: '#64748B' },
  body: { fontSize: 15, lineHeight: 22, color: '#334155' },
  section: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  mapBox: { height: 240, borderRadius: 12, overflow: 'hidden', backgroundColor: '#E2E8F0' },
  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  stopTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#64748B' },
});
