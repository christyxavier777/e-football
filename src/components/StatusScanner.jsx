import React from 'react';

const StatusScanner = () => {
  return (
    <div className="relative w-full max-w-4xl mx-auto mb-8 border border-[var(--color-neon-green)] bg-[var(--color-panel-bg)]/50 p-4 rounded-sm overflow-hidden shadow-[0_0_15px_rgba(0,255,65,0.2)]">
      {/* Scanning Line overlay */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <div className="w-full h-1 bg-[var(--color-neon-blue)] opacity-50 shadow-[0_0_10px_var(--color-neon-blue)] animate-scan"></div>
      </div>
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-[var(--color-neon-green)] rounded-full animate-pulse-fast shadow-[0_0_8px_var(--color-neon-green)]"></div>
          <h2 className="text-[var(--color-neon-green)] font-bold tracking-widest uppercase text-xl sm:text-2xl drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">
            Status: Active
          </h2>
        </div>
        <div className="text-[var(--color-neon-blue)] text-xs sm:text-sm tracking-widest hidden sm:block opacity-70">
          SYS.SCAN.ONLINE // {new Date().toLocaleDateString().replace(/\//g, '.')}
        </div>
      </div>
    </div>
  );
};

export default StatusScanner;
