import React, { memo } from 'react';
import { ChatLocationId } from '../data/chatLocations';

interface DynamicChatBackgroundProps {
  locationId: ChatLocationId;
  isAnimated?: boolean;
  className?: string;
}

export const DynamicChatBackground: React.FC<DynamicChatBackgroundProps> = memo(
  ({ locationId, isAnimated = true, className = '' }) => {
    return (
      <div
        className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        {/* ========================================================================= */}
        {/* 1. DESTROYED CITY (WARZONE) */}
        {/* ========================================================================= */}
        {locationId === 'destroyed_city' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#0f0705] via-[#170e0a] to-[#080504]">
            {/* Ambient War Glows */}
            <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-red-950/40 via-amber-950/20 to-transparent" />
            <div className="absolute -bottom-10 inset-x-0 h-64 bg-gradient-to-t from-orange-950/60 via-red-950/30 to-transparent" />

            {/* Distant Laser Duel / Thunder Flashes in the Clouds */}
            {isAnimated && (
              <div
                className="absolute inset-0 bg-gradient-to-r from-red-600/15 via-amber-500/20 to-transparent mix-blend-screen"
                style={{ animation: 'lightningFlash 7s infinite' }}
              />
            )}

            {/* Ruined City Skyline Silhouette */}
            <svg
              className="absolute bottom-0 inset-x-0 w-full h-72 sm:h-96 text-black/90 opacity-90 preserve-3d"
              viewBox="0 0 1200 400"
              preserveAspectRatio="none"
              fill="currentColor"
            >
              {/* Distant background ruined towers */}
              <path
                opacity="0.5"
                d="M0,400 L0,220 L40,220 L40,260 L90,260 L90,180 L140,180 L140,400 L200,400 L200,160 L240,160 L260,200 L310,200 L310,140 L350,140 L370,180 L420,180 L420,400 L500,400 L500,150 L560,150 L560,240 L620,240 L620,170 L680,170 L680,400 L760,400 L760,190 L820,190 L840,130 L890,130 L910,210 L970,210 L970,400 L1040,400 L1040,160 L1100,160 L1130,230 L1200,230 L1200,400 Z"
              />
              {/* Midground cracked skyscrapers & collapsed ruins */}
              <path
                opacity="0.8"
                d="M0,400 L0,260 L60,260 L75,290 L120,290 L135,240 L180,240 L180,400 L230,400 L230,200 L270,220 L300,220 L320,180 L360,180 L370,280 L440,280 L440,400 L520,400 L520,210 L540,210 L550,170 L600,170 L620,290 L700,290 L700,400 L780,400 L780,230 L830,230 L850,260 L900,260 L920,190 L960,190 L980,310 L1060,310 L1060,220 L1120,220 L1140,280 L1200,280 L1200,400 Z"
              />
              {/* Foreground rubble, craters and fallen crane beams */}
              <path
                opacity="1"
                d="M0,400 L0,320 L50,320 L70,350 L110,350 L140,310 L190,310 L220,360 L290,360 L320,300 L380,300 L410,360 L480,360 L510,290 L570,290 L610,370 L690,370 L730,320 L790,320 L830,370 L910,370 L950,290 L1010,290 L1050,350 L1130,350 L1160,310 L1200,310 L1200,400 Z"
              />
            </svg>

            {/* Glowing Fires in the ruins */}
            <div className="absolute bottom-16 left-1/4 h-16 w-32 rounded-full bg-orange-600/30 blur-2xl" />
            <div className="absolute bottom-20 right-1/3 h-20 w-40 rounded-full bg-red-600/25 blur-3xl" />
            <div className="absolute bottom-12 right-12 h-14 w-28 rounded-full bg-amber-500/20 blur-xl" />

            {/* Drifting Smoke Waves */}
            {isAnimated && (
              <div
                className="absolute bottom-10 inset-x-0 h-48 bg-gradient-to-t from-zinc-950/80 via-zinc-900/30 to-transparent"
                style={{ animation: 'smokeDrift 14s ease-in-out infinite alternate' }}
              />
            )}

            {/* Rising Embers & Ash Particle System */}
            {isAnimated && (
              <div className="absolute inset-0 overflow-hidden">
                {[
                  { left: '8%', delay: '0s', dur: '4.5s', size: '3px', color: '#f97316' },
                  { left: '18%', delay: '1.2s', dur: '5.2s', size: '2px', color: '#ea580c' },
                  { left: '28%', delay: '2.5s', dur: '4.0s', size: '4px', color: '#f59e0b' },
                  { left: '38%', delay: '0.7s', dur: '6.0s', size: '2.5px', color: '#ef4444' },
                  { left: '48%', delay: '3.1s', dur: '4.8s', size: '3px', color: '#f97316' },
                  { left: '58%', delay: '1.8s', dur: '5.5s', size: '2px', color: '#f59e0b' },
                  { left: '68%', delay: '0.3s', dur: '4.2s', size: '3.5px', color: '#ea580c' },
                  { left: '78%', delay: '2.9s', dur: '5.0s', size: '2px', color: '#f97316' },
                  { left: '88%', delay: '1.5s', dur: '4.6s', size: '3px', color: '#ef4444' },
                  { left: '94%', delay: '3.7s', dur: '5.8s', size: '2.5px', color: '#f59e0b' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="absolute bottom-10 rounded-full shadow-[0_0_8px_currentColor]"
                    style={{
                      left: item.left,
                      width: item.size,
                      height: item.size,
                      backgroundColor: item.color,
                      color: item.color,
                      animation: `floatUpEmbers ${item.dur} infinite linear`,
                      animationDelay: item.delay,
                      '--ember-drift': `${(idx % 2 === 0 ? 1 : -1) * (15 + idx * 4)}px`,
                    } as React.CSSProperties}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. ALLIANCE COMMAND BUNKER */}
        {/* ========================================================================= */}
        {locationId === 'alliance_bunker' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#041017] via-[#081822] to-[#020a0f]">
            {/* Cyber Grid Texture */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#06b6d412_1px,transparent_1px),linear-gradient(to_bottom,#06b6d412_1px,transparent_1px)] bg-[size:36px_36px] opacity-60" />

            {/* Tactical Hexagon / Blueprint overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(#06b6d415_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

            {/* Server LED Glow Centers */}
            <div className="absolute top-1/4 -left-20 h-80 w-80 rounded-full bg-cyan-500/15 blur-[90px]" />
            <div className="absolute bottom-1/3 -right-20 h-80 w-80 rounded-full bg-emerald-500/15 blur-[90px]" />

            {/* Rotating Holographic Radar Scanner */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] rounded-full border border-cyan-500/25 pointer-events-none flex items-center justify-center">
              <div className="w-3/4 h-3/4 rounded-full border border-cyan-500/20 border-dashed" />
              <div className="w-1/2 h-1/2 rounded-full border border-cyan-500/25" />
              <div className="w-1/4 h-1/4 rounded-full border border-cyan-500/30" />
              <div className="absolute w-full h-[1px] bg-cyan-500/20" />
              <div className="absolute h-full w-[1px] bg-cyan-500/20" />

              {/* Sweeping Radar Arm */}
              {isAnimated && (
                <div
                  className="absolute inset-0 rounded-full origin-center"
                  style={{ animation: 'radarSweep 5s linear infinite' }}
                >
                  <div className="w-1/2 h-1/2 ml-auto bg-gradient-to-br from-cyan-400/35 via-cyan-500/10 to-transparent rounded-tr-full origin-bottom-left" />
                </div>
              )}
            </div>

            {/* CCTV Security Camera HUD Framing Marks */}
            <div className="absolute top-4 left-4 font-mono text-[10px] text-cyan-400/70 uppercase tracking-widest flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>ALLIANCE NET // SEC-CAM-09 // ONLINE</span>
            </div>
            <div className="absolute bottom-4 right-4 font-mono text-[10px] text-cyan-400/60 uppercase tracking-widest hidden sm:block">
              SYS TEMP: 32°C // ENCRYPTION: SHA-512
            </div>

            {/* Server Rack Status LED Columns */}
            <div className="absolute left-3 top-24 bottom-24 w-1 flex flex-col justify-around opacity-40">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${
                    i % 3 === 0 ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'
                  }`}
                />
              ))}
            </div>
            <div className="absolute right-3 top-24 bottom-24 w-1 flex flex-col justify-around opacity-40">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${
                    i % 2 === 0 ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. SKIBIDI SECRET LAB */}
        {/* ========================================================================= */}
        {locationId === 'skibidi_lab' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#04120a] via-[#091b0f] to-[#020905]">
            {/* Radioactive Toxic Ambient Pools */}
            <div className="absolute top-10 inset-x-0 h-80 bg-gradient-to-b from-emerald-950/50 via-green-950/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-emerald-950/60 via-lime-950/30 to-transparent" />
            <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-emerald-500/15 blur-[100px]" />
            <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-lime-500/15 blur-[100px]" />

            {/* Hazard Stripe Borders */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-[repeating-linear-gradient(45deg,#eab308,#eab308_10px,#000_10px,#000_20px)] opacity-60" />
            <div className="absolute bottom-0 inset-x-0 h-1.5 bg-[repeating-linear-gradient(45deg,#eab308,#eab308_10px,#000_10px,#000_20px)] opacity-60" />

            {/* Silhouette of Giant Bio-Containment Vats */}
            <svg
              className="absolute bottom-0 inset-x-0 w-full h-64 text-black/85 opacity-90"
              viewBox="0 0 1000 300"
              preserveAspectRatio="none"
              fill="currentColor"
            >
              {/* Pipes and canisters */}
              <path d="M0,300 L0,180 L40,180 L40,80 L120,80 L120,180 L200,180 L200,300 Z" />
              <path d="M220,300 L220,120 L300,120 L300,300 Z" opacity="0.6" />
              <path d="M700,300 L700,100 L800,100 L800,300 Z" opacity="0.7" />
              <path d="M850,300 L850,160 L920,160 L920,70 L980,70 L980,300 Z" />
            </svg>

            {/* Rising Toxic Bubbles & Spores */}
            {isAnimated && (
              <div className="absolute inset-0 overflow-hidden">
                {[
                  { left: '12%', delay: '0s', dur: '5.2s', size: '6px' },
                  { left: '22%', delay: '1.8s', dur: '4.8s', size: '4px' },
                  { left: '35%', delay: '0.6s', dur: '6.0s', size: '7px' },
                  { left: '65%', delay: '2.2s', dur: '5.0s', size: '5px' },
                  { left: '78%', delay: '1.1s', dur: '4.5s', size: '8px' },
                  { left: '88%', delay: '3.4s', dur: '5.5s', size: '4px' },
                ].map((b, i) => (
                  <div
                    key={i}
                    className="absolute bottom-12 rounded-full border border-emerald-400 bg-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                    style={{
                      left: b.left,
                      width: b.size,
                      height: b.size,
                      animation: `floatUpEmbers ${b.dur} infinite ease-out`,
                      animationDelay: b.delay,
                      '--ember-drift': `${(i % 2 === 0 ? 1 : -1) * (10 + i * 5)}px`,
                    } as React.CSSProperties}
                  />
                ))}
              </div>
            )}

            {/* Biohazard Warning Badge Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500/10 text-9xl font-black select-none pointer-events-none">
              ☣️
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. ASTRO ORBIT (DEEP COSMOS) */}
        {/* ========================================================================= */}
        {locationId === 'astro_orbit' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0412] via-[#10061e] to-[#050109]">
            {/* Deep Cosmic Purple & Crimson Nebulae */}
            <div className="absolute top-10 right-10 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
            <div className="absolute bottom-10 left-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />

            {/* Swirling Astro Warp Portal Center */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[500px] sm:h-[500px] rounded-full border border-rose-500/20 bg-gradient-to-br from-rose-950/30 via-purple-950/20 to-transparent blur-[1px]"
              style={isAnimated ? { animation: 'warpSpin 24s linear infinite' } : undefined}
            >
              <div className="absolute inset-4 rounded-full border border-rose-500/30 border-dashed" />
              <div className="absolute inset-16 rounded-full border border-purple-500/25" />
            </div>

            {/* Twinkling Starfield */}
            <div className="absolute inset-0 overflow-hidden">
              {[
                { top: '15%', left: '12%', size: '2px', delay: '0.2s' },
                { top: '25%', left: '42%', size: '3px', delay: '1.5s' },
                { top: '35%', left: '82%', size: '2px', delay: '0.8s' },
                { top: '60%', left: '18%', size: '2.5px', delay: '2.1s' },
                { top: '75%', left: '68%', size: '3px', delay: '0.5s' },
                { top: '85%', left: '32%', size: '2px', delay: '1.8s' },
                { top: '10%', left: '72%', size: '2.5px', delay: '2.7s' },
                { top: '50%', left: '92%', size: '2px', delay: '1.1s' },
              ].map((s, i) => (
                <div
                  key={i}
                  className="absolute rounded-full bg-white shadow-[0_0_6px_#fff]"
                  style={{
                    top: s.top,
                    left: s.left,
                    width: s.size,
                    height: s.size,
                    animation: isAnimated ? 'starTwinkle 3s infinite ease-in-out' : undefined,
                    animationDelay: s.delay,
                  }}
                />
              ))}
            </div>

            {/* Astro Ring Shield Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-rose-500/10 text-9xl font-black select-none pointer-events-none">
              🪐
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. SPEAKERMAN SOUNDBASE (SOUND ARENA) */}
        {/* ========================================================================= */}
        {locationId === 'speakerman_soundbase' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#14020c] via-[#1c0412] to-[#090106]">
            {/* Neon Concert Glow Centers */}
            <div className="absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-pink-950/50 via-rose-950/25 to-transparent" />
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-pink-600/25 blur-[110px]" />

            {/* Concentric Pulsing Soundwave Rings */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] rounded-full border-2 border-pink-500/30 flex items-center justify-center">
              {isAnimated && (
                <>
                  <div
                    className="absolute inset-0 rounded-full border border-pink-500/40"
                    style={{ animation: 'soundPulse 3s cubic-bezier(0.2, 0.8, 0.2, 1) infinite' }}
                  />
                  <div
                    className="absolute inset-0 rounded-full border border-rose-400/30"
                    style={{
                      animation: 'soundPulse 3s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
                      animationDelay: '1.2s',
                    }}
                  />
                </>
              )}
              <div className="w-1/2 h-1/2 rounded-full border border-pink-500/30 bg-pink-950/20" />
            </div>

            {/* Animated Equalizer Spectrum Bars (Bottom Backdrop) */}
            <div className="absolute bottom-0 inset-x-0 h-40 flex items-end justify-center gap-1.5 px-4 opacity-40">
              {[45, 75, 30, 90, 60, 100, 50, 85, 40, 95, 65, 80, 55, 90, 35, 70].map(
                (h, idx) => (
                  <div
                    key={idx}
                    className="w-2.5 sm:w-3.5 rounded-t-sm bg-gradient-to-t from-pink-600 via-rose-500 to-amber-400 shadow-[0_0_8px_rgba(236,72,153,0.5)] transition-all"
                    style={{
                      height: `${h}%`,
                      animation: isAnimated ? `starTwinkle 1.${(idx % 5) + 3}s infinite alternate` : undefined,
                    }}
                  />
                )
              )}
            </div>

            {/* Speaker Icon Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-pink-500/10 text-9xl font-black select-none pointer-events-none">
              🔊
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 6. TV-MEN VOID DIMENSION */}
        {/* ========================================================================= */}
        {locationId === 'tvmen_void' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#080210] via-[#0f051c] to-[#040108]">
            {/* Ultraviolet Dark Energy Glows */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px]" />
            <div className="absolute bottom-10 inset-x-0 h-64 bg-gradient-to-t from-purple-950/60 to-transparent" />

            {/* Rolling Black Smoke Waves */}
            {isAnimated && (
              <div
                className="absolute inset-0 bg-gradient-to-r from-purple-950/30 via-black/60 to-purple-950/30 mix-blend-color-dodge"
                style={{ animation: 'smokeDrift 16s ease-in-out infinite alternate' }}
              />
            )}

            {/* CRT TV Scanline Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[size:100%_4px] opacity-40 pointer-events-none" />

            {/* Floating Retro CRT TV Screens with glowing faces */}
            <div className="absolute top-16 left-8 sm:left-16 p-2 rounded-xl border border-purple-500/40 bg-zinc-950/80 shadow-[0_0_20px_rgba(168,85,247,0.3)] backdrop-blur-sm">
              <div className="w-16 h-12 rounded bg-purple-950/60 border border-purple-400/40 flex items-center justify-center font-mono font-black text-purple-300 text-sm">
                :3
              </div>
            </div>

            <div className="absolute top-36 right-8 sm:right-20 p-2 rounded-xl border border-purple-500/40 bg-zinc-950/80 shadow-[0_0_20px_rgba(168,85,247,0.3)] backdrop-blur-sm">
              <div className="w-20 h-14 rounded bg-purple-950/60 border border-purple-400/40 flex items-center justify-center font-mono font-black text-purple-300 text-sm">
                &gt;:(
              </div>
            </div>

            <div className="absolute bottom-28 left-1/4 p-2 rounded-xl border border-purple-500/30 bg-zinc-950/70 shadow-[0_0_15px_rgba(168,85,247,0.2)] backdrop-blur-sm hidden sm:block">
              <div className="w-16 h-12 rounded bg-purple-950/50 border border-purple-400/30 flex items-center justify-center font-mono font-black text-purple-300 text-xs">
                [ THX ]
              </div>
            </div>

            {/* CRT Sweeping Scan Bar */}
            {isAnimated && (
              <div
                className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-purple-500/10 to-transparent pointer-events-none"
                style={{ animation: 'crtScan 4s linear infinite' }}
              />
            )}

            {/* TV Screen Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-500/10 text-9xl font-black select-none pointer-events-none">
              📺
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 7. INDUSTRIAL WASTELAND */}
        {/* ========================================================================= */}
        {locationId === 'industrial_wasteland' && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#120a02] via-[#1a0e04] to-[#0a0501]">
            {/* Blast Furnace Glows */}
            <div className="absolute bottom-0 inset-x-0 h-80 bg-gradient-to-t from-amber-950/70 via-yellow-950/25 to-transparent" />
            <div className="absolute bottom-1/4 left-1/3 h-80 w-80 rounded-full bg-yellow-600/15 blur-[100px]" />

            {/* Industrial Machinery Silhouette */}
            <svg
              className="absolute bottom-0 inset-x-0 w-full h-72 text-black/85 opacity-90"
              viewBox="0 0 1000 300"
              preserveAspectRatio="none"
              fill="currentColor"
            >
              {/* Rusted boilers, pipes and cranes */}
              <path d="M0,300 L0,220 L60,220 L60,140 L100,140 L100,220 L180,220 L240,110 L280,110 L300,200 L380,200 L380,300 Z" />
              <path d="M420,300 L420,180 L460,160 L500,180 L500,300 Z" opacity="0.6" />
              <path d="M600,300 L600,90 L680,90 L740,180 L820,180 L820,300 Z" opacity="0.8" />
              <path d="M860,300 L860,170 L940,170 L940,300 Z" />
            </svg>

            {/* Venting Steam Jets */}
            {isAnimated && (
              <div className="absolute bottom-28 left-1/4 w-12 h-24 pointer-events-none">
                <div
                  className="w-full h-full rounded-full bg-gradient-to-t from-zinc-300/40 via-zinc-400/20 to-transparent blur-md"
                  style={{ animation: 'steamVent 3.5s infinite ease-out' }}
                />
              </div>
            )}
            {isAnimated && (
              <div className="absolute bottom-28 right-1/3 w-16 h-28 pointer-events-none">
                <div
                  className="w-full h-full rounded-full bg-gradient-to-t from-amber-200/30 via-zinc-400/20 to-transparent blur-md"
                  style={{ animation: 'steamVent 4.2s infinite ease-out', animationDelay: '1.8s' }}
                />
              </div>
            )}

            {/* Welding Sparks Shower */}
            {isAnimated && (
              <div className="absolute inset-0 overflow-hidden">
                {[
                  { left: '20%', top: '25%', delay: '0s', dur: '1.2s' },
                  { left: '30%', top: '35%', delay: '0.4s', dur: '1.0s' },
                  { left: '70%', top: '30%', delay: '0.8s', dur: '1.4s' },
                  { left: '80%', top: '20%', delay: '0.2s', dur: '1.1s' },
                ].map((s, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-2 rounded-full bg-yellow-300 shadow-[0_0_8px_#fde047]"
                    style={{
                      left: s.left,
                      top: s.top,
                      animation: 'floatUpEmbers 2s infinite linear',
                      animationDelay: s.delay,
                      '--ember-drift': '25px',
                    } as React.CSSProperties}
                  />
                ))}
              </div>
            )}

            {/* Factory Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-yellow-500/10 text-9xl font-black select-none pointer-events-none">
              🏭
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* GLOBAL CINEMATIC CONTRAST VIGNETTE */}
        {/* Ensures all text, chat bubbles, buttons remain 100% crystal clear */}
        {/* ========================================================================= */}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/60 to-zinc-950/80 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.85)_100%)] pointer-events-none" />
      </div>
    );
  }
);

DynamicChatBackground.displayName = 'DynamicChatBackground';
