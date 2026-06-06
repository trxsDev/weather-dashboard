'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface WeatherMapProps {
  lat: number;
  lon: number;
  onCoordinatesChange: (lat: number, lon: number) => void;
}

export default function WeatherMap({ lat, lon, onCoordinatesChange }: WeatherMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Fix default marker icon issues in Next.js bundle environment
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([lat, lon], 13);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Initialize marker
    const marker = L.marker([lat, lon], {
      draggable: true,
    }).addTo(map);
    markerRef.current = marker;

    // Listen to dragend
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      onCoordinatesChange(position.lat, position.lng);
    });

    // Listen to map click
    map.on('click', (e) => {
      const { lat: clickLat, lng: clickLon } = e.latlng;
      marker.setLatLng([clickLat, clickLon]);
      onCoordinatesChange(clickLat, clickLon);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Update marker position if coordinates change from parent dashboard
  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (
        Math.abs(currentPos.lat - lat) > 0.00001 ||
        Math.abs(currentPos.lng - lon) > 0.00001
      ) {
        markerRef.current.setLatLng([lat, lon]);
        mapRef.current.setView([lat, lon], mapRef.current.getZoom());
      }
    }
  }, [lat, lon]);

  return (
    <div
      ref={mapContainerRef}
      style={{
        height: '400px',
        width: '100%',
        borderRadius: '12px',
        border: '1px solid rgba(0, 0, 0, 0.12)',
        zIndex: 10,
      }}
    />
  );
}
