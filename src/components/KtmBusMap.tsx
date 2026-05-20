/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Bus, Route, LatLng } from "../types";
import { Navigation, Compass, MapPin, ZoomIn, Info } from "lucide-react";

interface KtmBusMapProps {
  buses: Bus[];
  routes: Route[];
  selectedBusId: string | null;
  onSelectBus: (busId: string | null) => void;
  reportingActive: boolean;
  reportedLatLng: LatLng | null;
  onReportLatLngSelected: (latlng: LatLng) => void;
}

export function KtmBusMap({
  buses,
  routes,
  selectedBusId,
  onSelectBus,
  reportingActive,
  reportedLatLng,
  onReportLatLngSelected
}: KtmBusMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const stopMarkersRef = useRef<L.CircleMarker[]>([]);
  const polylinesRef = useRef<L.Polyline[]>([]);
  const reportMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Kathmandu Center
    const position: L.LatLngExpression = [27.7007, 85.3240];
    
    const map = L.map(mapContainerRef.current, {
      center: position,
      zoom: 13,
      zoomControl: false,
      attributionControl: false
    });

    // Voyager high-contrast visual tiles for modern light frosted layout
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    // Listen to map clicks when reporting mode is active to capture custom locations
    const handleMapClick = (e: L.LeafletMouseEvent) => {
      onReportLatLngSelected({ lat: e.latlng.lat, lng: e.latlng.lng });
    };

    map.on("click", handleMapClick);

    return () => {
      map.off("click", handleMapClick);
      map.remove();
      mapRef.current = null;
    };
  }, [onReportLatLngSelected]);

  // Handle map click events during active routing
  useEffect(() => {
    if (!mapRef.current) return;
    
    // Clear old report marker
    if (reportMarkerRef.current) {
      reportMarkerRef.current.remove();
      reportMarkerRef.current = null;
    }

      // Place a pin if user picked a reported Coordinate
      if (reportingActive && reportedLatLng) {
        const pinIcon = L.divIcon({
          className: "custom-pin",
          html: `
            <div class="relative flex items-center justify-center">
              <span class="absolute inline-flex h-8 w-8 animate-ping rounded-full bg-blue-400 opacity-60"></span>
              <div class="h-5 w-5 rounded-full bg-blue-600 border-2 border-white shadow-md flex items-center justify-center">
                <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
              </div>
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
  
        reportMarkerRef.current = L.marker([reportedLatLng.lat, reportedLatLng.lng], { icon: pinIcon })
          .addTo(mapRef.current)
          .bindPopup(`<p class="text-xs font-bold font-sans py-0.5 text-slate-800">New Spot Point: [${reportedLatLng.lat.toFixed(4)}, ${reportedLatLng.lng.toFixed(4)}]</p>`)
          .openPopup();
      }
  }, [reportedLatLng, reportingActive]);

  // Draw Route Polylines & Stops
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clean old layers
    polylinesRef.current.forEach(item => item.remove());
    polylinesRef.current = [];
    
    stopMarkersRef.current.forEach(item => item.remove());
    stopMarkersRef.current = [];

    // Draw active lines
    routes.forEach(route => {
      // 1. Line Path
      const coords: L.LatLngExpression[] = route.path.map(p => [p.lat, p.lng]);
      const poly = L.polyline(coords, {
        color: route.color,
        weight: 3.5,
        opacity: 0.7,
        lineJoin: "round"
      }).addTo(map);

      polylinesRef.current.push(poly);

      // 2. Bus Stops along line
        route.stops.forEach(stop => {
          const circle = L.circleMarker([stop.lat, stop.lng], {
            radius: 4.5,
            fillColor: "#ffffff",
            color: route.color,
            weight: 2,
            opacity: 0.9,
            fillOpacity: 1
          })
          .addTo(map)
          .bindPopup(`
            <div class="flex flex-col gap-0.5 p-1 text-slate-700 font-sans">
              <span class="text-[9px] uppercase text-slate-400 font-bold tracking-wider">Bus Stop / Landmark</span>
              <span class="text-xs font-bold text-slate-800">${stop.name}</span>
              <span class="text-[9px] text-slate-400 font-semibold">KTM Transits System</span>
            </div>
          `);
  
          stopMarkersRef.current.push(circle);
        });
    });
  }, [routes]);

  // Update Dynamic moving buses
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Keep track of active bus ids to remove deleted ones
    const activeBusIds = new Set<string>();

    buses.forEach(bus => {
      activeBusIds.add(bus.id);
      
      const route = routes.find(r => r.id === bus.routeId);
      const iconColor = route ? route.color : "#a1a1aa";
      
      const busHtmlIcon = L.divIcon({
        className: "bus-custom-marker",
        html: `
          <div class="relative cursor-pointer transition-all duration-300">
            <!-- Pulsing state indicator -->
            <span class="absolute inline-flex h-10 w-10 -left-2 -top-2 animate-pulse rounded-full" style="background-color: ${iconColor}; opacity: 0.15"></span>
            
            <div class="w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 transition-transform duration-300" 
                 style="background-color: ${bus.status === 'Delayed' ? '#ef4444' : bus.status === 'Heavy Traffic' ? '#f97316' : '#10b981'}; border-color: ${iconColor}">
              
              <!-- Directing Compass arrow -->
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" 
                   class="w-4 h-4 text-white transform" 
                   style="transform: rotate(${bus.heading}deg);">
                <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
              </svg>
            </div>
            
            <!-- Quick Licencing Badge -->
            <div class="absolute -bottom-5 left-1/2 -ml-6 bg-white/95 text-[8px] font-mono px-1.5 py-0.5 rounded border border-slate-200 shadow-sm font-bold text-slate-700 capitalize whitespace-nowrap z-50">
              ${bus.busNumber.split(' ').slice(2).join(' ') || bus.busNumber}
            </div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      if (markersRef.current[bus.id]) {
        // Update existing marker position smoothly
        markersRef.current[bus.id].setLatLng([bus.lat, bus.lng]);
        markersRef.current[bus.id].setIcon(busHtmlIcon);
      } else {
        // Create new position marker
        const marker = L.marker([bus.lat, bus.lng], { icon: busHtmlIcon })
          .addTo(map)
          .on("click", () => {
            onSelectBus(bus.id);
          });
        markersRef.current[bus.id] = marker;
      }
    });

    // Prune vanished bus markers
    Object.keys(markersRef.current).forEach(id => {
      if (!activeBusIds.has(id)) {
        markersRef.current[id].remove();
        delete markersRef.current[id];
      }
    });

    // Snap to selected bus coordinate
    if (selectedBusId && markersRef.current[selectedBusId]) {
      const targetBus = buses.find(b => b.id === selectedBusId);
      if (targetBus) {
        map.setView([targetBus.lat, targetBus.lng], 14, { animate: true });
      }
    }
  }, [buses, routes, selectedBusId, onSelectBus]);

  // Center Map to Kathmandu Central Valley
  const centerValley = () => {
    if (mapRef.current) {
      mapRef.current.setView([27.7007, 85.3240], 13, { animate: true });
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-100 flex flex-col overflow-hidden">
      
      {/* Map surface */}
      <div ref={mapContainerRef} className="w-full flex-1 z-10" />

      {/* Quick Status Pill Overlay */}
      <div className="absolute top-3 left-3 right-3 z-20 pointer-events-none flex items-center justify-between gap-2">
        <div className="bg-white/85 backdrop-blur-md border border-white/50 rounded-full px-3 py-1.5 shadow-lg flex items-center gap-2 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold text-slate-700">
            {buses.length} Kathmandu Buses Live Tracking
          </span>
        </div>

        <button 
          onClick={centerValley}
          className="bg-white/85 backdrop-blur-md border border-white/50 hover:bg-slate-50 shrink-0 text-slate-700 p-2 rounded-full shadow-lg transition-colors pointer-events-auto cursor-pointer"
          title="Center Kathmandu Map"
        >
          <Compass size={14} className="animate-spin-slow text-blue-600" />
        </button>
      </div>

      {/* Helper Map Reporting Instructions Overlay */}
      {reportingActive && (
        <div className="absolute bottom-4 left-3 right-3 z-30 bg-blue-600/90 backdrop-blur border border-blue-400/30 rounded-2xl p-3.5 shadow-2xl pointer-events-none text-white flex items-start gap-2.5 animate-bounce-subtle">
          <MapPin size={16} className="text-white shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-black text-white">Recording Tracker Active</h4>
            <p className="text-[10px] text-blue-50/90 leading-relaxed font-semibold">
              Tap anywhere directly on the map structure above to drop a coordinate pin of the spotted bus.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
