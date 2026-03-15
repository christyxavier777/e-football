import React, { useCallback, useEffect, useRef, useState } from 'react';
import allFixtures from '../data/fullFixtures.json';
import { supabase } from '../lib/supabaseClient';

const TOTAL_ROUNDS = Math.max(...allFixtures.map((fixture) => fixture.round));

const isRoundCompleted = (round, sourceFixtures) => {
  const roundFixtures = sourceFixtures.filter((fixture) => fixture.round === round);
  return roundFixtures.length > 0 && roundFixtures.every((fixture) => fixture.status === 'COMPLETED');
};

const getNextPendingRound = (sourceFixtures) => {
  for (let round = 1; round <= TOTAL_ROUNDS; round += 1) {
    if (!isRoundCompleted(round, sourceFixtures)) {
      return round;
    }
  }

  return TOTAL_ROUNDS;
};

const FixturesNode = ({ isAdmin }) => {
  const [fixtures, setFixtures] = useState(allFixtures);
  const [currentRound, setCurrentRound] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasInitializedRoundRef = useRef(false);

  const fetchFixtureStatuses = useCallback(async () => {
    const { data, error } = await supabase.from('fixtures').select('*');
    if (error) {
      console.error('Error fetching fixtures:', error.message);
      if (!hasInitializedRoundRef.current) {
        setCurrentRound(1);
        hasInitializedRoundRef.current = true;
      }
      setIsHydrated(true);
      return;
    }

    if (data && data.length > 0) {
      const statusMap = {};
      data.forEach((row) => {
        statusMap[row.id] = row.status;
      });

      const mergedFixtures = allFixtures.map((fixture) => ({
        ...fixture,
        status: statusMap[fixture.id] || fixture.status,
      }));

      setFixtures(mergedFixtures);

      if (!hasInitializedRoundRef.current) {
        setCurrentRound(getNextPendingRound(mergedFixtures));
        hasInitializedRoundRef.current = true;
      }

      setIsHydrated(true);
      return;
    }

    if (!hasInitializedRoundRef.current) {
      setCurrentRound(1);
      hasInitializedRoundRef.current = true;
    }

    setIsHydrated(true);
  }, []);

  const seedFixtures = useCallback(async () => {
    const rows = allFixtures.map((fixture) => ({ id: fixture.id, status: 'UPCOMING' }));
    const { error } = await supabase.from('fixtures').upsert(rows, { onConflict: 'id' });
    if (error) {
      console.error('Seed fixtures error:', error.message);
      return;
    }

    console.log('Fixtures seeded.');
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.from('fixtures').select('*');
      if (!data || data.length === 0) {
        await seedFixtures();
      }

      await fetchFixtureStatuses();
    };

    void init();

    const channel = supabase
      .channel('fixtures-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fixtures' }, () => {
        void fetchFixtureStatuses();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchFixtureStatuses, seedFixtures]);

  const handleToggleStatus = async (id) => {
    if (!isAdmin) return;

    const match = fixtures.find((fixture) => fixture.id === id);
    if (!match) return;

    const newStatus = match.status === 'COMPLETED' ? 'UPCOMING' : 'COMPLETED';
    const updatedFixtures = fixtures.map((fixture) =>
      fixture.id === id ? { ...fixture, status: newStatus } : fixture
    );

    setFixtures(updatedFixtures);

    if (newStatus === 'COMPLETED' && currentRound !== null && isRoundCompleted(currentRound, updatedFixtures)) {
      setCurrentRound(getNextPendingRound(updatedFixtures));
    }

    const { error } = await supabase.from('fixtures').update({ status: newStatus }).eq('id', id);

    if (error) {
      console.error('Fixture update failed:', error.message);
      return;
    }

    console.log(`Fixture ${id} -> ${newStatus}`);
  };

  const nextRound = () => currentRound < TOTAL_ROUNDS && setCurrentRound((round) => round + 1);
  const prevRound = () => currentRound > 1 && setCurrentRound((round) => round - 1);

  const currentFixtures = currentRound === null ? [] : fixtures.filter((fixture) => fixture.round === currentRound);
  const currentRoundCompleted = currentRound === null ? false : isRoundCompleted(currentRound, fixtures);

  return (
    <div className="border border-[var(--color-panel-border)] bg-[var(--color-panel-bg)]/80 p-4 rounded-sm shadow-lg w-full relative group transition-all duration-300 hover:border-[var(--color-neon-blue)] flex flex-col h-full min-h-[400px]">
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[var(--color-neon-blue)] opacity-50 group-hover:opacity-100 transition-opacity"></div>

      <div className="border-b border-[var(--color-panel-border)] pb-2 mb-4 flex justify-between items-center group-hover:border-[var(--color-neon-blue)]/50 transition-colors">
        <h3 className="text-[var(--color-neon-blue)] font-bold tracking-widest uppercase">
          &gt; FIXTURES_NODE
        </h3>
        <span className="text-[10px] text-[var(--color-neon-blue)] opacity-50">
          {isHydrated ? 'SYNC: CLOUD' : 'SYNC: INIT'}
        </span>
      </div>

      <div className="flex justify-between items-center mb-6 px-2">
        <button
          onClick={prevRound}
          disabled={!isHydrated || currentRound === 1}
          className="text-[var(--color-neon-blue)] hover:text-[var(--color-neon-green)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-sm tracking-wider"
        >
          &lt;&lt; PREV
        </button>

        <div className="flex flex-col items-center gap-2">
          <span className="text-[var(--color-neon-green)] font-bold tracking-widest text-sm drop-shadow-[0_0_3px_currentColor]">
            {isHydrated && currentRound !== null ? `ROUND ${currentRound} / ${TOTAL_ROUNDS}` : 'SYNCING ROUNDS'}
          </span>
          <span
            className={`border px-2 py-1 text-[9px] font-bold tracking-[0.2em] ${!isHydrated ? 'border-[var(--color-neon-blue)]/60 text-[var(--color-neon-blue)]' : currentRoundCompleted ? 'border-[var(--color-neon-green)] bg-[var(--color-neon-green)]/10 text-[var(--color-neon-green)]' : 'border-orange-500/70 text-orange-400'}`}
          >
            {!isHydrated ? 'LOADING' : currentRoundCompleted ? 'COMPLETED' : 'PENDING'}
          </span>
        </div>

        <button
          onClick={nextRound}
          disabled={!isHydrated || currentRound === TOTAL_ROUNDS}
          className="text-[var(--color-neon-blue)] hover:text-[var(--color-neon-green)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-sm tracking-wider"
        >
          NEXT &gt;&gt;
        </button>
      </div>

      <div className="space-y-4 flex-1">
        {!isHydrated && (
          <div className="flex h-full min-h-[220px] items-center justify-center border border-[var(--color-panel-border)] bg-black/30 text-[11px] uppercase tracking-[0.18em] text-[var(--color-neon-blue)]/70">
            Syncing fixture rounds...
          </div>
        )}

        {isHydrated &&
          currentFixtures.map((match) => {
            const isCompleted = match.status === 'COMPLETED';

            return (
              <div
                key={match.id}
                onClick={() => handleToggleStatus(match.id)}
                className={`flex items-center justify-between p-3 text-sm sm:text-base border ${isAdmin ? 'cursor-pointer hover:border-[var(--color-neon-green)]' : 'cursor-default border-transparent'} bg-black/40 hover:bg-black/60 transition-colors group/item relative overflow-hidden`}
              >
                {isCompleted && <div className="absolute inset-0 bg-[var(--color-neon-green)]/10 pointer-events-none"></div>}

                <div
                  className={`flex-1 text-right ${isCompleted ? 'text-[var(--color-neon-green)] font-bold' : 'text-gray-300 group-hover/item:text-white'} transition-colors`}
                >
                  {match.p1}
                </div>

                <div
                  className={`px-4 font-bold text-xs opacity-80 ${isCompleted ? 'text-[var(--color-neon-green)]' : 'text-[var(--color-neon-blue)]'}`}
                >
                  VS
                </div>

                <div
                  className={`flex-1 text-left ${isCompleted ? 'text-[var(--color-neon-green)] font-bold' : 'text-gray-300 group-hover/item:text-white'} transition-colors`}
                >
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
