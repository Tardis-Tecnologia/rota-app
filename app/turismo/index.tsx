import MapLibreMapaView, { type MapLibreMapaViewRef } from '@/components/MapLibreMapaView';
import { EXPLORE_MAP_3D_ZOOM_DELTA } from '@/constants/exploreMap';
import { AppColors } from '@/constants/theme';
import { useWhitelabelMapCenter } from '@/hooks/useWhitelabelCity';
import {
  listTourismItineraries,
  listTourismSpots,
  tourismCategoryColor,
  tourismCategoryLabel,
  type TourismItinerary,
  type TourismSpot,
} from '@/services/tourismApi';
import type { Localizacao, PontoInteresse } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Tab = 'spots' | 'routes';

export default function TurismoIndexScreen() {
  const cityCenter = useWhitelabelMapCenter();
  const mapRef = useRef<MapLibreMapaViewRef | null>(null);
  const [tab, setTab] = useState<Tab>('spots');
  const [spots, setSpots] = useState<TourismSpot[]>([]);
  const [itineraries, setItineraries] = useState<TourismItinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view3d, setView3d] = useState(true);

  const localizacao = useMemo<Localizacao>(
    () => ({
      ...cityCenter,
      latitudeDelta: view3d ? EXPLORE_MAP_3D_ZOOM_DELTA * 18 : 0.08,
      longitudeDelta: view3d ? EXPLORE_MAP_3D_ZOOM_DELTA * 18 : 0.08,
    }),
    [cityCenter, view3d],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextSpots, nextItineraries] = await Promise.all([
        listTourismSpots(),
        listTourismItineraries(),
      ]);
      setSpots(nextSpots);
      setItineraries(nextItineraries);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar o turismo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pontos = useMemo<PontoInteresse[]>(
    () =>
      spots
        .filter((spot) => spot.latitude != null && spot.longitude != null)
        .map((spot) => ({
          id: spot.id,
          titulo: spot.title,
          descricao: spot.neighborhood ?? tourismCategoryLabel(spot.category),
          latitude: spot.latitude as number,
          longitude: spot.longitude as number,
          markerColor: tourismCategoryColor(spot.category),
          photoUrl: spot.imageUrl ?? undefined,
          formattedAddress: spot.address ?? undefined,
          about: spot.description ?? undefined,
          placeType: 'tourism',
        })),
    [spots],
  );

  return (
    <View style={styles.container}>
      <View style={styles.mapWrap}>
        <MapLibreMapaView
          ref={mapRef}
          localizacao={localizacao}
          pontos={pontos}
          viewMode={view3d ? '3d' : '2d'}
          markerVariant="dot"
          onMarkerPress={(ponto) => router.push(`/turismo/${ponto.id}`)}
        />
        <Pressable
          style={styles.mapToggle}
          onPress={() => setView3d((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={view3d ? 'Usar mapa 2D' : 'Usar mapa 3D'}
        >
          <Ionicons name={view3d ? 'cube' : 'map-outline'} size={16} color="#0F172A" />
          <Text style={styles.mapToggleText}>{view3d ? 'Mapa 3D' : 'Mapa 2D'}</Text>
        </Pressable>
      </View>

      <View style={styles.sheet}>
        <View style={styles.segment}>
          {(['spots', 'routes'] as const).map((key) => {
            const active = tab === key;
            return (
              <Pressable
                key={key}
                onPress={() => setTab(key)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {key === 'spots' ? 'Atrações' : 'Roteiros'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator color={AppColors.primary} />
            <Text style={styles.stateText}>Carregando turismo…</Text>
          </View>
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.errorTitle}>Não foi possível carregar</Text>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retry}>
              <Text style={styles.retryText}>Tentar de novo</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {tab === 'spots'
              ? spots.map((spot) => (
                  <Pressable
                    key={spot.id}
                    style={styles.card}
                    onPress={() => router.push(`/turismo/${spot.id}`)}
                  >
                    {spot.imageUrl ? (
                      <Image source={{ uri: spot.imageUrl }} style={styles.cardImage} />
                    ) : (
                      <View style={[styles.cardImage, styles.cardImageFallback]}>
                        <Ionicons name="image-outline" size={22} color="#94A3B8" />
                      </View>
                    )}
                    <View style={styles.cardBody}>
                      <View
                        style={[
                          styles.chip,
                          { backgroundColor: `${tourismCategoryColor(spot.category)}22` },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: tourismCategoryColor(spot.category) }]}>
                          {tourismCategoryLabel(spot.category)}
                        </Text>
                      </View>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {spot.title}
                      </Text>
                      <Text style={styles.cardMeta} numberOfLines={1}>
                        {spot.neighborhood || spot.address || 'Maricá'}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </Pressable>
                ))
              : itineraries.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.card}
                    onPress={() => router.push(`/turismo/roteiro/${item.id}`)}
                  >
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
                    ) : (
                      <View style={[styles.cardImage, styles.cardImageFallback]}>
                        <Ionicons name="map-outline" size={22} color="#94A3B8" />
                      </View>
                    )}
                    <View style={styles.cardBody}>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardMeta} numberOfLines={2}>
                        {[item.durationLabel, `${item.stops.length} pontos`]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </Pressable>
                ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  mapWrap: { height: 250, backgroundColor: '#E2E8F0' },
  mapToggle: {
    position: 'absolute',
    right: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mapToggleText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  sheet: {
    flex: 1,
    marginTop: -18,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: '#F8FAFC',
    paddingTop: 14,
  },
  segment: {
    flexDirection: 'row',
    marginHorizontal: 16,
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  segmentText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  segmentTextActive: { color: AppColors.primary },
  list: { padding: 16, paddingBottom: 32, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.9)',
  },
  cardImage: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#E2E8F0' },
  cardImageFallback: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  cardMeta: { marginTop: 4, fontSize: 12, color: '#64748B' },
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 4 },
  chipText: { fontSize: 11, fontWeight: '700' },
  state: { padding: 32, alignItems: 'center', gap: 8 },
  stateText: { fontSize: 13, color: '#64748B', textAlign: 'center' },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  retry: { marginTop: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: AppColors.primary },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
});
