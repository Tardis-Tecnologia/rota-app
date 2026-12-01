import { MAP_WEBVIEW_HTML } from '@/components/map/mapWebViewHtml';
import type { Region } from '@/types';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

type MapWebViewCommand = {
  type: string;
  [key: string]: unknown;
};

export type MapWebViewBridgeRef = {
  sendCommand: (command: MapWebViewCommand) => void;
};

type MapWebViewBridgeProps = {
  style?: ViewStyle;
  onBridgeReady?: () => void;
  onReady?: () => void;
  onRegionChangeComplete?: (region: Region, isUserInteraction: boolean) => void;
  onUserDragMap?: () => void;
  onUserGestureStart?: () => void;
  onMarkerPress?: (id: string) => void;
};

const WEB_BRIDGE_STUB =
  '<script>window.ReactNativeWebView={postMessage:function(data){parent.postMessage(String(data),"*");}};</script>';

function htmlForBrowser(): string {
  return MAP_WEBVIEW_HTML.replace('<head>', `<head>${WEB_BRIDGE_STUB}`);
}

const MapWebViewBridge = forwardRef<MapWebViewBridgeRef, MapWebViewBridgeProps>(
  function MapWebViewBridge(
    { style, onBridgeReady, onReady, onRegionChangeComplete, onUserDragMap, onUserGestureStart, onMarkerPress },
    ref,
  ) {
    const frameRef = useRef<HTMLIFrameElement>(null);
    const html = useMemo(() => htmlForBrowser(), []);

    const dispatchToWeb = useCallback((command: MapWebViewCommand) => {
      const serialized = JSON.stringify(command);
      frameRef.current?.contentWindow?.postMessage(serialized, '*');
    }, []);

    useImperativeHandle(ref, () => ({ sendCommand: dispatchToWeb }), [dispatchToWeb]);

    useEffect(() => {
      const onMessage = (event: MessageEvent) => {
        if (event.source !== frameRef.current?.contentWindow) return;
        if (typeof event.data !== 'string') return;
        try {
          const payload = JSON.parse(event.data) as {
            type?: string;
            latitude?: number;
            longitude?: number;
            latitudeDelta?: number;
            longitudeDelta?: number;
            isUserInteraction?: boolean;
            id?: string;
            message?: string;
          };

          if (payload.type === 'htmlReady') {
            onBridgeReady?.();
            return;
          }
          if (payload.type === 'ready') {
            onReady?.();
            return;
          }
          if (payload.type === 'userGestureStart') {
            onUserGestureStart?.();
            return;
          }
          if (payload.type === 'regionChange') {
            if (
              payload.latitude == null ||
              payload.longitude == null ||
              payload.latitudeDelta == null ||
              payload.longitudeDelta == null
            ) {
              return;
            }
            if (payload.isUserInteraction) onUserDragMap?.();
            onRegionChangeComplete?.(
              {
                latitude: payload.latitude,
                longitude: payload.longitude,
                latitudeDelta: payload.latitudeDelta,
                longitudeDelta: payload.longitudeDelta,
              },
              !!payload.isUserInteraction,
            );
            return;
          }
          if (payload.type === 'markerPress' && payload.id) {
            onMarkerPress?.(payload.id);
            return;
          }
          if (payload.type === 'mapError') {
            console.warn('[MapWeb]', payload.message ?? 'erro no mapa');
          }
        } catch {
          // ignore malformed messages
        }
      };
      window.addEventListener('message', onMessage);
      return () => window.removeEventListener('message', onMessage);
    }, [onBridgeReady, onMarkerPress, onReady, onRegionChangeComplete, onUserDragMap, onUserGestureStart]);

    return (
      <View style={[styles.container, style]}>
        <iframe
          ref={frameRef}
          title="Mapa"
          srcDoc={html}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            background: '#e8ecf1',
          }}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0, position: 'relative' },
});

export default MapWebViewBridge;
