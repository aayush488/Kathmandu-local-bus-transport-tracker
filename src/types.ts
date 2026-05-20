/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Route {
  id: string;
  name: string;
  color: string;
  stops: BusStop[];
  path: LatLng[]; // Detailed segments for map polyline rendering
}

export type BusStatus = 'On Time' | 'Delayed' | 'Heavy Traffic' | 'Idle';

export interface Bus {
  id: string;
  busNumber: string; // e.g. Ba 3 Kha 1234
  operator: string;   // e.g. Sajha Yatayat, Mahanagar, Samakhusi
  routeId: string;
  lat: number;
  lng: number;
  heading: number;     // 0-360 degrees for map visualization
  speed: number;       // speed in km/h
  status: BusStatus;
  nextStop: string;
  destination: string;
  lastReported: string; // ISO String
  reportedBy: string;   // "System Simulator" or "Aayush (Passenger)"
  passengerCount: number;
  capacity: number;
}

export interface LocationReport {
  busNumber: string;
  operator: string;
  routeId: string;
  lat: number;
  lng: number;
  status: BusStatus;
  currentStopId: string;
  passengerCount: number;
  reportedBy: string;
}

export interface TransitAlert {
  id: string;
  title: string;
  routeId: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
}

export interface AIForecastResponse {
  routeAnalysis: string;
  congestionPoints: Array<{
    location: string;
    delayMinutes: number;
    reason: string;
  }>;
  summary: string;
}
