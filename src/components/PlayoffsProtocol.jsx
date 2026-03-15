import React from 'react';

const PlayoffsProtocol = ({ teams }) => {
  if (!teams || teams.length === 0) return null;

  // Sort teams by points then GD
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = parseInt(a.gd) || 0;
    const gdB = parseInt(b.gd) || 0;
    return gdB - gdA;
  });

  const top4 = sortedTeams.slice(0, 4);
  const totalPlayed = teams.reduce((acc, curr) => acc + (curr.played || 0), 0);
  
  // 6 teams playing 10 games each = 60 total played for the league to be finished
  const isFinished = totalPlayed >= 60;

  // Seed 1 vs Seed 4
  const match1 = { p1: top4[0], p2: top4[3] };
  // Seed 2 vs Seed 3
  const match2 = { p1: top4[1], p2: top4[2] };

  // Helper to render team name or placeholder
  const renderTeam = (team, seed) => {
    if (team) {
      return (
        <div className="flex justify-between items-center w-full">
          <span className="text-[10px] text-gray-500 mr-2">[S{seed}]</span>
          <span className="font-bold text-[var(--color-neon-blue)] group-hover:text-[var(--color-neon-green)] transition-colors truncate">
            {team.name.toUpperCase()}
          </span>
        </div>
      );
    }
    return <span className="text-gray-600 italic">TBD</span>;
  };

  return (
    <div className="border border-[var(--color-panel-border)] bg-[var(--color-panel-bg)]/80 p-4 rounded-sm shadow-lg w-full relative group transition-all duration-300 hover:border-[var(--color-neon-green)]">
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>

      <div className="border-b border-[var(--color-panel-border)] pb-2 mb-4 flex justify-between items-center group-hover:border-[var(--color-neon-green)]/50 transition-colors">
        <h3 className="text-[var(--color-neon-green)] font-bold tracking-widest uppercase flex items-center gap-2">
          &gt; PLAYOFFS_PROTOCOL
        </h3>
        <span className={`text-[10px] sm:text-xs px-2 py-1 border ${isFinished ? 'border-[var(--color-neon-green)] text-[var(--color-neon-green)] bg-[var(--color-neon-green)]/10 animate-pulse' : 'border-orange-500 text-orange-500'}`}>
          {isFinished ? 'LOCKED' : 'PROJECTIONS'}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 py-4 md:flex-row md:items-center md:justify-between md:gap-4 lg:gap-6">
        
        {/* SEMI 1 */}
        <div className="flex flex-col w-full md:w-64 space-y-2">
          <div className="text-center text-[10px] text-gray-400 mb-2">SEMI-FINAL ALPHA</div>
          <div className="border border-[var(--color-panel-border)] bg-black/60 p-3 flex flex-col gap-3 relative group/match hover:border-[var(--color-neon-blue)] transition-colors">
            <div className="flex justify-between items-center border-b border-gray-800 pb-2">
              {renderTeam(match1.p1, 1)}
            </div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-2 text-[10px] text-[var(--color-neon-green)] font-bold z-10">VS</div>
            <div className="flex justify-between items-center pt-1">
              {renderTeam(match1.p2, 4)}
            </div>
          </div>
        </div>

        {/* CONNECTORS (Desktop) */}
        <div className="hidden md:flex flex-col justify-center items-center opacity-50">
          <div className="w-4 lg:w-6 border-t-2 border-[var(--color-panel-border)] group-hover:border-[var(--color-neon-blue)] transition-colors"></div>
        </div>

        {/* SEMI 2 */}
        <div className="flex flex-col w-full md:w-64 space-y-2">
          <div className="text-center text-[10px] text-gray-400 mb-2">SEMI-FINAL BETA</div>
          <div className="border border-[var(--color-panel-border)] bg-black/60 p-3 flex flex-col gap-3 relative group/match hover:border-[var(--color-neon-blue)] transition-colors">
            <div className="flex justify-between items-center border-b border-gray-800 pb-2">
              {renderTeam(match2.p1, 2)}
            </div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-2 text-[10px] text-[var(--color-neon-green)] font-bold z-10">VS</div>
            <div className="flex justify-between items-center pt-1">
              {renderTeam(match2.p2, 3)}
            </div>
          </div>
        </div>
        
      </div>
      
      {!isFinished && (
        <div className="mt-2 text-center text-[10px] text-orange-500/80 italic">
          * Bracket shows projected seedings based on current standings. Locks at Round 10.
        </div>
      )}
    </div>
  );
};

export default PlayoffsProtocol;
