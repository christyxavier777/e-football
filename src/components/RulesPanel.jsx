import React from 'react';

const RulesPanel = () => {
  const rules = [
    "10 minute matches",
    "Player form: Excellent",
    "After each match, upload the score screenshot in the group",
    "Opponent must react with ✅ to confirm the result",
    "Top 4 in the table will qualify for the Playoffs",
    "No ducking matches. Don't disappear when it's time to play.",
    "If the match disconnects before halftime, replay the game.",
    "If it disconnects after halftime, players can mutually decide to replay or keep the score.",
    "No rage quitting. Hold the L like a professional.",
    "Fixtures must be completed within the given time window."
  ];

  return (
    <div className="border border-[var(--color-panel-border)] bg-[var(--color-panel-bg)]/80 p-4 rounded-sm shadow-lg w-full relative group transition-all duration-300 hover:border-[var(--color-neon-green)]">
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[var(--color-neon-green)] opacity-50 group-hover:opacity-100 transition-opacity"></div>

      <div className="border-b border-[var(--color-panel-border)] pb-2 mb-4 flex justify-between items-center group-hover:border-[var(--color-neon-green)]/50 transition-colors">
        <h3 className="text-[var(--color-neon-green)] font-bold tracking-widest uppercase">
          &gt; RULES_DATABASE.TXT
        </h3>
        <span className="text-[10px] text-[var(--color-neon-green)] opacity-50">STATUS: ENFORCED</span>
      </div>

      <div className="space-y-3">
        {rules.map((rule, index) => (
          <div key={index} className="flex gap-3 group/rule hover:bg-[var(--color-neon-green)]/5 p-1 -m-1 transition-colors">
            <span className="text-[var(--color-neon-blue)] font-bold text-xs mt-0.5 opacity-60 group-hover/rule:opacity-100 transition-opacity whitespace-nowrap">
              [{index + 1 < 10 ? `0${index + 1}` : index + 1}]
            </span>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed group-hover/rule:text-gray-200 transition-colors">
              {rule}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--color-neon-green)]/20 text-[10px] text-gray-600 uppercase flex justify-between">
        <span>VIOLATION = DISQUALIFICATION</span>
        <span className="text-[var(--color-neon-green)] opacity-40">EOF</span>
      </div>
    </div>
  );
};

export default RulesPanel;
