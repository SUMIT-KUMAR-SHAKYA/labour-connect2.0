'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '@/lib/supabase';

interface MapWorker {
  id: string | number;
  name: string;
  trade?: string;
  daily_rate?: number | string | null;
  rate?: number | string | null;
  amount?: number | string | null;
  latitude: string | number;
  longitude: string | number;
  lat: number;
  lng: number;
}

export default function MapInner() {
  const [mounted, setMounted] = useState(false);
  const [workers, setWorkers] = useState<MapWorker[]>([]);

  useEffect(() => {
    setMounted(true);

    const fetchWorkers = async () => {
      const { data, error } = await supabase
        .from('workers')
        .select('*')
        .eq('status', 'available');

      if (error) {
        console.error('Failed to fetch available workers for map:', error);
        return;
      }

      const workersWithCoordinates = (data ?? []).map((worker) => ({
        ...worker,
        lat: parseFloat(worker.latitude),
        lng: parseFloat(worker.longitude),
      })).filter((worker) =>
        Number.isFinite(worker.lat) &&
        Number.isFinite(worker.lng) &&
        worker.lat >= -90 && worker.lat <= 90 &&
        worker.lng >= -180 && worker.lng <= 180
      );

      setWorkers(workersWithCoordinates);
    };

    fetchWorkers();

    // Dynamic Leaflet Icon fix inside client execution
    import('leaflet').then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
    });
  }, []);

  if (!mounted) return <div className="h-96 w-full bg-slate-100 rounded-xl" />;

  return (
    <div className="h-96 w-full rounded-xl overflow-hidden relative z-0">
      <MapContainer center={[28.6139, 77.2090]} zoom={11} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        {workers.map((worker, i) => (
          <Marker key={worker.id || i} position={[worker.lat, worker.lng]}>
            <Popup>
              <strong>{worker.name}</strong><br />
              {worker.trade} - ₹{worker.daily_rate || worker.rate || worker.amount || 500}/day
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
