/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Route, AIForecastResponse } from "../types";
import { AlertTriangle, Clock, Brain, Coffee, ChevronRight, HelpCircle, ShieldAlert } from "lucide-react";

interface AIForecastPanelProps {
  routes: Route[];
  selectedRouteId: string;
}

const LOADING_STEPS = [
  "Connecting to Mahanagar Traffic Feed...",
  "Hashing Kalanki & Koteshwor bottle-neck ratios...",
  "Factoring ongoing Ring Road maintenance blocks...",
  "Analyzing local tempo and microbus passenger loading delays...",
  "Consulting Gemini Transit Planner..."
];

export function AIForecastPanel({ routes, selectedRouteId }: AIForecastPanelProps) {
  const [routeId, setRouteId] = useState(selectedRouteId || routes[0]?.id || "");
  const [busyTimeIndex, setBusyTimeIndex] = useState(2); // Default to Evening Rush
  const [forecast, setForecast] = useState<AIForecastResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState("");

  const selectedRoute = routes.find(r => r.id === routeId);

  // Sync route selection if parent selection changes
  useEffect(() => {
    if (selectedRouteId) {
      setRouteId(selectedRouteId);
    }
  }, [selectedRouteId]);

  // Loading phrase rotation
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setStepIndex(prev => (prev + 1) % LOADING_STEPS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [loading]);

  const fetchForecast = async () => {
    setLoading(true);
    setError("");
    setForecast(null);
    setStepIndex(0);

    try {
      const response = await fetch("/api/ai/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId,
          busyIndex: busyTimeIndex
        })
      });

      if (!response.ok) {
        throw new Error("Local transit prediction server error.");
      }

      const data = await response.json();
      setForecast(data);
    } catch (err: any) {
      setError(err.message || "Failed computing forecast.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar flex flex-col gap-4 bg-white text-slate-800">
      
      {/* Small Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <Brain size={18} className="text-purple-600 rotate-6" />
        <h3 className="text-sm font-black text-slate-850">KTM-Transit-Sathi AI Engine</h3>
      </div>

      {/* Select Route parameters */}
      <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col gap-1 text-xs">
          <label className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Select Target Route</label>
          <select 
            value={routeId}
            onChange={(e) => setRouteId(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-purple-500 transition-all font-bold cursor-pointer"
            disabled={loading}
          >
            {routes.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 text-xs mt-1">
          <label className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Time of Analysis</label>
          <div className="grid grid-cols-3 gap-1 grid-flow-row mt-0.5">
            {["Morning (8-10)", "Midday (1-3)", "Evening (5-7)"].map((label, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setBusyTimeIndex(idx)}
                className={`text-[9.5px] py-1 rounded-md border font-extrabold transition-all cursor-pointer ${
                  busyTimeIndex === idx 
                    ? "bg-purple-100 text-purple-700 border-purple-300" 
                    : "bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
                disabled={loading}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={fetchForecast}
          disabled={loading}
          className="w-full mt-2.5 bg-purple-600 hover:bg-purple-550 text-white font-black py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 cursor-pointer"
        >
          <Brain size={13} />
          <span>Consult Traffic Brain</span>
        </button>
      </div>

      {/* States details */}
      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center gap-3 bg-purple-50/75 rounded-2xl border border-purple-100 animate-pulse">
          <div className="relative">
            <span className="absolute inline-flex h-8 w-8 animate-ping rounded-full bg-purple-500 opacity-20"></span>
            <div className="w-10 h-10 rounded-full bg-purple-100 border border-purple-300 flex items-center justify-center text-purple-600 animate-spin-slow">
              <Brain size={18} />
            </div>
          </div>
          <p className="text-xs font-extrabold text-purple-700 transition-all duration-300">
            {LOADING_STEPS[stepIndex]}
          </p>
          <p className="text-[9.5px] text-slate-400 font-semibold max-w-[200px]">
            Compiling real-world schedules & calculating bottlenecks in Kathmandu Valley...
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-2xl flex items-start gap-2">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <div className="flex-1 font-bold">
            <h4 className="font-extrabold text-red-700">Analysis Error</h4>
            <p className="text-[10px] text-red-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !forecast && !error && (
        <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center gap-3 bg-slate-50 rounded-2xl border border-slate-200/60">
          <Clock size={24} className="text-slate-400 animate-bounce-subtle" />
          <h4 className="text-xs font-black text-slate-500">No Forecast Loaded Done</h4>
          <p className="text-[10px] text-slate-400 font-semibold max-w-[210px] leading-relaxed">
            Select route and time, then tap "Consult Traffic Brain" to trigger Kathmandu valley's live Gemini speed analyst.
          </p>
        </div>
      )}

      {/* Main Results Board */}
      {forecast && (
        <div className="flex flex-col gap-3 animate-fade-in text-xs">
          
          {/* Summary Quote */}
          <div className="bg-purple-50/80 border border-purple-100 p-3.5 rounded-2xl flex flex-col gap-1.5 relative overflow-hidden before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-purple-500">
            <h4 className="text-[10px] uppercase font-extrabold text-purple-700 flex items-center gap-1 tracking-wider">
              <span>Commuter Advisory Summary</span>
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-700 font-semibold italic">
              "{forecast.summary}"
            </p>
          </div>

          {/* Congestion Hotspot Points list */}
          <div className="flex flex-col gap-1.5">
            <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Predicted Congestion Points</h4>
            {forecast.congestionPoints && forecast.congestionPoints.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                {forecast.congestionPoints.map((point, index) => (
                  <div key={index} className="bg-white border border-slate-150 rounded-2xl p-3 flex items-start gap-2.5 shadow-sm">
                    <div className="h-6 w-6 rounded-lg bg-orange-50 border border-orange-200 shrink-0 flex items-center justify-center text-orange-600 font-black text-[10px]">
                      +{point.delayMinutes}m
                    </div>
                    <div className="flex-1">
                      <div className="font-extrabold text-slate-800 flex items-center justify-between">
                        <span>{point.location}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-0.5">{point.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl font-semibold">
                No major traffic bottlenecks are projected for this route segments. Flow operates within normal intervals.
              </div>
            )}
          </div>

          {/* Detailed Route Breakdown */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-1.5">
            <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Geographic Operational Analysis</h4>
            <p className="text-[11px] leading-relaxed text-slate-600 font-semibold">
              {forecast.routeAnalysis}
            </p>
          </div>

          {/* Environmental Friendly Tip */}
          <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-[10px] text-slate-400 flex items-start gap-2 font-bold">
            <AlertTriangle size={13} className="shrink-0 mt-0.5 text-slate-400" />
            <p>
              Simulated projections reflect average local intervals under dry weather. In Case of Monsoon Rain, add 15-20 minutes buffer.
            </p>
          </div>

        </div>
      )}

    </div>
  );
}
