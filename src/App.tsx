import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Snowflake, 
  Sparkles, 
  Activity, 
  Compass, 
  RotateCcw, 
  Sliders, 
  Maximize2,
  CloudSnow,
  Terminal,
  Cpu,
  Clock,
  Gauge
} from 'lucide-react';

interface Particle {
  id: string;
  left: number; // horizontal percentage (4 to 96%)
  size: number; // in pixels
  delay: number; // staggered startup offset in seconds
  duration: number; // complete screen travel duration in seconds
  sway: number; // horizontal drift amplitude
  rotation: number; // spin factor
  color?: string; // color string (for balloons)
}

type EffectType = 'snowflakes' | 'balloons' | null;

interface LogEntry {
  id: string;
  time: string;
  msg: string;
  color: string;
}

export default function App() {
  // Environmental simulation settings
  const [currentEffect, setCurrentEffect] = useState<EffectType>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [windVector, setWindVector] = useState<'left' | 'none' | 'right'>('none');
  const [speedProfile, setSpeedProfile] = useState<'slow' | 'regular' | 'fast'>('regular');
  
  // High precision time clock for header
  const [currentTime, setCurrentTime] = useState<string>('');

  // Diagnostics and event logs list
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', time: '14:28:40', msg: 'Atmospheric simulator initialization sequence complete.', color: 'text-blue-400' },
    { id: '2', time: '14:28:42', msg: 'System client websocket connected - UI_NODE_0.', color: 'text-indigo-400' },
    { id: '3', time: '14:28:44', msg: 'All sensory grids online & operational.', color: 'text-emerald-400' }
  ]);

  // Timer interval reference
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Precision header time ticker
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString('en-GB', { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Clean up animation/countdown timers
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Helper to add custom timestamped logs
  const addLog = (msg: string, color: string = 'text-white') => {
    const d = new Date();
    const timeStr = d.toLocaleTimeString('en-GB', { hour12: false });
    const newEntry: LogEntry = {
      id: Math.random().toString(),
      time: timeStr,
      msg,
      color
    };
    setLogs(prev => [newEntry, ...prev]);
  };

  // Helper to format countdown down to 2 decimal places
  const formatTime = (time: number) => {
    return time.toFixed(2);
  };

  // Triggering the physics effect
  const handleTrigger = (type: 'snowflakes' | 'balloons') => {
    // Clear any previous interval immediately
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    // Determine particle count based on density preference
    const densityMap = { low: 20, medium: 45, high: 75 };
    const count = densityMap[intensity];

    // Speed setting modifiers
    const speedScaleMap = { slow: 1.4, regular: 1.0, fast: 0.65 };
    const speedScale = speedScaleMap[speedProfile];

    // Log the incoming physics trigger in bento panel logs
    if (type === 'snowflakes') {
      addLog(`Snowflake precipitation sequence triggered (Intensity: ${intensity}, Speed: ${speedProfile})`, 'text-blue-400');
    } else {
      addLog(`Balloon aeration sequence started (Intensity: ${intensity}, Speed: ${speedProfile})`, 'text-amber-400');
    }

    // Generate balanced medium-scale items
    const generated: Particle[] = Array.from({ length: count }).map((_, i) => {
      const left = Math.random() * 92 + 4; // Spawn span: 4% to 96%
      
      // Sizes calculated so they are clearly medium, with natural variation
      const size = type === 'snowflakes'
        ? Math.random() * 6 + 13   // 13px - 19px average
        : Math.random() * 10 + 28; // 28px - 38px average

      // Distribute delays so particles spawn in beautiful flowing waves
      const delay = Math.random() * 3.4;

      // Simulation transit durations
      const baseDuration = type === 'snowflakes'
        ? Math.random() * 1.8 + 2.4 // 2.4s to 4.2s
        : Math.random() * 1.8 + 2.2; // 2.2s to 4.0s

      const duration = baseDuration * speedScale;

      // Side-by-side drift sway coefficients
      const swayLimit = type === 'snowflakes' ? 25 : 35;
      const sway = (Math.random() * swayLimit + 10) * (Math.random() > 0.5 ? 1 : -1);

      // Rotation angles
      const rotation = (Math.random() * 140 + 60) * (Math.random() > 0.5 ? 1 : -1);

      // Color scheme for premium looking high-contrast balloons
      const balloonColors = [
        '#3B82F6', // Tech Electric Blue
        '#EF4444', // Crimson Amber
        '#F59E0B', // Honey Orange
        '#10B981', // Neon Jade
        '#8B5CF6', // Cyber Purple
        '#EC4899', // Hyper Pink
      ];
      const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];

      return {
        id: `${type}-${i}-${Math.random()}`,
        left,
        size,
        delay,
        duration,
        sway,
        rotation,
        color,
      };
    });

    setParticles(generated);
    setCurrentEffect(type);
    setTimeLeft(5.00);

    const startTime = Date.now();
    const durationMs = 5000;

    timerIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, (durationMs - elapsed) / 1000);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        setCurrentEffect(null);
        addLog(`${type === 'snowflakes' ? 'Snowflake' : 'Balloon'} simulation sequence automatically completed`, 'text-slate-500');
      }
    }, 25);
  };

  // Immediate systems interrupt
  const handleReset = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimeLeft(0);
    setCurrentEffect(null);
    setParticles([]);
    addLog('Simulation sequence terminated by manual operator intercept', 'text-rose-400');
  };

  // Wind physical offset applied horizontally
  const getWindOffset = () => {
    if (windVector === 'left') return -90;
    if (windVector === 'right') return 90;
    return 0;
  };

  return (
    <div className="min-h-screen w-full bg-[#0F1115] text-[#E2E8F0] font-sans flex flex-col justify-between overflow-x-hidden p-4 sm:p-6 select-none">
      
      {/* 1. TOP HEADER SECTION */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 px-2 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-600/30">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
              ATMOS CONTROL <span className="text-blue-500 font-mono text-xs sm:text-sm bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">v4.2.0</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold font-mono">
              Environmental Simulation Interface
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 sm:gap-6 w-full sm:w-auto border-t border-slate-800/60 pt-4 sm:pt-0">
          <div className="flex flex-col items-start sm:items-end">
            <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Sim Status</span>
            <span className={`text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors duration-300 ${
              currentEffect ? 'text-blue-400' : 'text-emerald-400'
            }`}>
              <span className={`w-2 h-2 rounded-full animate-pulse ${
                currentEffect ? 'bg-blue-400' : 'bg-emerald-400'
              }`}></span> 
              {currentEffect ? 'RUNNING' : 'STANDBY'}
            </span>
          </div>
          <div className="hidden sm:block w-[1px] h-8 bg-slate-800"></div>
          <div className="text-left sm:text-right">
            <div id="current-time" className="text-base sm:text-lg font-mono font-medium text-slate-100 flex items-center justify-start sm:justify-end gap-1.5">
              <Clock className="w-4 h-4 text-slate-500 inline sm:hidden" />
              {currentTime || '14:28:45'}
            </div>
            <div className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">STATION 09 - NORTHERN SECTOR</div>
          </div>
        </div>
      </header>

      {/* 2. MAIN BENTO GRID CONTAINER */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 w-full max-w-7xl mx-auto items-stretch">
        
        {/* BENTO BLOCK A: PRIMARY SIMULATION VIEWPORT (col-span-8) */}
        <div 
          id="sim-viewport" 
          className="col-span-1 lg:col-span-8 bg-[#16191F] rounded-2xl border border-slate-800/80 relative overflow-hidden flex flex-col justify-between p-4 min-h-[380px] lg:min-h-[550px] shadow-2xl shadow-black/40"
        >
          {/* Futuristic grid mesh background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ 
            backgroundImage: 'radial-gradient(#334155 1.5px, transparent 1.5px)', 
            backgroundSize: '24px 24px' 
          }}></div>

          {/* HUD Overlay Details */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-25 pointer-events-none">
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-black/60 backdrop-blur rounded text-[9px] font-mono border border-white/5 tracking-wider text-slate-300">
                SEC_CAM_01
              </span>
              <span className="px-3 py-1 bg-black/60 backdrop-blur rounded text-[9px] font-mono border border-white/5 tracking-wider text-slate-300 flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-emerald-500"></span> 60.0 FPS
              </span>
            </div>
            {currentEffect && (
              <span className="px-3 py-1 bg-blue-500/10 backdrop-blur rounded text-[9px] font-mono border border-blue-500/20 tracking-wider text-blue-400 capitalize">
                Simulation Active: {currentEffect}
              </span>
            )}
          </div>

          {/* DYNAMIC CASCADE CANVAS FOR PARTICLES - Constrained inside this viewport container */}
          <div id="particle-container" className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
            <AnimatePresence>
              {currentEffect && particles.map((p) => {
                const windShift = getWindOffset();
                return (
                  <React.Fragment key={p.id}>
                    {/* Snowflake Item */}
                    {currentEffect === 'snowflakes' && (
                      <motion.div
                        className="absolute flex items-center justify-center text-[#E2E8F0] drop-shadow-sm filter"
                        style={{
                          left: `${p.left}%`,
                          width: p.size,
                          height: p.size,
                          top: '-40px',
                        }}
                        initial={{ y: '-40px', x: 0, opacity: 0, rotate: 0 }}
                        animate={{
                          y: '105%',
                          x: [0, p.sway, p.sway + windShift],
                          opacity: [0, 0.9, 0.9, 0.5, 0],
                          rotate: p.rotation,
                        }}
                        transition={{
                          duration: p.duration,
                          delay: p.delay,
                          ease: 'linear',
                        }}
                      >
                        <Snowflake 
                          style={{ width: p.size, height: p.size }} 
                          strokeWidth={1.8}
                        />
                      </motion.div>
                    )}

                    {/* Balloon Item */}
                    {currentEffect === 'balloons' && (
                      <motion.div
                        className="absolute flex flex-col items-center justify-center filter drop-shadow-md"
                        style={{
                          left: `${p.left}%`,
                          width: p.size,
                          height: p.size * 1.5,
                          bottom: '-80px',
                        }}
                        initial={{ y: '110%', x: 0, opacity: 0, rotate: 0 }}
                        animate={{
                          y: '-110%',
                          x: [0, p.sway, p.sway + windShift],
                          opacity: [0, 0.95, 0.95, 0.8, 0],
                          rotate: p.rotation * 0.08,
                        }}
                        transition={{
                          duration: p.duration,
                          delay: p.delay,
                          ease: 'easeOut',
                        }}
                      >
                        {/* Customizable premium SVG vector balloon */}
                        <svg 
                          viewBox="0 0 40 60" 
                          className="w-full h-full"
                          style={{ color: p.color }}
                        >
                          <defs>
                            <radialGradient id={`balloon-bento-grad-${p.id}`} cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0.15" />
                            </radialGradient>
                          </defs>
                          {/* String line */}
                          <path 
                            d="M20,40 C17,47 23,54 20,60" 
                            fill="none" 
                            stroke="#576071" 
                            strokeWidth="1.2" 
                            strokeLinecap="round" 
                          />
                          {/* Main body ellipsoidal */}
                          <ellipse cx="20" cy="22" rx="16" ry="19" fill="currentColor" />
                          <ellipse cx="20" cy="22" rx="16" ry="19" fill={`url(#balloon-bento-grad-${p.id})`} />
                          {/* Bottom knot ribbon anchor */}
                          <polygon points="17,41 23,41 20,38" fill="currentColor" opacity="0.9" />
                        </svg>
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="mt-auto w-full flex flex-col items-center justify-center py-6 pointer-events-none z-20">
            <span className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.25em] mb-2 font-mono">
              PHYSICS SIMULATION SPACE
            </span>
            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
          </div>
        </div>

        {/* BENTO RIGHT STACK (col-span-4) */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-4">
          
          {/* BENTO BLOCK B: SEQUENCE TRIGGER CONTROLS */}
          <div className="bg-[#16191F] rounded-2xl border border-slate-800/80 p-5 sm:p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800/50 pb-3">
              <div className="w-1.5 h-4 bg-blue-500 rounded-full"></div>
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-300">Sequence Controls</h2>
            </div>

            {/* Precision Micro-Countdown Timer Panel */}
            <div className="bg-[#0F1115] border border-slate-800/80 rounded-xl p-3 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">Elapsed Countdown</span>
                <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">
                  {currentEffect ? `${currentEffect}_drift` : 'physics_interrupted'}
                </span>
              </div>
              <div className="bg-black/40 px-3 py-1 rounded border border-white/5 font-mono text-lg font-bold text-slate-100 min-w-[70px] text-right">
                {formatTime(timeLeft)}<span className="text-[10px] text-indigo-400 font-bold ml-0.5">s</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              
              {/* TRIGGER SNOWFLAKES BUTTON (Standardized IDs applied for compliance) */}
              <button
                id="btn-snowflakes"
                onClick={() => handleTrigger('snowflakes')}
                disabled={currentEffect !== null}
                className={`group relative w-full py-4 bg-[#1F242C] border transition-all duration-300 rounded-xl active:scale-95 overflow-hidden flex flex-col items-center justify-center px-4 ${
                  currentEffect === 'snowflakes'
                    ? 'border-blue-500/60 bg-[#1F242C]'
                    : currentEffect !== null
                      ? 'border-slate-800 opacity-40 cursor-not-allowed'
                      : 'border-slate-700 hover:bg-[#2A313C] hover:border-slate-600 cursor-pointer'
                }`}
              >
                {/* Visual blue top highlight strip mapping Design HTML trigger style */}
                <div className={`absolute top-0 left-0 w-1 h-full bg-blue-500 transition-transform ${
                  currentEffect === 'snowflakes' ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'
                }`}></div>

                <span className="text-sm font-bold tracking-wider text-slate-100 group-hover:text-white flex items-center gap-2">
                  <Snowflake className="w-4 h-4 text-blue-400" /> SNOWFLAKES
                </span>
                <p className="text-[9px] text-slate-500 font-mono uppercase mt-1">
                  Trigger Type: Precip. Beta
                </p>

                {/* Progress bar inside active snowflakes button */}
                {timeLeft > 0 && currentEffect === 'snowflakes' && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-950">
                    <motion.div 
                      className="h-full bg-blue-500"
                      initial={{ width: '100%' }}
                      animate={{ width: `${(timeLeft / 5) * 100}%` }}
                      transition={{ duration: 0.1, ease: 'linear' }}
                    />
                  </div>
                )}
              </button>

              {/* TRIGGER BALLOONS BUTTON */}
              <button
                id="btn-balloons"
                onClick={() => handleTrigger('balloons')}
                disabled={currentEffect !== null}
                className={`group relative w-full py-4 bg-[#1F242C] border transition-all duration-300 rounded-xl active:scale-95 overflow-hidden flex flex-col items-center justify-center px-4 ${
                  currentEffect === 'balloons'
                    ? 'border-amber-500/60 bg-[#1F242C]'
                    : currentEffect !== null
                      ? 'border-slate-800 opacity-40 cursor-not-allowed'
                      : 'border-slate-700 hover:bg-[#2A313C] hover:border-slate-600 cursor-pointer'
                }`}
              >
                {/* Visual orange side/top highlight strip */}
                <div className={`absolute top-0 left-0 w-1 h-full bg-amber-500 transition-transform ${
                  currentEffect === 'balloons' ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'
                }`}></div>

                <span className="text-sm font-bold tracking-wider text-slate-100 group-hover:text-white flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-amber-400">
                    <ellipse cx="12" cy="9" rx="7" ry="8" />
                    <polygon points="11,18 13,18 12,16" />
                  </svg>
                  BALLOONS
                </span>
                <p className="text-[9px] text-slate-500 font-mono uppercase mt-1">
                  Trigger Type: Aero. Gamma
                </p>

                {/* Progress bar inside active balloons button */}
                {timeLeft > 0 && currentEffect === 'balloons' && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber-950">
                    <motion.div 
                      className="h-full bg-amber-500"
                      initial={{ width: '100%' }}
                      animate={{ width: `${(timeLeft / 5) * 100}%` }}
                      transition={{ duration: 0.1, ease: 'linear' }}
                    />
                  </div>
                )}
              </button>

            </div>

            {currentEffect && (
              <motion.button
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleReset}
                className="w-full bg-slate-800/80 hover:bg-[#2A313C] text-slate-300 text-[10px] font-bold py-2 px-3 rounded-lg border border-slate-700/60 flex items-center justify-center gap-1.5 transition-all active:scale-95 hover:text-white uppercase font-mono mt-1"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                ABORT RUN_SEQUENCE
              </motion.button>
            )}

            <div className="text-[10px] text-slate-600 font-mono italic">
              * Interactive triggers active for 5.0s per sequence.
            </div>
          </div>

          {/* BENTO BLOCK C: SYSTEM DYNAMIC LOGGER & INSTRUMENT DIAGNOSTIC */}
          <div className="bg-[#16191F] rounded-2xl border border-slate-800/80 p-5 flex flex-col flex-1 min-h-[220px] shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800/50 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-slate-500 rounded-full"></div>
                <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-300">Reactor Event Log</h2>
              </div>
              <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700/30 rounded text-slate-400">LIVE</span>
            </div>

            {/* Scannable live terminal style logs scroll box */}
            <div className="flex-grow font-mono text-[10px] sm:text-[11px] space-y-2.5 overflow-y-auto max-h-[160px] lg:max-h-[210px] scrollbar-thin scrollbar-thumb-slate-800">
              <AnimatePresence initial={false}>
                {logs.map((log) => (
                  <motion.div 
                    key={log.id} 
                    initial={{ opacity: 0, x: -10 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    className="flex items-start gap-2.5 leading-relaxed"
                  >
                    <span className="text-slate-600 shrink-0 font-medium select-none">[{log.time}]</span>
                    <span className={`${log.color} shrink-0 uppercase text-[9px] font-bold tracking-wider`}>EVT</span>
                    <span className="text-slate-400">{log.msg}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </main>

      {/* 3. CALIBRATION PANEL (Spans full horizontal at bottom of bento block) */}
      <section className="relative w-full max-w-7xl mx-auto bg-[#16191F] rounded-2xl border border-slate-800/80 p-5 mt-5 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6 z-30">
        
        {/* Wind setting widget */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
            <Compass className="w-3.5 h-3.5 text-blue-500" /> Lateral Wind Vector
          </label>
          <div className="grid grid-cols-3 gap-2 bg-[#0F1115] p-1 rounded-xl border border-slate-800/60">
            {(['left', 'none', 'right'] as const).map((dir) => (
              <button
                key={dir}
                onClick={() => {
                  setWindVector(dir);
                  addLog(`Adjusted terminal lateral wind direction to ${dir}`, 'text-slate-300');
                }}
                className={`text-[10px] font-mono py-1.5 rounded-lg transition-all duration-200 capitalize ${
                  windVector === dir
                    ? 'bg-blue-600 text-white font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 md:text-slate-500'
                }`}
              >
                {dir === 'none' ? 'No Wind' : dir === 'left' ? '⬅ West' : 'East ➡️'}
              </button>
            ))}
          </div>
        </div>

        {/* Intensity / Density */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Particle Emission Density
          </label>
          <div className="grid grid-cols-3 gap-2 bg-[#0F1115] p-1 rounded-xl border border-slate-800/60">
            {(['low', 'medium', 'high'] as const).map((d) => (
              <button
                key={d}
                onClick={() => {
                  setIntensity(d);
                  addLog(`Calibrated system stream volume to ${d} cluster density`, 'text-slate-300');
                }}
                className={`text-[10px] font-mono py-1.5 rounded-lg transition-all duration-200 capitalize ${
                  intensity === d
                    ? 'bg-amber-600 text-white font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 md:text-slate-500'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Speed Profile */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
            <Maximize2 className="w-3.5 h-3.5 text-purple-500" /> Aerodynamic Speed Factor
          </label>
          <div className="grid grid-cols-3 gap-2 bg-[#0F1115] p-1 rounded-xl border border-slate-800/60">
            {(['slow', 'regular', 'fast'] as const).map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSpeedProfile(s);
                  addLog(`Atmospheric molecular speed state altered to ${s}`, 'text-slate-300');
                }}
                className={`text-[10px] font-mono py-1.5 rounded-lg transition-all duration-200 capitalize ${
                  speedProfile === s
                    ? 'bg-purple-600 text-white font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 md:text-slate-500'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

      </section>

      {/* 4. METADATA TELEMETRY FOOTER */}
      <footer className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 px-2 text-[10px] text-slate-600 font-mono border-t border-slate-800/50 pt-4 shrink-0">
        <div>AUTHORIZED SIMULATION TERMINAL - SECURE CRYPTOGRAPHIC NODE</div>
        <div className="flex gap-6 uppercase">
          <span>Node: ALPHA-7</span>
          <span>Kernel: CL-X9</span>
          <span>Memory: 16.4TB / 32TB</span>
        </div>
      </footer>

    </div>
  );
}
