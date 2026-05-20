/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Route, LatLng, BusStatus } from "../types";
import { Send, MapPin, CheckCircle, Info, ChevronRight, Bus } from "lucide-react";

interface ReportLocationFormProps {
  routes: Route[];
  reportedLatLng: LatLng | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ReportLocationForm({
  routes,
  reportedLatLng,
  onSuccess,
  onCancel
}: ReportLocationFormProps) {
  const [busNumber, setBusNumber] = useState("");
  const [operator, setOperator] = useState("Sajha Yatayat");
  const [routeId, setRouteId] = useState(routes[0]?.id || "");
  const [status, setStatus] = useState<BusStatus>("On Time");
  const [passengers, setPassengers] = useState(15);
  const [reporterName, setReporterName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!busNumber.trim()) {
      setErrorMsg("Please enter a valid Bus Number (e.g. Ba 3 Kha 1234).");
      return;
    }
    if (!reportedLatLng) {
      setErrorMsg("Please tap on the Map coordinates above to pinpoint the bus.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/buses/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          busNumber: busNumber.trim(),
          operator,
          routeId,
          lat: reportedLatLng.lat,
          lng: reportedLatLng.lng,
          status,
          passengerCount: passengers,
          reportedBy: reporterName.trim() || "Anonymous Passenger"
        })
      });

      const resData = await response.json();
      if (response.ok && resData.status === "success") {
        setSubmitSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 1800);
      } else {
        setErrorMsg(resData.error || "Failed filing report. Please try again.");
      }
    } catch (e) {
      setErrorMsg("Failed to communicate with transit server.");
    } finally {
      setIsLoading(false);
    }
  };

  const setManualCoordinateMap = () => {
    // Quick template coordinate near Ratnapark standard zone
    const mockKtmCenter = { lat: 27.7058, lng: 85.3148 };
    // Trigger callback
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar flex flex-col gap-3 bg-white text-slate-800">
      
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <Bus size={18} className="text-blue-600" />
        <h3 className="text-sm font-black text-slate-850">Record Live Bus Localization</h3>
      </div>

      {submitSuccess ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3 animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle size={28} className="animate-pulse" />
          </div>
          <h4 className="text-sm font-black text-emerald-600">Coord Recorded Successfully</h4>
          <p className="text-xs text-slate-500 font-semibold max-w-[240px]">
            Thank you for helping passengers in Kathmandu! Your localization point has been broadcasted immediately.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs">
          
          {/* Coordinates Spottee Panel */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col gap-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Spot Coordinate Point</span>
              <span className="text-[9px] text-blue-600 font-bold">(Required)</span>
            </div>
            {reportedLatLng ? (
              <div className="flex items-center gap-2 text-[11px] text-emerald-600 font-bold font-mono">
                <MapPin size={13} className="shrink-0 text-emerald-500" />
                <span>Lat: {reportedLatLng.lat.toFixed(5)}, Lng: {reportedLatLng.lng.toFixed(5)}</span>
              </div>
            ) : (
              <div className="text-[10.5px] text-slate-500 flex items-center gap-1.5 leading-relaxed bg-blue-50/50 p-2.5 rounded-xl border border-blue-100 font-semibold">
                <Info size={13} className="shrink-0 text-blue-500" />
                <span>Please select/tap directly on the MAP window above to record the coordinates.</span>
              </div>
            )}
          </div>

          {/* Form inputs */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Bus License Number</label>
            <input 
              type="text" 
              placeholder="e.g. Ba 3 Kha 1234 or Ba 2 Kha 9876" 
              value={busNumber}
              onChange={(e) => setBusNumber(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none transition-all duration-150 hover:bg-slate-100/50 font-bold"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Operator</label>
              <select 
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-700 outline-none focus:border-blue-500 transition-all font-bold cursor-pointer"
                disabled={isLoading}
              >
                <option value="Sajha Yatayat">Sajha Yatayat</option>
                <option value="Mahanagar Yatayat">Mahanagar Yatayat</option>
                <option value="Bhaktapur Bus Service">Bhaktapur Bus Service</option>
                <option value="Samakhusi Yatayat">Samakhusi Yatayat</option>
                <option value="Digo Yatayat">Digo Yatayat</option>
                <option value="Mayur Yatayat">Mayur Yatayat</option>
                <option value="Local Microbus / Tempo">Tempo/Microbus</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Active Line Route</label>
              <select 
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-700 outline-none focus:border-blue-500 transition-all font-bold cursor-pointer"
                disabled={isLoading}
              >
                {routes.map(r => (
                  <option key={r.id} value={r.id}>{r.name.split(" ")[0]} Route</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Transit Status</label>
              <select 
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-700 outline-none focus:border-blue-500 transition-all font-bold cursor-pointer"
                disabled={isLoading}
              >
                <option value="On Time">🟢 On Time</option>
                <option value="Delayed">🔴 Delayed</option>
                <option value="Heavy Traffic">🟠 Heavy Traffic</option>
                <option value="Idle">⚪ Idle</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Passengers onboard</label>
              <input 
                type="number" 
                min="0" 
                max="60"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 outline-none focus:border-blue-500 transition-all font-bold"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Reporter Tag (Your Name)</label>
            <input 
              type="text" 
              placeholder="e.g. Aayush / Conducter Ba 3 Kha" 
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none transition-all duration-155 hover:bg-slate-100/50 font-bold"
              disabled={isLoading}
            />
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-2.5 rounded-xl text-[10.5px] font-bold">
              {errorMsg}
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100">
            <button 
              type="button"
              onClick={onCancel}
              className="flex-1 bg-slate-100 hover:bg-slate-200 transition-colors rounded-xl py-2.5 text-slate-600 font-extrabold cursor-pointer"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-550 text-white rounded-xl py-2.5 font-black transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/20 cursor-pointer disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <>
                  <Send size={13} />
                  <span>Transmit Pin</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}
    </div>
  );
}
