/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Wifi, 
  Battery, 
  Signal, 
  Bell, 
  CornerDownRight, 
  ChevronLeft, 
  Circle, 
  Square,
  Volume2
} from "lucide-react";

interface AndroidSimulatorProps {
  children: React.ReactNode;
}

export function AndroidSimulator({ children }: AndroidSimulatorProps) {
  const [time, setTime] = useState("");
  const [batteryLevel, setBatteryLevel] = useState(88);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12; // 12-hour format
      setTime(`${hours}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto max-w-[410px] w-full min-h-[820px] bg-white/70 backdrop-blur-3xl rounded-[48px] p-3.5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] border-4 border-white/90 ring-12 ring-slate-200/40 ring-offset-2 ring-offset-slate-100 flex flex-col transition-all duration-300 transform md:scale-100 hover:shadow-slate-300/30 overflow-hidden">
      
      {/* Speaker and Camera Punch Hole notch */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-full z-50 flex items-center justify-center gap-2 px-3 border border-white/20">
        <div className="w-12 h-1 bg-slate-700 rounded-full" /> {/* Speaker */}
        <div className="w-3.5 h-3.5 bg-slate-850 rounded-full border border-slate-705 flex items-center justify-center"> {/* Camera */}
          <div className="w-1.5 h-1.5 bg-blue-900 rounded-full" />
        </div>
      </div>

      {/* Side Hardware Buttons */}
      <div className="absolute right-[-6px] top-32 w-[6px] h-12 bg-slate-400 rounded-l-md" /> {/* Power Button */}
      <div className="absolute right-[-6px] top-48 w-[6px] h-20 bg-slate-400 rounded-l-md flex flex-col justify-between p-0.5"> {/* Volume Button */}
        <div className="w-full h-1/3 bg-slate-300 rounded-t-sm" />
        <div className="w-full h-1/3 bg-slate-300 rounded-b-sm" />
      </div>

      {/* Inner Screen Container */}
      <div className="w-full flex-1 bg-slate-50 rounded-[38px] flex flex-col overflow-hidden relative border border-white/60">
        
        {/* Status Bar */}
        <div className="h-9 bg-white/40 text-slate-800 text-xs px-6 flex items-center justify-between z-40 select-none pt-1 border-b border-white/30 backdrop-blur-md">
          <div className="font-semibold text-slate-700 font-mono tracking-wider">{time}</div>
          
          <div className="flex items-center gap-1.5 text-slate-500">
            <Bell size={11} className="text-slate-400 animate-pulse" />
            <Signal size={12} className="text-blue-500" />
            <Wifi size={12} className="text-blue-500" />
            <div className="flex items-center gap-0.5">
              <span className="text-[10px] font-mono font-medium">{batteryLevel}%</span>
              <Battery size={13} className="text-blue-500 rotate-0" />
            </div>
          </div>
        </div>

        {/* Content Viewport */}
        <div className="flex-1 w-full bg-slate-50 flex flex-col relative overflow-hidden">
          {children}
        </div>

        {/* Dynamic Android Pill / Gesture Navigation Bar */}
        <div className="h-11 bg-white/40 flex items-center justify-around text-slate-600 select-none border-t border-white/30 pb-1 z-40 backdrop-blur-md">
          <button className="p-2 active:text-slate-900 transition-colors" title="Back">
            <ChevronLeft size={18} />
          </button>
          
          <button className="p-2 active:text-slate-900 transition-colors" title="Home">
            <Circle size={14} className="stroke-2" />
          </button>
          
          <button className="p-2 active:text-slate-900 transition-colors" title="Recent Apps">
            <Square size={13} className="stroke-2 rounded-sm" />
          </button>
        </div>
      </div>
    </div>
  );
}
