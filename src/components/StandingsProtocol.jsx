import React, { useState, useEffect } from 'react';
import teamsData from '../data/teams.json';
import { supabase } from '../lib/supabaseClient';

const StandingsProtocol = ({ isAdmin, setIsAdmin, onTeamsUpdate }) => {
  const [isScanning, setIsScanning] = useState(true);
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    if (onTeamsUpdate) {
      onTeamsUpdate(teams);
    }
  }, [teams]);

  const fetchTeams = async () => {
    let { data, error } = await supabase.from('teams').select('*');
    if (error) {
      console.error('Error fetching teams:', error);
      return;
    }
    
    setTeams(data || []);
  };

  const handleSetupTeams = async () => {
    const initialTeams = [
      { id: 1, name: 'Arsenal', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 2, name: 'Real Madrid', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 3, name: 'Barcelona', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 4, name: 'Dortmund', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 5, name: 'AC Milan', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 6, name: 'Bayern Munich', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 }
    ];
    
    console.log('Seeding initial teams...');
    const { error } = await supabase.from('teams').insert(initialTeams);
    if (error) console.error('Setup Error:', error);
    else fetchTeams();
  };

  useEffect(() => {
    // "Scan" the table onto the screen when page opens
    const timer = setTimeout(() => {
      setIsScanning(false);
    }, 50);

    fetchTeams();

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        (payload) => {
          fetchTeams();
        }
      )
      .subscribe();
    
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, []);

  const handleStatChange = (id, field, value) => {
    setTeams(prevTeams => prevTeams.map(team => {
      if (team.id === id) {
        let val = parseInt(value);
        if (isNaN(val)) val = 0;
        if (field === 'gd' && value === '-') return { ...team, [field]: value };
        
        const updatedTeam = { ...team, [field]: val };
        updatedTeam.played = updatedTeam.wins + updatedTeam.draws + updatedTeam.losses;
        updatedTeam.points = updatedTeam.wins * 3 + updatedTeam.draws;
        
        return updatedTeam;
      }
      return team;
    }));
  };

  const saveUpdates = async () => {
    console.log('Saving all updates to Supabase...');
    let hasError = false;
    
    // We update each team one by one based on current local state
    for (const team of teams) {
      const { error } = await supabase
        .from('teams')
        .update({
          wins: team.wins,
          draws: team.draws,
          losses: team.losses,
          gd: team.gd,
          played: team.played,
          points: team.points
        })
        .eq('id', team.id);
        
      if (error) {
        console.error(`Error saving team ${team.name} ❌:`, error.message);
        hasError = true;
      }
    }
    
    if (!hasError) {
      console.log('Database Update Successful ✅');
      setIsAdmin(false); // Auto-close admin mode on success
    }
  };

  // Sort teams by points then GD
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = parseInt(a.gd) || 0;
    const gdB = parseInt(b.gd) || 0;
    return gdB - gdA;
  });

  return (
    <div className={`relative overflow-hidden border border-[var(--color-neon-blue)] bg-[#050505]/95 p-1 min-h-[400px] shadow-[0_0_20px_rgba(0,255,255,0.15)] w-full transition-all duration-500 font-mono ${isScanning ? 'opacity-0' : 'opacity-100 animate-reveal-scan'}`}>
      
      {/* Container to handle the scanning effect */}
      <div className="border border-[var(--color-neon-green)] p-4 relative h-full">
        {/* Decorative corners */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[var(--color-neon-green)]"></div>

        <div className="border-b-2 border-[var(--color-neon-blue)] pb-2 mb-4 flex justify-between items-center relative overflow-hidden">
          <div className="flex items-center gap-4">
            <h3 className="text-[var(--color-neon-blue)] font-bold tracking-[0.2em] uppercase sm:text-lg drop-shadow-[0_0_5px_rgba(0,255,255,0.8)]">
              &gt; GLOBAL_LEADERBOARD
            </h3>
            <div className="flex gap-2">
              {isAdmin && (
                <>
                  <button 
                    onClick={saveUpdates}
                    className="text-[10px] sm:text-xs text-[var(--color-neon-blue)] bg-[var(--color-neon-blue)]/20 border border-[var(--color-neon-blue)] px-3 py-1 hover:bg-[var(--color-neon-blue)]/40 transition-colors z-30 relative font-bold"
                  >
                    💾 SAVE UPDATES
                  </button>
                  <button 
                    onClick={handleSetupTeams}
                    className="text-[10px] sm:text-xs text-[var(--color-neon-green)] border border-[var(--color-neon-green)] px-2 py-1 hover:bg-[var(--color-neon-green)]/20 transition-colors z-30 relative"
                  >
                    ⚙️ SETUP
                  </button>
                </>
              )}
              <button 
                onClick={() => setIsAdmin(!isAdmin)}
                className="text-[10px] sm:text-xs text-red-500 border border-red-500 px-2 py-1 hover:bg-red-500/20 transition-colors z-30 relative"
              >
                {isAdmin ? '❌ CANCEL' : '🔒 ADMIN: OFF'}
              </button>
            </div>
          </div>
          <span className="text-[10px] sm:text-xs text-[var(--color-neon-green)] animate-pulse border border-[var(--color-neon-green)] px-2 py-1 bg-[var(--color-neon-green)]/10">
            SYS.ACTIVE
          </span>
        </div>

        <div className="overflow-x-auto relative z-10">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-[10px] sm:text-xs text-[var(--color-neon-green)] uppercase bg-[var(--color-neon-blue)]/5 border-b border-[var(--color-neon-blue)]">
              <tr className="tracking-wider">
                <th className="px-2 sm:px-3 py-3 text-center">POS</th>
                <th className="px-2 sm:px-3 py-3">CLUBS</th>
                <th className="px-1 sm:px-2 py-3 text-center" title="Matches Played">MP</th>
                <th className="px-1 sm:px-2 py-3 text-center" title="Wins">W</th>
                <th className="px-1 sm:px-2 py-3 text-center" title="Draws">D</th>
                <th className="px-1 sm:px-2 py-3 text-center" title="Losses">L</th>
                <th className="px-1 sm:px-2 py-3 text-center" title="Goal Difference">GD</th>
                <th className="px-2 sm:px-3 py-3 text-center text-[var(--color-neon-blue)] font-bold">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-neon-blue)]/20">
              {sortedTeams.map((team, index) => (
                <tr 
                  key={team.name} 
                  className={`hover:bg-[var(--color-neon-blue)]/10 transition-colors group ${index === 0 ? 'text-[var(--color-neon-green)] bg-[var(--color-neon-green)]/5' : 'text-gray-300'}`}
                >
                  <td className="px-2 sm:px-3 py-3 text-center font-bold">
                    {index + 1 < 10 ? `[0${index + 1}]` : `[${index + 1}]`}
                  </td>
                  <td className="px-2 sm:px-3 py-3 font-bold tracking-wide flex items-center">
                    <span className="mr-2 text-[var(--color-neon-blue)] group-hover:text-[var(--color-neon-green)] transition-colors opacity-70 group-hover:opacity-100">&gt;</span>
                    {team.name.toUpperCase()}
                  </td>
                  <td className="px-1 sm:px-2 py-3 text-center opacity-80">{team.played}</td>
                  <td className="px-1 sm:px-2 py-3 text-center opacity-80">
                    {isAdmin ? <input type="number" className="w-12 bg-transparent border border-[var(--color-neon-blue)] text-center text-white" value={team.wins} onChange={(e) => handleStatChange(team.id, 'wins', e.target.value)} /> : team.wins}
                  </td>
                  <td className="px-1 sm:px-2 py-3 text-center opacity-80">
                    {isAdmin ? <input type="number" className="w-12 bg-transparent border border-[var(--color-neon-blue)] text-center text-white" value={team.draws} onChange={(e) => handleStatChange(team.id, 'draws', e.target.value)} /> : team.draws}
                  </td>
                  <td className="px-1 sm:px-2 py-3 text-center opacity-80">
                    {isAdmin ? <input type="number" className="w-12 bg-transparent border border-[var(--color-neon-blue)] text-center text-white" value={team.losses} onChange={(e) => handleStatChange(team.id, 'losses', e.target.value)} /> : team.losses}
                  </td>
                  <td className={`px-1 sm:px-2 py-3 text-center font-bold ${team.gd > 0 ? 'text-[var(--color-neon-green)]' : team.gd < 0 ? 'text-red-400' : ''}`}>
                    {isAdmin ? <input type="number" className="w-12 bg-transparent border border-[var(--color-neon-blue)] text-center text-white" value={team.gd} onChange={(e) => handleStatChange(team.id, 'gd', e.target.value)} /> : (team.gd > 0 ? `+${team.gd}` : team.gd)}
                  </td>
                  <td className="px-2 sm:px-3 py-3 text-center font-bold text-base sm:text-lg text-[var(--color-neon-blue)] group-hover:text-[var(--color-neon-green)] drop-shadow-[0_0_3px_currentColor]">
                    {team.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Animated scanning line that moves across the table continuously */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-transparent via-[var(--color-neon-blue)]/10 to-transparent pointer-events-none animate-scan z-20"></div>

      </div>
    </div>
  );
};

export default StandingsProtocol;
