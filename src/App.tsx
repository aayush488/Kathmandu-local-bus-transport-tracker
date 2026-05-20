/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AndroidSimulator } from "./components/AndroidSimulator";
import { KtmBusMap } from "./components/KtmBusMap";
import { ReportLocationForm } from "./components/ReportLocationForm";
import { AIForecastPanel } from "./components/AIForecastPanel";
import { Route, Bus, LatLng, TransitAlert } from "./types";
import { 
  Map, 
  Route as RouteIcon, 
  Brain, 
  Bell, 
  Plus, 
  RefreshCw, 
  Navigation, 
  Users, 
  Flame, 
  Zap, 
  Smartphone, 
  Compass, 
  Info, 
  AlertTriangle,
  FileText,
  Clock,
  ArrowRight,
  ChevronRight
} from "lucide-react";

export default function App() {
  // Simulator Navigation State
  const [activeTab, setActiveTab] = useState<"map" | "lines" | "ai" | "alerts">("map");

  // Core full-stack state
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [alerts, setAlerts] = useState<TransitAlert[]>([]);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("");

  // Record reporting Mode State
  const [reportingActive, setReportingActive] = useState(false);
  const [reportedLatLng, setReportedLatLng] = useState<LatLng | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);

  // Fetch initial routes
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await fetch("/api/routes");
        const data = await response.json();
        if (data.status === "success") {
          setRoutes(data.routes);
          if (data.routes.length > 0) {
            setSelectedRouteId(data.routes[0].id);
          }
        }
      } catch (e) {
        console.error("Failed fetching Kathmandu roads coordinates.", e);
      }
    };

    fetchRoutes();
  }, []);

  // Fetch active buses state
  const fetchBusesData = async (showLoadingIndicator = false) => {
    if (showLoadingIndicator) setIsLoading(true);
    setIsPolling(true);
    try {
      const response = await fetch("/api/buses");
      const data = await response.json();
      if (data.status === "success") {
        setBuses(data.buses);
        setAlerts(data.alerts);
      }
    } catch (e) {
      console.error("Failed contacting Kathmandu transit telemetry.", e);
    } finally {
      setIsLoading(false);
      setIsPolling(false);
    }
  };

  // Poll server state every 4 seconds to animate micro-movements of buses live
  useEffect(() => {
    fetchBusesData(true);
    const interval = setInterval(() => {
      fetchBusesData(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectBus = (busId: string | null) => {
    setSelectedBusId(busId);
    if (busId) {
      const targetBus = buses.find(b => b.id === busId);
      if (targetBus) {
        setSelectedRouteId(targetBus.routeId);
      }
    }
  };

  const selectedBus = buses.find(b => b.id === selectedBusId);
  const selectedRouteBuses = buses.filter(b => b.routeId === selectedRouteId);

  // Calculate live stats
  const totalPassengersCount = buses.reduce((acc, b) => acc + b.passengerCount, 0);
  const delayedBusesCount = buses.filter(b => b.status === "Delayed" || b.status === "Heavy Traffic").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-neutral-200 to-sky-100 font-sans text-slate-800 flex flex-col md:p-6 p-4 relative overflow-hidden">
      
      {/* Premium background decorative glass blurs */}
      <div className="absolute top-[-20%] left-[-15%] w-[60%] h-[60%] bg-blue-300/20 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-emerald-200/20 rounded-full filter blur-[110px] pointer-events-none" />

      {/* Brand Header */}
      <header className="max-w-7xl w-full mx-auto flex flex-col md:flex-row items-center justify-between bg-white/50 backdrop-blur-xl border border-white/40 p-5 rounded-3xl shadow-xl shadow-slate-200/50 pb-5 mb-6 gap-4 z-10 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <Navigation size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-black font-display tracking-tight text-slate-800 flex flex-wrap items-center gap-2">
              Kathmandu Local Bus Tracker
              <span className="bg-blue-100 border border-blue-200 text-blue-700 text-[10px] px-2 py-0.5 rounded-lg font-mono uppercase font-black tracking-wider shadow-sm">
                Full-Stack Live Simulator
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 font-semibold">
              Interactive GPS reporting and mapping network for local transit lines across the Kathmandu Valley
            </p>
          </div>
        </div>

        <button 
          onClick={() => fetchBusesData(true)}
          disabled={isPolling}
          className="text-xs bg-white/95 border border-white/80 hover:bg-white text-slate-700 hover:scale-103 active:scale-97 px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold shadow-md shadow-slate-200/60 transition-all cursor-pointer duration-150"
        >
          <RefreshCw size={12} className={`text-blue-600 ${isPolling ? "animate-spin" : ""}`} />
          <span>Sync State</span>
        </button>
      </header>

      {/* Main Double Grid Layout */}
      <main className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start z-10 relative">
        
        {/* Left Side: System Information and Operational Controls */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Real-time System Analytics Grid - Frosted Glass Glassmorphism */}
          <section className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-[32px] shadow-2xl p-6 flex flex-col gap-4">
            <h2 className="text-xs uppercase font-extrabold text-slate-400 mt-1 uppercase tracking-widest flex items-center gap-1.5">
              <Zap size={14} className="text-orange-500" />
              <span>Operational Valley Dashboard</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white/95 rounded-2xl shadow-sm border border-white/50 p-4 flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Coaches</span>
                <span className="text-2xl font-black font-mono text-blue-600">{buses.length}</span>
                <span className="text-[9px] text-slate-500 font-semibold">Live transiting KTM</span>
              </div>

              <div className="bg-white/95 rounded-2xl shadow-sm border border-white/50 p-4 flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tracked Lines</span>
                <span className="text-2xl font-black font-mono text-emerald-600">{routes.length}</span>
                <span className="text-[9px] text-slate-500 font-semibold">Pre-mapped pathways</span>
              </div>

              <div className="bg-white/95 rounded-2xl shadow-sm border border-white/50 p-4 flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Commuters</span>
                <span className="text-2xl font-black font-mono text-purple-600">{totalPassengersCount}</span>
                <span className="text-[9px] text-slate-500 font-semibold font-semibold">Counted onboard</span>
              </div>

              <div className="bg-white/45 rounded-2xl border border-white/35 p-4 flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Choke Delays</span>
                <span className="text-2xl font-black font-mono text-rose-500">{delayedBusesCount}</span>
                <span className="text-[9px] text-slate-500 font-semibold">Heavy traffic holds</span>
              </div>
            </div>

            {/* Simulated Live Alert Banner */}
            <div className="bg-blue-50/70 border border-blue-100 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs text-slate-700">
              <Info size={15} className="text-blue-500 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-extrabold text-blue-800">Continuous GPS Tick Engine:</span> Kathmandu bus locations compile and shift every <strong className="font-mono text-blue-600">4s</strong> along their physical routes on the server database. Multiple tabs index current coordinates concurrently!
              </div>
            </div>
          </section>

          {/* Lines select and shortcut controllers */}
          <section className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-[32px] shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
              <h2 className="text-xs uppercase font-extrabold text-slate-400 mt-1 tracking-widest flex items-center gap-1.5">
                <RouteIcon size={14} className="text-blue-500" />
                <span>Valley Routes Selector</span>
              </h2>
              <span className="text-[10px] font-mono text-slate-500 bg-white/60 border border-slate-200 px-2 py-0.5 rounded-lg shadow-sm">
                Click to inspect active buses
              </span>
            </div>

            {/* List of custom routes with quick click triggers */}
            <div className="flex flex-col gap-2.5">
              {routes.map(r => {
                const routeBuses = buses.filter(b => b.routeId === r.id);
                const isSelected = selectedRouteId === r.id;

                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setSelectedRouteId(r.id);
                      setSelectedBusId(null); // Clear selected bus
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between cursor-pointer ${
                      isSelected 
                        ? "bg-white/95 border-blue-400 shadow-md shadow-slate-200/40" 
                        : "bg-white/40 border-white/30 hover:bg-white/65"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                      <div>
                        <h3 className="text-xs font-bold text-slate-800">{r.name}</h3>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                          {r.stops.length} checkpoints • Runs from <span className="text-slate-700 font-semibold">{r.stops[0].name}</span> to <span className="text-slate-700 font-semibold">{r.stops[r.stops.length - 1].name}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-white/90 border border-slate-100 px-2 py-1 rounded-lg text-[10px] text-slate-600 shadow-sm font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <strong>{routeBuses.length}</strong> active
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active buses in selected route list */}
            {selectedRouteId && (
              <div className="mt-2 p-4 bg-slate-50/60 border border-white/60 rounded-2xl flex flex-col gap-2">
                <h4 className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 flex items-center gap-1">
                  <span>Coaches currently assigned to selected line ({selectedRouteBuses.length})</span>
                </h4>

                {selectedRouteBuses.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                    {selectedRouteBuses.map(b => (
                      <button
                        key={b.id}
                        onClick={() => handleSelectBus(b.id)}
                        className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                          selectedBusId === b.id 
                            ? "bg-blue-50 border-blue-400 text-blue-900 shadow-sm font-semibold" 
                            : "bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white text-slate-700"
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-slate-800">{b.busNumber}</span>
                          <span className="text-[9px] text-slate-500 font-mono italic">{b.operator}</span>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                          <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                            b.status === "Delayed" ? "bg-red-50 text-red-600 border border-red-100" : b.status === "Heavy Traffic" ? "bg-orange-50 text-orange-600 border border-orange-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                          }`}>{b.status}</span>
                          <span className="text-[9.5px] font-mono text-slate-500 font-semibold">{b.passengerCount}/{b.capacity} cap</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 italic font-medium">No moving local buses on this line currently. Add/record one inside the simulator!</p>
                )}
              </div>
            )}
          </section>

          {/* Quick instructions Panel card */}
          <section className="bg-white/50 backdrop-blur-md border border-white/30 rounded-[24px] p-5 text-xs text-slate-600 flex flex-col gap-2">
            <h4 className="font-extrabold text-slate-700 flex items-center gap-1.5">
              <Smartphone size={14} className="text-blue-500" />
              <span>How To Operate the Android Mobile Simulation</span>
            </h4>
            <ul className="list-disc list-inside space-y-1 text-slate-500 pl-1 leading-relaxed font-semibold">
              <li>Use the **Live Map** inside the phone model to track active markers. Hover and click markers to view speeds, loading capacities, and active operators.</li>
              <li>Click the **"+" / Record location bubble** inside the phone to register spotted local buses or update existing vehicle coordinates.</li>
              <li>Toggle the **AI Advisor** tab to activate the Gemini prediction parser server-side!</li>
              <li>Enable your Gemini key via **Settings &gt; Secrets** to unlock AI predictions based on live Kathmandu bottlenecks.</li>
            </ul>
          </section>

        </div>

        {/* Right Side: The immersive simulated Android Phone Device Chassis */}
        <div className="lg:col-span-5 flex justify-center sticky top-6 z-30">
          
          <AndroidSimulator>
            
            {/* Inner App Shell Frame */}
            <div className="w-full h-full flex flex-col bg-slate-50 text-slate-800">
              
              {/* App Internal Tool Header */}
              <div className="h-12 bg-white/75 backdrop-blur-md border-b border-white/50 px-4 flex items-center justify-between shrink-0 select-none">
                <div className="flex items-center gap-1.5">
                  <span className="text-blue-600 inline-block rotate-12">
                     <Navigation size={13} className="stroke-[2.5]" />
                  </span>
                  <span className="text-[11.5px] font-black font-display text-slate-800 tracking-tight">KTM Bus Sathi</span>
                </div>

                {/* Submitting Quick State indicator */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-mono text-slate-500 font-bold">Live GPS</span>
                  </div>
                </div>
              </div>

              {/* Central Viewport content based on selected tab */}
              <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-100/90 [background-image:radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:16px_16px]">
                {isLoading ? (
                  <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center gap-3">
                    <div className="w-7 h-7 rounded-full border-4 border-blue-600/30 border-t-blue-600 animate-spin" />
                    <p className="text-xs text-slate-500 font-bold">Retrieving KTM Local coordinates...</p>
                  </div>
                ) : null}

                {/* Tab Content Display */}
                {activeTab === "map" && (
                  <div className="flex-1 flex flex-col overflow-hidden relative">
                    
                    {/* View MAP */}
                    <div className="flex-1 w-full relative">
                      <KtmBusMap 
                        buses={buses}
                        routes={routes}
                        selectedBusId={selectedBusId}
                        onSelectBus={handleSelectBus}
                        reportingActive={reportingActive}
                        reportedLatLng={reportedLatLng}
                        onReportLatLngSelected={setReportedLatLng}
                      />

                      {/* Overlap Add Spot coordinates Floating Action Button */}
                      {!reportingActive && (
                        <button
                          onClick={() => {
                            setReportingActive(true);
                            setReportedLatLng(null);
                          }}
                          className="absolute bottom-4 right-4 z-40 bg-blue-600 hover:bg-blue-500 text-white p-3.5 rounded-full shadow-lg border border-blue-400 hover:scale-105 transition-all text-xs flex items-center justify-center cursor-pointer"
                          title="Record Spotted bus"
                        >
                          <Plus size={18} className="stroke-[3]" />
                        </button>
                      )}
                    </div>

                    {/* Sliding Drawer/Overlay: Selected bus details specs */}
                    {selectedBus && !reportingActive && (
                      <div className="absolute bottom-0 left-0 right-0 max-h-[185px] bg-white/90 backdrop-blur-2xl border-t border-white/50 p-4 flex flex-col gap-2 z-30 shadow-2xl animate-slide-up select-none">
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[9px] uppercase font-extrabold text-blue-600 tracking-wider font-mono">Spotted Local Coach Info</span>
                            <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5 mt-0.5">
                              <span>{selectedBus.busNumber}</span>
                            </h4>
                          </div>

                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-700 shadow-sm">
                            {selectedBus.operator}
                          </div>
                        </div>

                        {/* Velocity, Passenger Load bar */}
                        <div className="grid grid-cols-2 gap-3 mt-1 text-xs">
                          <div className="flex flex-col gap-0.5 bg-white/95 rounded-xl p-2 border border-white/50 shadow-sm">
                            <span className="text-[9px] text-slate-400 font-bold uppercase">Live Velocity</span>
                            <span className="font-extrabold text-slate-800 font-mono">
                              {selectedBus.speed} <span className="text-[9px] text-slate-400 font-bold">km/h</span>
                            </span>
                          </div>

                          <div className="flex flex-col gap-0.5 bg-white/95 rounded-xl p-2 border border-white/50 shadow-sm">
                            <span className="text-[9px] text-slate-400 font-bold uppercase">Reporter</span>
                            <span className="text-[10px] text-slate-650 font-bold whitespace-nowrap overflow-hidden text-ellipsis">
                              {selectedBus.reportedBy}
                            </span>
                          </div>
                        </div>

                        {/* Capacity meter bar */}
                        <div className="flex flex-col gap-1 text-[10px] mt-0.5">
                          <div className="flex items-center justify-between text-slate-500 font-bold">
                            <span>Passenger load count</span>
                            <span className="font-mono text-slate-800 font-bold">{selectedBus.passengerCount}/{selectedBus.capacity} passengers</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                selectedBus.passengerCount / selectedBus.capacity > 0.8 ? "bg-red-500" : selectedBus.passengerCount / selectedBus.capacity > 0.5 ? "bg-orange-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${(selectedBus.passengerCount / selectedBus.capacity) * 100}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[9px] text-slate-400 mt-1 pt-1.5 border-t border-slate-100 font-semibold">
                          <span>Updated: {new Date(selectedBus.lastReported).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          <button 
                            onClick={() => {
                              setActiveTab("ai");
                            }}
                            className="text-purple-600 hover:text-purple-700 font-black flex items-center gap-0.5"
                          >
                            <span>Trigger Sathi AI Scheduler</span>
                            <ChevronRight size={10} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Overlay: Reporter Coordinator Input Form */}
                    {reportingActive && (
                      <div className="absolute inset-0 bg-white/95 z-40 flex flex-col overflow-hidden">
                        <ReportLocationForm 
                          routes={routes}
                          reportedLatLng={reportedLatLng}
                          onSuccess={() => {
                            setReportingActive(false);
                            setReportedLatLng(null);
                            fetchBusesData(true); // reload state
                          }}
                          onCancel={() => {
                            setReportingActive(false);
                            setReportedLatLng(null);
                          }}
                        />
                      </div>
                    )}

                  </div>
                )}

                {activeTab === "lines" && (
                  <div className="flex-1 flex flex-col overflow-y-auto px-4 py-3.5 custom-scrollbar text-xs">
                    <div className="flex flex-col gap-1.5 pb-2.5 border-b border-slate-200 mb-3.5">
                      <h3 className="text-sm font-black text-slate-850">Kathmandu Bus Routes Board</h3>
                      <p className="text-[10px] text-slate-500 font-semibold">Schedules, station stops, and live vehicle density along monitored valleys corridors.</p>
                    </div>

                    <div className="flex flex-col gap-3">
                      {routes.map(route => {
                        const count = buses.filter(b => b.routeId === route.id).length;
                        return (
                          <div key={route.id} className="bg-white border border-slate-205/85 rounded-2xl p-4 flex flex-col gap-2 shadow-sm relative overflow-hidden">
                            <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: route.color }} />
                            
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-extrabold text-slate-800">{route.name}</h4>
                                <span className="text-[9.5px] text-slate-400 font-bold font-mono mt-0.5 inline-block">ID: {route.id}</span>
                              </div>
                              <span className="bg-slate-100 border border-slate-200 text-[10px] font-black text-blue-600 px-2 py-0.5 rounded-lg inline-block">
                                {count} Spot Bus{count !== 1 ? "es" : ""}
                              </span>
                            </div>

                            {/* Sequential Stops Timeline snippet */}
                            <div className="flex flex-col gap-1 mt-1 pl-1">
                              <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">Monitored Stations Timeline</span>
                              <div className="flex flex-wrap items-center gap-1.5 text-[9.5px] mt-0.5 font-bold text-slate-600">
                                {route.stops.map((stop, idx) => (
                                  <React.Fragment key={`${stop.id}-${idx}`}>
                                    <span 
                                      onClick={() => {
                                        // Highlight or zoom stop on map
                                        setActiveTab("map");
                                        setSelectedRouteId(route.id);
                                      }}
                                      className="hover:text-blue-600 cursor-pointer transition-colors"
                                    >
                                      {stop.name.split(" ")[0]}
                                    </span>
                                    {idx < route.stops.length - 1 && (
                                      <span className="text-slate-400 font-mono">→</span>
                                    )}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>

                            {/* View Live on Map trigger */}
                            <button
                              onClick={() => {
                                setSelectedRouteId(route.id);
                                setSelectedBusId(null);
                                setActiveTab("map");
                              }}
                              className="text-left mt-2 text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
                            >
                              <span>Inspect Route in Real-Time GUI Map</span>
                              <ArrowRight size={11} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === "ai" && (
                  <AIForecastPanel 
                    routes={routes}
                    selectedRouteId={selectedRouteId}
                  />
                )}

                {activeTab === "alerts" && (
                  <div className="flex-1 flex flex-col overflow-y-auto px-4 py-3.5 custom-scrollbar text-xs">
                    <div className="flex flex-col gap-1 pb-2 border-b border-slate-200 mb-3.5">
                      <h3 className="text-sm font-black text-slate-850">Transit Notification Room</h3>
                      <p className="text-[10px] text-slate-500 font-semibold">Live feed reports filed by traffic police registers and KTM-Sathi commuters.</p>
                    </div>

                    {alerts.length > 0 ? (
                      <div className="flex flex-col gap-2.5">
                        {alerts.map(alert => (
                          <div 
                            key={alert.id} 
                            className={`p-3 rounded-2xl border flex gap-2.5 items-start ${
                              alert.severity === "high" 
                                ? "bg-rose-50 border-rose-200 text-rose-950" 
                                : "bg-white border-slate-200 text-slate-700 shadow-sm"
                            }`}
                          >
                            <AlertTriangle size={15} className={`shrink-0 mt-0.5 ${alert.severity === "high" ? "text-rose-600" : "text-amber-500"}`} />
                            <div className="flex-1">
                              <h5 className="font-extrabold text-slate-800">{alert.title}</h5>
                              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-1">{alert.message}</p>
                              
                              <div className="flex items-center justify-between text-[8px] text-slate-450 mt-2 font-bold font-mono">
                                <span>Line: {alert.routeId.replace("route-", "")}</span>
                                <span>{new Date(alert.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 italic font-semibold text-center py-10">No traffic alerts registered today. Kathmandu roads flow normally.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Phone Screen Base Touch Navigation Bar */}
              <div className="h-14 bg-white/75 backdrop-blur-md border-t border-slate-200/50 flex items-center justify-around text-slate-550 shrink-0 select-none z-30">
                
                <button 
                  onClick={() => {
                    setActiveTab("map");
                    setReportingActive(false);
                  }}
                  className={`flex flex-col items-center gap-1 p-1 shadow-sm transition-colors cursor-pointer ${
                    activeTab === "map" ? "text-blue-600 font-bold" : "hover:text-slate-800"
                  }`}
                >
                  <Map size={16} />
                  <span className="text-[9px] font-bold">Live Map</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab("lines");
                    setReportingActive(false);
                  }}
                  className={`flex flex-col items-center gap-1 p-1 shadow-sm transition-colors cursor-pointer ${
                    activeTab === "lines" ? "text-blue-600 font-bold" : "hover:text-slate-800"
                  }`}
                >
                  <RouteIcon size={16} />
                  <span className="text-[9px] font-bold">Lines</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab("ai");
                    setReportingActive(false);
                  }}
                  className={`flex flex-col items-center gap-1 p-1 shadow-sm transition-colors cursor-pointer ${
                    activeTab === "ai" ? "text-blue-600 font-bold" : "hover:text-slate-800"
                  }`}
                >
                  <Brain size={16} />
                  <span className="text-[9px] font-bold">Sathi AI</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab("alerts");
                    setReportingActive(false);
                  }}
                  className={`flex flex-col items-center gap-1 p-1 select-none transition-colors relative cursor-pointer ${
                    activeTab === "alerts" ? "text-blue-600 font-bold" : "hover:text-slate-800"
                  }`}
                >
                  <Bell size={16} />
                  <span className="text-[9px] font-bold">Alerts</span>
                  {alerts.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" />
                  )}
                </button>

              </div>

            </div>

          </AndroidSimulator>

        </div>

      </main>

      {/* Footer system details */}
      <footer className="max-w-7xl w-full mx-auto mt-8 border-t border-slate-300/60 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-semibold">
        <div className="flex items-center gap-1.5">
          <Smartphone size={12} className="text-slate-400" />
          <span>Simulated Android App Shell running React 19 + Express 4 + Vite</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Target Coordinates: Kathmandu, Nepal [27.7007° N, 85.3240° E]</span>
        </div>
      </footer>

    </div>
  );
}
