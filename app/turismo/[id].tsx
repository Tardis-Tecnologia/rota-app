import MapLibreMapaView from '@/components/MapLibreMapaView';
import { EXPLORE_MAP_3D_ZOOM_DELTA } from '@/constants/exploreMap';
import { AppColors } from '@/constants/theme';
import {
  getTourismSpot,
  listTourismItineraries,
  tourismCategoryColor,
  tourismCategoryLabel,
  type TourismItinerary,
  type TourismSpot,
} from '@/services/tourismApi';
import type { Localizacao, PontoInteresse } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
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

export default function TurismoSpotScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const spotId = String(id ?? '').trim();
  const [spot, setSpot] = useState<TourismSpot | null>(null);
  const [routes, setRoutes] = useState<TourismItinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view3d, setView3d] = useState(true);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!spotId) {
        setError('Atração inválida');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [nextSpot, itineraries] = await Promise.all([
          getTourismSpot(spotId),
          listTourismItineraries(),
        ]);
        if (!mounted) return;
        setSpot(nextSpot);
        setView3d(nextSpot.map3dEnabled);
        setRoutes(itineraries.filter((item) => item.stops.some((stop) => stop.spotId === spotId)));
      } catch (e) {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : 'Não foi possível carregar a atração.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, [spotId]);

  const hasCoords = spot?.latitude != null && spot?.longitude != null;
  const localizacao = useMemo<Localizacao | null>(() => {
    if (!hasCoords || !spot) return null;
    const delta = (view3d ? EXPLORE_MAP_3D_ZOOM_DELTA : 0.012) * (spot.map3dEnabled ? 1 : 8);
    return {
      latitude: spot.latitude as number,
      longitude: spot.longitude as number,
      latitudeDelta: delta,
      longitudeDelta: delta,
    };
  }, [hasCoords, spot, view3d]);

  const pontos = useMemo<PontoInteresse[]>(() => {
    if (!spot || !hasCoords) return [];
    return [
      {
        id: spot.id,
        titulo: spot.title,
        descricao: spot.neighborhood ?? '',
        latitude: spot.latitude as number,
        longitude: spot.longitude as number,
        markerColor: tourismCategoryColor(spot.category),
        photoUrl: spot.imageUrl ?? undefined,
      },
    ];
  }, [hasCoords, spot]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back-outline" size={22} color="#334155" />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {spot?.title ?? 'Atração'}
        </Text>
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={AppColors.primary} />
        </View>
      ) : error || !spot ? (
        <View style={styles.state}>
          <Text style={styles.error}>{error || 'Atração não encontrada'}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {spot.imageUrl ? <Image source={{ uri: spot.imageUrl }} style={styles.hero} /> : null}

          <View style={styles.card}>
            <View
              style={[styles.chip, { backgroundColor: `${tourismCategoryColor(spot.category)}22` }]}
            >
              <Text style={[styles.chipText, { color: tourismCategoryColor(spot.category) }]}>
                {tourismCategoryLabel(spot.category)}
              </Text>
            </View>
            <Text style={styles.title}>{spot.title}</Text>
            <Text style={styles.meta}>
              {[spot.neighborhood, spot.address].filter(Boolean).join(' · ') || 'Maricá'}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Descrição</Text>
            <Text style={styles.body}>{spot.description || 'Sem descrição cadastrada.'}</Text>
          </View>

          {spot.visitingTips ? (
            <View style={styles.card}>
              <Text style={styles.section}>Como visitar</Text>
              <Text style={styles.body}>{spot.visitingTips}</Text>
            </View>
          ) : null}

          {localizacao ? (
            <View style={styles.card}>
              <View style={styles.mapHead}>
                <Text style={styles.section}>Mapa</Text>
                {spot.map3dEnabled ? (
                  <Pressable style={styles.toggle} onPress={() => setView3d((value) => !value)}>
                    <Ionicons name={view3d ? 'cube' : 'map-outline'} size={14} color="#0F172A" />
                    <Text style={styles.toggleText}>{view3d ? '3D' : '2D'}</Text>
                  </Pressable>
                ) : (
                  <Text style={styles.meta}>Vista 2D</Text>
                )}
              </View>
              <View style={styles.mapBox}>
                <MapLibreMapaView
                  localizacao={localizacao}
                  pontos={pontos}
                  viewMode={spot.map3dEnabled && view3d ? '3d' : '2d'}
                  markerVariant="dot"
                />
              </View>
            </View>
          ) : null}

          {routes.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.section}>Roteiros</Text>
              {routes.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.routeRow}
                  onPress={() => router.push(`/turismo/roteiro/${item.id}`)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.routeTitle}>{item.title}</Text>
                    <Text style={styles.meta}>
                      {[item.durationLabel, `${item.stops.length} pontos`].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </Pressable>
              ))}
            </View>
          ) : null}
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
  hero: { width: '100%', height: 210, borderRadius: 16, backgroundColor: '#E2E8F0' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.9)',
    gap: 8,
  },
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  chipText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 13, color: '#64748B' },
  section: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  body: { fontSize: 15, lineHeight: 22, color: '#334155' },
  mapHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  toggleText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  mapBox: { height: 240, borderRadius: 12, overflow: 'hidden', backgroundColor: '#E2E8F0' },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
  },
  routeTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: '#64748B', textAlign: 'center' },
});
