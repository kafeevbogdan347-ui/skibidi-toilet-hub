import React, { useEffect } from 'react';
import { clearBackgroundVideo } from '../utils/videoStorage';

interface BackgroundVideoProps {
  children?: React.ReactNode;
}

/**
 * Atmospheric Sci-Fi Alliance Background Wrapper
 * Video background setting functionality removed as requested.
 */
export const BackgroundVideo: React.FC<BackgroundVideoProps> = ({ children }) => {
  // Clear any previously saved video from indexedDB to keep browser clean
  useEffect(() => {
    clearBackgroundVideo().catch(() => {});
  }, []);

  return (
    <div
      id="app-main-canvas-wrapper"
      className="relative min-h-screen w-full overflow-hidden bg-black text-white"
    >
      {/* Atmospheric animated sci-fi background */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Deep ambient dark gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-black" />

        {/* Tactical Alliance War Room Radial Glows */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-red-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-32 left-1/4 h-80 w-[500px] rounded-full bg-cyan-600/10 blur-[130px] pointer-events-none" />

        {/* Subtle Cyber Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293718_1px,transparent_1px),linear-gradient(to_bottom,#1f293718_1px,transparent_1px)] bg-[size:40px_40px] opacity-70" />

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.85)_100%)]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
    </div>
  );
};
