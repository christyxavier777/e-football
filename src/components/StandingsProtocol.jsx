import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD?.trim() ?? '';

const INITIAL_TEAMS = [
  { id: 1, name: 'Arsenal', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
  { id: 2, name: 'Real Madrid', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
  { id: 3, name: 'Barcelona', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
  { id: 4, name: 'Dortmund', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
  { id: 5, name: 'AC Milan', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
  { id: 6, name: 'Bayern Munich', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
];

const StandingsProtocol = ({ isAdmin, setIsAdmin, onTeamsUpdate }) => {
  const [isScanning, setIsScanning] = useState(true);
  const [teams, setTeams] = useState([]);
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const passwordInputRef = useRef(null);

  useEffect(() => {
    if (onTeamsUpdate) {
      onTeamsUpdate(teams);
    }
  }, [onTeamsUpdate, teams]);

  useEffect(() => {
    if (showAdminPrompt) {
      passwordInputRef.current?.focus();
    }
  }, [showAdminPrompt]);

  const fetchTeams = async () => {
    const { data, error } = await supabase.from('teams').select('*');
    if (error) {
      console.error('Error fetching teams:', error);
      return;
    }

    setTeams(data || []);
  };

  const handleSetupTeams = async () => {
    console.log('Seeding initial teams...');
    const { error } = await supabase.from('teams').insert(INITIAL_TEAMS);
    if (error) {
      console.error('Setup error:', error);
      return;
    }

    fetchTeams();
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsScanning(false);
    }, 50);

    fetchTeams();

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, () => {
        fetchTeams();
      })
      .subscribe();

    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, []);

  const handleStatChange = (id, field, value) => {
    setTeams((prevTeams) =>
      prevTeams.map((team) => {
        if (team.id !== id) {
          return team;
        }

        let parsedValue = parseInt(value, 10);
        if (Number.isNaN(parsedValue)) {
          parsedValue = 0;
        }

        const updatedTeam = { ...team, [field]: parsedValue };
        updatedTeam.played = updatedTeam.wins + updatedTeam.draws + updatedTeam.losses;
        updatedTeam.points = updatedTeam.wins * 3 + updatedTeam.draws;
        return updatedTeam;
      })
    );
  };

  const saveUpdates = async () => {
    console.log('Saving all updates to Supabase...');
    let hasError = false;

    for (const team of teams) {
      const { error } = await supabase
        .from('teams')
        .update({
          wins: team.wins,
          draws: team.draws,
          losses: team.losses,
          gd: team.gd,
          played: team.played,
          points: team.points,
        })
        .eq('id', team.id);

      if (error) {
        console.error(`Error saving team ${team.name}:`, error.message);
        hasError = true;
      }
    }

    if (!hasError) {
      console.log('Database update successful.');
      setIsAdmin(false);
    }
  };

  const closeAdminPrompt = () => {
    setShowAdminPrompt(false);
    setAdminPassword('');
    setAuthError('');
  };

  const handleAdminToggle = () => {
    if (isAdmin) {
      setIsAdmin(false);
      closeAdminPrompt();
      return;
    }

    setAdminPassword('');
    setAuthError('');
    setShowAdminPrompt(true);
  };

  const handleAdminUnlock = (event) => {
    event.preventDefault();

    if (!ADMIN_PASSWORD) {
      setAuthError('ADMIN PASSCODE NOT CONFIGURED');
      return;
    }

    if (adminPassword === ADMIN_PASSWORD) {
      setIsAdmin(true);
      closeAdminPrompt();
      return;
    }

    setAuthError('ACCESS DENIED // INVALID PASSCODE');
  };

  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }

    return (parseInt(b.gd, 10) || 0) - (parseInt(a.gd, 10) || 0);
  });

  return (
    <>
      <div
        className={`relative min-h-[400px] w-full overflow-hidden border border-[var(--color-neon-blue)] bg-[#050505]/95 p-1 font-mono shadow-[0_0_20px_rgba(0,255,255,0.15)] transition-all duration-500 ${isScanning ? 'opacity-0' : 'animate-reveal-scan opacity-100'}`}
      >
        <div className="relative h-full border border-[var(--color-neon-green)] p-4">
          <div className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--color-neon-green)]"></div>
          <div className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--color-neon-green)]"></div>
          <div className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--color-neon-green)]"></div>
          <div className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--color-neon-green)]"></div>

          <div className="relative mb-4 flex items-center justify-between overflow-hidden border-b-2 border-[var(--color-neon-blue)] pb-2">
            <div className="flex items-center gap-4">
              <h3 className="text-[var(--color-neon-blue)] drop-shadow-[0_0_5px_rgba(0,255,255,0.8)] sm:text-lg font-bold uppercase tracking-[0.2em]">
                &gt; GLOBAL_LEADERBOARD
              </h3>
              <div className="flex gap-2">
                {isAdmin && (
                  <>
                    <button
                      onClick={saveUpdates}
                      className="relative z-30 px-3 py-1 text-[10px] font-bold text-[var(--color-neon-blue)] transition-colors hover:bg-[var(--color-neon-blue)]/40 sm:text-xs border border-[var(--color-neon-blue)] bg-[var(--color-neon-blue)]/20"
                    >
                      SAVE UPDATES
                    </button>
                    <button
                      onClick={handleSetupTeams}
                      className="relative z-30 border border-[var(--color-neon-green)] px-2 py-1 text-[10px] text-[var(--color-neon-green)] transition-colors hover:bg-[var(--color-neon-green)]/20 sm:text-xs"
                    >
                      SETUP
                    </button>
                  </>
                )}
                <button
                  onClick={handleAdminToggle}
                  className="relative z-30 border border-red-500 px-2 py-1 text-[10px] text-red-500 transition-colors hover:bg-red-500/20 sm:text-xs"
                >
                  {isAdmin ? 'CANCEL ADMIN' : 'ADMIN: LOCKED'}
                </button>
              </div>
            </div>
            <span className="animate-pulse border border-[var(--color-neon-green)] bg-[var(--color-neon-green)]/10 px-2 py-1 text-[10px] text-[var(--color-neon-green)] sm:text-xs">
              SYS.ACTIVE
            </span>
          </div>

          <div className="relative z-10 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="border-b border-[var(--color-neon-blue)] bg-[var(--color-neon-blue)]/5 text-[10px] uppercase text-[var(--color-neon-green)] sm:text-xs">
                <tr className="tracking-wider">
                  <th className="px-2 py-3 text-center sm:px-3">POS</th>
                  <th className="px-2 py-3 sm:px-3">CLUBS</th>
                  <th className="px-1 py-3 text-center sm:px-2" title="Matches Played">
                    MP
                  </th>
                  <th className="px-1 py-3 text-center sm:px-2" title="Wins">
                    W
                  </th>
                  <th className="px-1 py-3 text-center sm:px-2" title="Draws">
                    D
                  </th>
                  <th className="px-1 py-3 text-center sm:px-2" title="Losses">
                    L
                  </th>
                  <th className="px-1 py-3 text-center sm:px-2" title="Goal Difference">
                    GD
                  </th>
                  <th className="px-2 py-3 text-center font-bold text-[var(--color-neon-blue)] sm:px-3">
                    PTS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-neon-blue)]/20">
                {sortedTeams.map((team, index) => (
                  <tr
                    key={team.name}
                    className={`group transition-colors hover:bg-[var(--color-neon-blue)]/10 ${index === 0 ? 'bg-[var(--color-neon-green)]/5 text-[var(--color-neon-green)]' : 'text-gray-300'}`}
                  >
                    <td className="px-2 py-3 text-center font-bold sm:px-3">
                      {index + 1 < 10 ? `[0${index + 1}]` : `[${index + 1}]`}
                    </td>
                    <td className="flex items-center px-2 py-3 font-bold tracking-wide sm:px-3">
                      <span className="mr-2 text-[var(--color-neon-blue)] opacity-70 transition-colors group-hover:text-[var(--color-neon-green)] group-hover:opacity-100">
                        &gt;
                      </span>
                      {team.name.toUpperCase()}
                    </td>
                    <td className="px-1 py-3 text-center opacity-80 sm:px-2">{team.played}</td>
                    <td className="px-1 py-3 text-center opacity-80 sm:px-2">
                      {isAdmin ? (
                        <input
                          type="number"
                          className="w-12 border border-[var(--color-neon-blue)] bg-transparent text-center text-white"
                          value={team.wins}
                          onChange={(event) => handleStatChange(team.id, 'wins', event.target.value)}
                        />
                      ) : (
                        team.wins
                      )}
                    </td>
                    <td className="px-1 py-3 text-center opacity-80 sm:px-2">
                      {isAdmin ? (
                        <input
                          type="number"
                          className="w-12 border border-[var(--color-neon-blue)] bg-transparent text-center text-white"
                          value={team.draws}
                          onChange={(event) => handleStatChange(team.id, 'draws', event.target.value)}
                        />
                      ) : (
                        team.draws
                      )}
                    </td>
                    <td className="px-1 py-3 text-center opacity-80 sm:px-2">
                      {isAdmin ? (
                        <input
                          type="number"
                          className="w-12 border border-[var(--color-neon-blue)] bg-transparent text-center text-white"
                          value={team.losses}
                          onChange={(event) => handleStatChange(team.id, 'losses', event.target.value)}
                        />
                      ) : (
                        team.losses
                      )}
                    </td>
                    <td
                      className={`px-1 py-3 text-center font-bold sm:px-2 ${team.gd > 0 ? 'text-[var(--color-neon-green)]' : team.gd < 0 ? 'text-red-400' : ''}`}
                    >
                      {isAdmin ? (
                        <input
                          type="number"
                          className="w-12 border border-[var(--color-neon-blue)] bg-transparent text-center text-white"
                          value={team.gd}
                          onChange={(event) => handleStatChange(team.id, 'gd', event.target.value)}
                        />
                      ) : team.gd > 0 ? (
                        `+${team.gd}`
                      ) : (
                        team.gd
                      )}
                    </td>
                    <td className="px-2 py-3 text-center text-base font-bold text-[var(--color-neon-blue)] drop-shadow-[0_0_3px_currentColor] group-hover:text-[var(--color-neon-green)] sm:px-3 sm:text-lg">
                      {team.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-10 bg-gradient-to-b from-transparent via-[var(--color-neon-blue)]/10 to-transparent animate-scan"></div>
        </div>
      </div>

      {showAdminPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md border border-[var(--color-neon-blue)] bg-[#050505] p-5 font-mono shadow-[0_0_30px_rgba(0,255,255,0.2)] sm:p-6 animate-reveal-scan">
            <div className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--color-neon-green)]"></div>
            <div className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--color-neon-green)]"></div>
            <div className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--color-neon-green)]"></div>
            <div className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--color-neon-green)]"></div>

            <div className="mb-5 flex items-center justify-between gap-4 border-b border-[var(--color-neon-blue)] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--color-neon-green)] opacity-70 sm:text-xs">
                  Secure Channel
                </p>
                <h4 className="text-lg font-bold uppercase tracking-[0.18em] text-[var(--color-neon-blue)] sm:text-xl">
                  &gt; ADMIN_AUTH.EXE
                </h4>
              </div>
              <button
                type="button"
                onClick={closeAdminPrompt}
                className="border border-[var(--color-neon-green)] px-3 py-1 text-[10px] font-bold text-[var(--color-neon-green)] transition-colors hover:bg-[var(--color-neon-green)]/20 sm:text-xs"
              >
                [X] ABORT
              </button>
            </div>

            <form onSubmit={handleAdminUnlock} className="space-y-4">
              <p className="text-sm leading-relaxed text-gray-300">
                Enter the admin passcode to unlock standings edits and fixture controls.
              </p>

              <label className="block space-y-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--color-neon-green)]">
                  Passcode
                </span>
                <input
                  ref={passwordInputRef}
                  type="password"
                  value={adminPassword}
                  onChange={(event) => {
                    setAdminPassword(event.target.value);
                    if (authError) {
                      setAuthError('');
                    }
                  }}
                  className="w-full border border-[var(--color-neon-blue)] bg-black/60 px-3 py-3 text-sm text-white outline-none transition-colors focus:border-[var(--color-neon-green)] focus:shadow-[0_0_14px_rgba(0,255,65,0.2)]"
                  placeholder="ENTER ADMIN PASSCODE"
                  autoComplete="current-password"
                />
              </label>

              {authError && (
                <div className="border border-red-500/60 bg-red-500/10 px-3 py-2 text-xs uppercase tracking-[0.14em] text-red-300">
                  {authError}
                </div>
              )}

              {!ADMIN_PASSWORD && (
                <div className="border border-yellow-500/40 bg-yellow-500/10 px-3 py-2 text-xs uppercase tracking-[0.12em] text-yellow-200">
                  Set VITE_ADMIN_PASSWORD in .env.local to enable the admin lock.
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-neon-blue)] opacity-60">
                  Auth status: locked
                </span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeAdminPrompt}
                    className="border border-gray-500 px-3 py-2 text-[10px] font-bold text-gray-300 transition-colors hover:bg-white/5 sm:text-xs"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="border border-[var(--color-neon-blue)] bg-[var(--color-neon-blue)]/15 px-4 py-2 text-[10px] font-bold text-[var(--color-neon-blue)] transition-colors hover:bg-[var(--color-neon-blue)]/30 sm:text-xs"
                  >
                    AUTHENTICATE
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default StandingsProtocol;
