import React, { useState } from 'react';
import StatusScanner from './components/StatusScanner';
import FixturesNode from './components/FixturesNode';
import StandingsProtocol from './components/StandingsProtocol';
import RulesDatabase from './components/RulesDatabase';
import PlayoffsProtocol from './components/PlayoffsProtocol';
import RulesPanel from './components/RulesPanel';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [teamsStore, setTeamsStore] = useState([]);
  
  return (
    <div className="min-h-screen p-4 sm:p-8 flex flex-col items-center relative">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed top-0 left-0 w-full h-full object-cover z-[-1] opacity-20"
        src="/bg-video.mp4"
      ></video>

      <header className="w-full max-w-6xl mb-8 flex flex-col items-center relative">
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-blue)] to-[var(--color-neon-green)] tracking-tighter mb-2 drop-shadow-[0_0_10px_rgba(0,255,65,0.4)] text-center">
          eFootball PROTOCOL
        </h1>
        <button 
          onClick={() => setShowRules(true)}
          className="sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 mt-4 sm:mt-0 text-[10px] sm:text-xs text-[var(--color-neon-green)] border border-[var(--color-neon-green)] px-3 py-1 hover:bg-[var(--color-neon-green)]/20 transition-colors font-bold tracking-widest bg-black/50"
        >
          [SYS.RULES]
        </button>
      </header>

      <main className="w-full max-w-6xl flex flex-col gap-6">
        <StatusScanner />
        
        {/* Row 1: Standings + Fixtures */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full mt-4">
          <div className="lg:col-span-8 flex flex-col">
            <StandingsProtocol isAdmin={isAdmin} setIsAdmin={setIsAdmin} onTeamsUpdate={setTeamsStore} />
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <FixturesNode isAdmin={isAdmin} />
          </div>
        </div>

        {/* Row 2: Rules + Playoffs — fills the empty space */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-6 w-full">
          <div className="flex flex-col">
            <RulesPanel />
          </div>
          <div className="flex flex-col">
            <PlayoffsProtocol teams={teamsStore} />
          </div>
        </div>

      </main>
      
      <RulesDatabase isOpen={showRules} onClose={() => setShowRules(false)} />
      
      <footer className="w-full max-w-6xl mt-16 pt-8 border-t border-[var(--color-panel-border)]/50 text-center flex flex-col items-center justify-center text-xs text-[var(--color-neon-blue)] opacity-60 font-mono">
        <div className="tracking-[0.2em]">TOURNAMENT_SYSTEM // v1.0.4</div>
      </footer>
    </div>
  );
}

export default App;
