import React, { useState, useEffect } from 'react';
import allFixtures from '../data/fullFixtures.json';
import { supabase } from '../lib/supabaseClient';

const FixturesNode = ({ isAdmin }) => {
  const [fixtures, setFixtures] = useState(allFixtures);
  const [currentRound, setCurrentRound] = useState(1);

  const fetchFixtureStatuses = async () => {
    const { data, error } = await supabase.from('fixtures').select('*');
    if (error) {
      console.error('Error fetching fixtures:', error.message);
      return;
    }
    if (data && data.length > 0) {
      // Merge Supabase statuses into our local fixture data
      const statusMap = {};
      data.forEach(row => { statusMap[row.id] = row.status; });
      setFixtures(allFixtures.map(f => ({
        ...f,
        status: statusMap[f.id] || f.status
      })));
    }
  };

  const seedFixtures = async () => {
    // Seed all 30 fixtures into Supabase if the table is empty
    const rows = allFixtures.map(f => ({ id: f.id, status: 'UPCOMING' }));
    const { error } = await supabase.from('fixtures').upsert(rows, { onConflict: 'id' });
    if (error) console.error('Seed fixtures error:', error.message);
    else console.log('Fixtures seeded ✅');
  };

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.from('fixtures').select('*');
      if (!data || data.length === 0) {
        await seedFixtures();
      }
      await fetchFixtureStatuses();
    };
    init();

    // Realtime subscription for fixture changes
    const channel = supabase
      .channel('fixtures-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fixtures' },
        () => {
          fetchFixtureStatuses();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleToggleStatus = async (id) => {
    if (!isAdmin) return;

    const match = fixtures.find(f => f.id === id);
    const newStatus = match.status === 'COMPLETED' ? 'UPCOMING' : 'COMPLETED';

    // Optimistic local update
    setFixtures(prev => prev.map(f =>
      f.id === id ? { ...f, status: newStatus } : f
    ));

    // Push to Supabase
    const { error } = await supabase
      .from('fixtures')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error('Fixture update failed ❌:', error.message);
    } else {
      console.log(`Fixture ${id} → ${newStatus} ✅`);
    }
  };

  const nextRound = () => currentRound < 10 && setCurrentRound(r => r + 1);
  const prevRound = () => currentRound > 1 && setCurrentRound(r => r - 1);

  const currentFixtures = fixtures.filter(f => f.round === currentRound);

  return (
    <div className="border border-[var(--color-panel-border)] bg-[var(--color-panel-bg)]/80 p-4 rounded-sm shadow-lg w-full relative group transition-all duration-300 hover:border-[var(--color-neon-blue)] flex flex-col h-full min-h-[400px]">
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>

      <div className="border-b border-[var(--color-panel-border)] pb-2 mb-4 flex justify-between items-center group-hover:border-[var(--color-neon-blue)]/50 transition-colors">
        <h3 className="text-[var(--color-neon-blue)] font-bold tracking-widest uppercase">
          &gt; FIXTURES_NODE
        </h3>
        <span className="text-[10px] text-[var(--color-neon-blue)] opacity-50">SYNC: CLOUD</span>
      </div>

      <div className="flex justify-between items-center mb-6 px-2">
        <button 
          onClick={prevRound}
          disabled={currentRound === 1}
          className="text-[var(--color-neon-blue)] hover:text-[var(--color-neon-green)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-sm tracking-wider"
        >
          &lt;&lt; PREV
        </button>
        <span className="text-[var(--color-neon-green)] font-bold tracking-widest text-sm drop-shadow-[0_0_3px_currentColor]">
          ROUND {currentRound} / 10
        </span>
        <button 
          onClick={nextRound}
          disabled={currentRound === 10}
          className="text-[var(--color-neon-blue)] hover:text-[var(--color-neon-green)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-sm tracking-wider"
        >
          NEXT &gt;&gt;
        </button>
      </div>

      <div className="space-y-4 flex-1">
        {currentFixtures.map((match) => {
          const isCompleted = match.status === 'COMPLETED';
          return (
            <div 
              key={match.id} 
              onClick={() => handleToggleStatus(match.id)}
              className={`flex items-center justify-between p-3 text-sm sm:text-base border ${isAdmin ? 'cursor-pointer hover:border-[var(--color-neon-green)]' : 'cursor-default border-transparent'} bg-black/40 hover:bg-black/60 transition-colors group/item relative overflow-hidden`}
            >
              {isCompleted && (
                <div className="absolute inset-0 bg-[var(--color-neon-green)]/10 pointer-events-none"></div>
              )}
              
              <div className={`flex-1 text-right ${isCompleted ? 'text-[var(--color-neon-green)] font-bold' : 'text-gray-300 group-hover/item:text-white'} transition-colors`}>
                {match.p1}
              </div>
              
              <div className={`px-4 font-bold text-xs opacity-80 ${isCompleted ? 'text-[var(--color-neon-green)]' : 'text-[var(--color-neon-blue)]'}`}>
                VS
              </div>
              
              <div className={`flex-1 text-left ${isCompleted ? 'text-[var(--color-neon-green)] font-bold' : 'text-gray-300 group-hover/item:text-white'} transition-colors`}>
                {match.p2}
              </div>
              
              <div className="flex flex-col items-end w-20">
                <span className={`text-[10px] sm:text-xs ${isCompleted ? 'text-[var(--color-neon-green)]' : 'text-[var(--color-neon-blue)]'}`}>
                  {match.time}
                </span>
                <span className={`text-[8px] sm:text-[10px] font-bold tracking-widest ${isCompleted ? 'text-[var(--color-neon-green)]' : 'text-gray-500'}`}>
                  {match.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {isAdmin && (
        <div className="mt-4 text-[10px] text-center text-gray-400 opacity-70 italic">
          Admin Mode: Click a match to mark as completed.
        </div>
      )}
    </div>
  );
};

export default FixturesNode;
