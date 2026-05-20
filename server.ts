/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Kathmandu Major Milestones / Stops
const STOPS = {
  maharajgunj: { id: "stop_maharajgunj", name: "Maharajgunj Chakrapath", lat: 27.7380, lng: 85.3340 },
  chabahil: { id: "stop_chabahil", name: "Chabahil Chowk", lat: 27.7176, lng: 85.3496 },
  koteshwor: { id: "stop_koteshwor", name: "Koteshwor Chowk", lat: 27.6780, lng: 85.3503 },
  satdobato: { id: "stop_satdobato", name: "Satdobato Chowk", lat: 27.6534, lng: 85.3283 },
  kalanki: { id: "stop_kalanki", name: "Kalanki Chowk", lat: 27.6937, lng: 85.2818 },
  balaju: { id: "stop_balaju", name: "Balaju Bypass", lat: 27.7291, lng: 85.2974 },
  
  budhanilkantha: { id: "stop_budhanilkantha", name: "Budhanilkantha Temple", lat: 27.7781, lng: 85.3565 },
  lazimpat: { id: "stop_lazimpat", name: "Lazimpat Road", lat: 27.7212, lng: 85.3182 },
  ratnapark: { id: "stop_ratnapark", name: "Ratnapark (Old Bus Park)", lat: 27.7058, lng: 85.3148 },
  tripureshwor: { id: "stop_tripureshwor", name: "Tripureshwor Stadium", lat: 27.6938, lng: 85.3138 },
  pulchowk: { id: "stop_pulchowk", name: "Pulchowk Eng. College", lat: 27.6773, lng: 85.3168 },
  lagankhel: { id: "stop_lagankhel", name: "Lagankhel Bus Park", lat: 27.6675, lng: 85.3228 },

  thapathali: { id: "stop_thapathali", name: "Thapathali Height", lat: 27.6918, lng: 85.3218 },
  jadibuti: { id: "stop_jadibuti", name: "Jadi Buti Junction", lat: 27.6749, lng: 85.3610 },
  thimi: { id: "stop_thimi", name: "Sano Thimi Chowk", lat: 27.6766, lng: 85.3853 },
  sallaghari: { id: "stop_sallaghari", name: "Sallaghari Chowk", lat: 27.6718, lng: 85.4132 },
  bhaktapur: { id: "stop_bhaktapur", name: "Bhaktapur (Chyamasingh)", lat: 27.6738, lng: 85.4385 },

  gongabu: { id: "stop_gongabu", name: "Gongabu Naya Bus Park", lat: 27.7289, lng: 85.3106 },
  samakhusi: { id: "stop_samakhusi", name: "Samakhusi Chowk", lat: 27.7258, lng: 85.3175 },
  sorhakhutte: { id: "stop_sorhakhutte", name: "Sorhakhutte Junction", lat: 27.7161, lng: 85.3045 },
  lainchaur: { id: "stop_lainchaur", name: "Lainchaur Scout Office", lat: 27.7135, lng: 85.3141 },
};

// Map interpolation helper to draw smooth road curves between bus stops
function interpolatePoints(p1: { lat: number; lng: number }, p2: { lat: number; lng: number }, stepsCount = 20) {
  const segment: { lat: number; lng: number }[] = [];
  for (let i = 0; i <= stepsCount; i++) {
    const ratio = i / stepsCount;
    segment.push({
      lat: p1.lat + (p2.lat - p1.lat) * ratio,
      lng: p1.lng + (p2.lng - p1.lng) * ratio,
    });
  }
  return segment;
}

// Generate full detailed visual polyline path for a route
function buildRoutePath(stops: Array<{ lat: number; lng: number }>) {
  const result: { lat: number; lng: number }[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const seg = interpolatePoints(stops[i], stops[i+1], i === 0 || i === stops.length - 2 ? 25 : 15);
    result.push(...(i === 0 ? seg : seg.slice(1)));
  }
  return result;
}

// Routes Definition across Kathmandu Valley
const ROUTES = [
  {
    id: "route-ringroad",
    name: "Ring Road Chakrapath (Circular)",
    color: "#bf5af2", // Purple
    stops: [STOPS.maharajgunj, STOPS.chabahil, STOPS.koteshwor, STOPS.satdobato, STOPS.kalanki, STOPS.balaju, STOPS.maharajgunj],
    path: buildRoutePath([STOPS.maharajgunj, STOPS.chabahil, STOPS.koteshwor, STOPS.satdobato, STOPS.kalanki, STOPS.balaju, STOPS.maharajgunj]),
  },
  {
    id: "route-sajha",
    name: "Sajha Yatayat #01 (Lagankhel - Budhanilkantha)",
    color: "#30d158", // Green
    stops: [STOPS.budhanilkantha, STOPS.maharajgunj, STOPS.lazimpat, STOPS.ratnapark, STOPS.tripureshwor, STOPS.pulchowk, STOPS.lagankhel],
    path: buildRoutePath([STOPS.budhanilkantha, STOPS.maharajgunj, STOPS.lazimpat, STOPS.ratnapark, STOPS.tripureshwor, STOPS.pulchowk, STOPS.lagankhel]),
  },
  {
    id: "route-bhaktapur",
    name: "Bhaktapur Corridor Express",
    color: "#ff9f0a", // Orange
    stops: [STOPS.ratnapark, STOPS.thapathali, STOPS.koteshwor, STOPS.jadibuti, STOPS.thimi, STOPS.sallaghari, STOPS.bhaktapur],
    path: buildRoutePath([STOPS.ratnapark, STOPS.thapathali, STOPS.koteshwor, STOPS.jadibuti, STOPS.thimi, STOPS.sallaghari, STOPS.bhaktapur]),
  },
  {
    id: "route-gongabu",
    name: "Samakhusi - Gongabu - Ratnapark",
    color: "#0a84ff", // Blue
    stops: [STOPS.gongabu, STOPS.samakhusi, STOPS.balaju, STOPS.sorhakhutte, STOPS.lainchaur, STOPS.ratnapark],
    path: buildRoutePath([STOPS.gongabu, STOPS.samakhusi, STOPS.balaju, STOPS.sorhakhutte, STOPS.lainchaur, STOPS.ratnapark]),
  }
];

// Seed initial active buses simulation
let BUSES = [
  {
    id: "ktm-bus-1",
    busNumber: "Ba 3 Kha 4125",
    operator: "Sajha Yatayat",
    routeId: "route-sajha",
    pathIndex: 12,
    direction: 1, // 1 for forward, -1 for backward along array
    speed: 32,
    status: ("On Time" as const),
    passengerCount: 18,
    capacity: 45,
    reportedBy: "Sajha Dispatcher",
    lastReported: new Date().toISOString()
  },
  {
    id: "ktm-bus-2",
    busNumber: "Ba 4 Kha 1184",
    operator: "Bhaktapur Bus Service",
    routeId: "route-bhaktapur",
    pathIndex: 5,
    direction: 1,
    speed: 40,
    status: ("Delayed" as const),
    passengerCount: 36,
    capacity: 40,
    reportedBy: "Chyamasingh Counter",
    lastReported: new Date().toISOString()
  },
  {
    id: "ktm-bus-3",
    busNumber: "Ba 1 Kha 9091",
    operator: "Mahanagar Yatayat",
    routeId: "route-ringroad",
    pathIndex: 35,
    direction: 1,
    speed: 25,
    status: ("Heavy Traffic" as const),
    passengerCount: 22,
    capacity: 35,
    reportedBy: "Kalanki Traffic Police",
    lastReported: new Date().toISOString()
  },
  {
    id: "ktm-bus-4",
    busNumber: "Ba 5 Kha 3345",
    operator: "Sajha Yatayat",
    routeId: "route-ringroad",
    pathIndex: 75,
    direction: 1,
    speed: 0,
    status: ("Idle" as const),
    passengerCount: 5,
    capacity: 45,
    reportedBy: "System Simulator",
    lastReported: new Date().toISOString()
  },
  {
    id: "ktm-bus-5",
    busNumber: "Ba 2 Kha 5050",
    operator: "Samakhusi Yatayat",
    routeId: "route-gongabu",
    pathIndex: 18,
    direction: -1, // Heading back
    speed: 28,
    status: ("On Time" as const),
    passengerCount: 14,
    capacity: 32,
    reportedBy: "Lainchaur Reporter",
    lastReported: new Date().toISOString()
  }
];

// Transit alerts board
let ALERTS = [
  {
    id: "alert-1",
    title: "Chabahil Main Junction Traffic Jam",
    routeId: "route-ringroad",
    severity: "high" as const,
    message: "Heavy gridlock reported at Chabahil Chowk due to ongoing sewer maintenance. Delays up to 25 minutes.",
    timestamp: new Date().toISOString()
  },
  {
    id: "alert-2",
    title: "Koteshwor Underpass Clear Flow",
    routeId: "route-bhaktapur",
    severity: "low" as const,
    message: "Traffic is flowing smoothly at Koteshwor-Jadibuti tunnel. Passenger pick-up delays are down.",
    timestamp: new Date(Date.now() - 3600000).toISOString()
  }
];

// Server-side Simulation Ticks every 4 seconds to simulate real-world motion!
setInterval(() => {
  BUSES = BUSES.map(bus => {
    // If Idle, 10% chance to move again, else keep speed index 0
    if (bus.status === "Idle") {
      if (Math.random() > 0.85) {
        return {
          ...bus,
          status: "On Time",
          speed: 25,
          lastReported: new Date().toISOString()
        };
      }
      return bus;
    }

    const route = ROUTES.find(r => r.id === bus.routeId);
    if (!route) return bus;

    const pathLen = route.path.length;
    let nextIndex = bus.pathIndex + bus.direction;

    // Boundary bounce or wrap-around (Ring road is circular so wrap, others reverse direction)
    if (bus.routeId === "route-ringroad") {
      if (nextIndex >= pathLen) nextIndex = 0;
      if (nextIndex < 0) nextIndex = pathLen - 1;
    } else {
      if (nextIndex >= pathLen) {
        nextIndex = pathLen - 2;
        bus.direction = -1;
      } else if (nextIndex < 0) {
        nextIndex = 1;
        bus.direction = 1;
      }
    }

    // Adjust parameters slightly to simulate reality
    const fluctuateSpeed = Math.max(10, Math.min(55, Math.floor(bus.speed + (Math.random() * 10 - 5))));
    const changePassenger = Math.max(0, Math.min(bus.capacity, bus.passengerCount + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 2 : -2) : 0)));

    return {
      ...bus,
      pathIndex: nextIndex,
      speed: fluctuateSpeed,
      passengerCount: changePassenger,
      lastReported: new Date().toISOString()
    };
  });
}, 4000);

// API Endpoints:

// 1. Get all Kathmandu local routes
app.get("/api/routes", (req, res) => {
  res.json({ status: "success", routes: ROUTES });
});

// 2. Get active position arrays of KTM buses
app.get("/api/buses", (req, res) => {
  // Map current path indices to actual coordinates for clients
  const enrichedBuses = BUSES.map(bus => {
    const route = ROUTES.find(r => r.id === bus.routeId);
    let lat = 27.7058;
    let lng = 85.3148;
    let heading = 0;
    let nextStop = "Unknown Stop";
    let destination = "Terminal Stop";

    if (route) {
      const pathPoint = route.path[bus.pathIndex] || route.path[0];
      lat = pathPoint.lat;
      lng = pathPoint.lng;

      // Calculate simple direction heading angle facing next point
      const nextPoint = route.path[bus.pathIndex + bus.direction] || pathPoint;
      const dy = nextPoint.lat - lat;
      const dx = nextPoint.lng - lng;
      heading = Math.floor((Math.atan2(dx, dy) * 180) / Math.PI);
      if (heading < 0) heading += 360;

      // Find nearest upcoming stop based on steps
      const stopList = route.stops;
      if (bus.direction === 1) {
        destination = stopList[stopList.length - 1].name;
        // Search next stop index
        // Estimate next stop based on relative pathIndex
        const fraction = bus.pathIndex / route.path.length;
        const stopIdx = Math.min(stopList.length - 1, Math.floor(fraction * stopList.length) + 1);
        nextStop = stopList[stopIdx]?.name || destination;
      } else {
        destination = stopList[0].name;
        const fraction = bus.pathIndex / route.path.length;
        const stopIdx = Math.max(0, Math.floor(fraction * stopList.length) - 1);
        nextStop = stopList[stopIdx]?.name || destination;
      }
    }

    return {
      ...bus,
      lat,
      lng,
      heading,
      nextStop,
      destination
    };
  });

  res.json({ status: "success", buses: enrichedBuses, alerts: ALERTS });
});

// 3. POST /api/buses/record : Report/Record new locations dynamically
app.post("/api/buses/record", (req, res) => {
  const { busNumber, operator, routeId, lat, lng, status, currentStopId, passengerCount, reportedBy } = req.body;

  if (!busNumber || !routeId) {
    return res.status(400).json({ error: "Bus Number and Route ID must be provided." });
  }

  // Find if bus already exists, update it, otherwise create a new one tracked under that route
  const existingIndex = BUSES.findIndex(b => b.busNumber.trim().toLowerCase() === busNumber.trim().toLowerCase());
  const selectedRoute = ROUTES.find(r => r.id === routeId);

  // Find nearest index on route's path to snap reporter's input to the road!
  let routeIndex = 0;
  if (selectedRoute) {
    let minDist = Infinity;
    for (let i = 0; i < selectedRoute.path.length; i++) {
      const p = selectedRoute.path[i];
      const dist = Math.pow(p.lat - lat, 2) + Math.pow(p.lng - lng, 2);
      if (dist < minDist) {
        minDist = dist;
        routeIndex = i;
      }
    }
  }

  const reporterName = reportedBy || "Anonymous Passenger";

  if (existingIndex >= 0) {
    BUSES[existingIndex] = {
      ...BUSES[existingIndex],
      operator: operator || BUSES[existingIndex].operator,
      routeId: routeId,
      pathIndex: routeIndex,
      status: status || BUSES[existingIndex].status,
      passengerCount: Number(passengerCount) || BUSES[existingIndex].passengerCount,
      reportedBy: `${reporterName} (Verified Report)`,
      lastReported: new Date().toISOString()
    };
    res.json({ status: "success", message: `Updated location for bus ${busNumber}.`, bus: BUSES[existingIndex] });
  } else {
    const newBus = {
      id: `ktm-bus-${Date.now()}`,
      busNumber,
      operator: operator || "Local Operator",
      routeId,
      pathIndex: routeIndex,
      direction: 1,
      speed: 25,
      status: status || "On Time",
      passengerCount: Number(passengerCount) || 15,
      capacity: 35,
      reportedBy: `${reporterName} (New Marker)`,
      lastReported: new Date().toISOString()
    };
    BUSES.push(newBus);

    // Append alert for users' notifications
    ALERTS.unshift({
      id: `alert-${Date.now()}`,
      title: `Passenger Tracked: ${busNumber}`,
      routeId: routeId,
      severity: "low" as const,
      message: `A new live localization was recorded for operator ${operator || "Local Bus"} spotted near simulated checkpoint by ${reporterName}.`,
      timestamp: new Date().toISOString()
    });

    if (ALERTS.length > 6) ALERTS.pop(); // prune stale alerts

    res.json({ status: "success", message: `Successfully registered and localized bus ${busNumber}.`, bus: newBus });
  }
});

// 4. POST /api/ai/forecast : Lazy loading Gemini API to calculate routes congestion summary
app.post("/api/ai/forecast", async (req, res) => {
  const { routeId, busyIndex } = req.body; // busyIndex levels (0: morning, 1: peak afternoon, 2: evening)

  const selectedRoute = ROUTES.find(r => r.id === routeId);
  if (!selectedRoute) {
    return res.status(404).json({ error: "Route not found" });
  }

  const times = ["Morning Peak (08:30 - 10:30)", "Afternoon Flow (13:00 - 15:00)", "Evening Rush Hour (17:00 - 19:30)"];
  const currentTimeLabel = times[busyIndex ?? 2];

  // If apiKey is missing, return fallback generated simulated summary to keep app running cleanly!
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    const routeStops = selectedRoute.stops.map(s => s.name).join(" -> ");
    return res.json({
      summary: `[SIMULATED TRANSIT REPORT] For route '${selectedRoute.name}' during ${currentTimeLabel}:\nHeavy congestion near intersections like Chabahil and Koteshwor creates bottle-necks of up to 15-20 minutes. Commuters are advised to choose Sajha Yatayat coaches with larger headway times. Add GEMINI_API_KEY in the AI Studio Settings secrets panel to unlock real-time Gemini traffic forecasting!`,
      congestionPoints: [
        { location: selectedRoute.stops[1]?.name || "Local Junction", delayMinutes: 12, reason: "Local taxi parking & active road bottlenecks." },
        { location: selectedRoute.stops[2]?.name || "Central Square", delayMinutes: 8, reason: "Evening rush office output hours." }
      ],
      routeAnalysis: `Simulated analytical summary of Kathmandu Local Bus corridor: ${routeStops}. Recommended shift starts around 10:00 AM for smoother runs.`
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const routeStops = selectedRoute.stops.map(s => s.name).join(" -> ");
    const prompt = `You are KTM-Transit-Sathi, an expert traffic and bus route scheduling intelligence system for the Kathmandu Valley.
Analyze the local bus route: "${selectedRoute.name}" consisting of stops: "${routeStops}".
Predict traffic congestion, choke-points, travel times, and average delays during public rush hour: "${currentTimeLabel}". 
Keep local references accurate (e.g., Kalanki crossing, Thapathali bridge, Chabahil road construction, Koteshwor bottle-necks, slow Sajha Yatayat coaches, tempo microbuses, traffic wardens - "Mahanagar Traffic").

Provide your analysis in standard JSON format containing:
{
  "summary": "Short 2-sentence summary in English with sweet Nepali transit warmth",
  "congestionPoints": [
    { "location": "landmark name inside stops", "delayMinutes": 15, "reason": "why congestion happens" }
  ],
  "routeAnalysis": "Detailed route evaluation and travel recommendations"
}
Output ONLY valid parsed JSON. Never include markdown code block syntax inside your raw response outside json, just the raw pure json!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const contentText = response.text?.trim() || "{}";
    const data = JSON.parse(contentText);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({
      error: error.message || "Failed generating AI transit forecast.",
      isMock: true,
      summary: "Kathmandu transit operations are running smoothly with normal delay times. Ensure setup configuration is complete.",
      congestionPoints: [],
      routeAnalysis: "Normal service active."
    });
  }
});

// Configure Vite or Static Asset serving
if (process.env.NODE_ENV !== "production") {
  const startVite = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Catch-all to serve index.html for SPAs
    app.get("*", (req, res, next) => {
      // Allow API routes to slide by
      if (req.path.startsWith("/api/")) return next();
      
      const indexHtml = path.join(process.cwd(), "index.html");
      res.sendFile(indexHtml);
    });
    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Development Server running on http://localhost:${PORT}`);
    });
  };
  startVite();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Production Server running on http://localhost:${PORT}`);
  });
}
