import React from 'react';

const RulesDatabase = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const rules = [
    "10 minute matches",
    "Player form: Excellent",
    "After each match, upload the score screenshot in the group text",
    "Opponent must react with ✅ to confirm the result",
    "Top 4 in the table will qualify for the Playoffs",
    "No ducking matches. Don’t disappear when it’s time to play.",
    "If the match disconnects before halftime, replay the game.",
    "If it disconnects after halftime, players can mutually decide to replay or keep the score.",
    "No rage quitting. Hold the L like a professional.",
    "Fixtures must be completed within the given time window."
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl border border-[var(--color-neon-blue)] bg-[#050505] p-6 sm:p-8 shadow-[0_0_30px_rgba(0,255,255,0.2)] relative animate-reveal-scan font-mono">
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[var(--color-neon-green)]"></div>
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[var(--color-neon-green)]"></div>

        <div className="flex justify-between items-center border-b border-[var(--color-neon-blue)] pb-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-neon-blue)] tracking-[0.2em] uppercase">
            &gt; TOURNAMENT_RULES.TXT
          </h2>
          <button 
            onClick={onClose}
            className="text-[var(--color-neon-green)] hover:text-white border border-[var(--color-neon-green)] hover:bg-[var(--color-neon-green)]/20 px-3 py-1 transition-colors text-sm font-bold"
          >
            [X] CLOSE
          </button>
        </div>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {rules.map((rule, index) => (
            <div key={index} className="flex gap-4 group">
              <span className="text-[var(--color-neon-blue)] font-bold mt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                {index + 1 < 10 ? `0${index + 1}` : index + 1}.
              </span>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed group-hover:text-white transition-colors">
                {rule}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-4 border-t border-[var(--color-neon-blue)]/30 text-xs text-gray-500 uppercase flex justify-between">
          <span>STATUS: ENFORCED</span>
          <span className="text-[var(--color-neon-blue)] opacity-50">END OF FILE</span>
        </div>
      </div>
    </div>
  );
};

export default RulesDatabase;
