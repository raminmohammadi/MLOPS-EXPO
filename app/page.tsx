'use client';
import { useState, useEffect } from 'react';
import teamsData from '@/lib/teams.json';
import TeamCard from '@/components/TeamCard';
import VoteModal from '@/components/VoteModal';
import Leaderboard from '@/components/Leaderboard';
import { getPhase, isVotingOpen, SCHEDULE, type Phase } from '@/lib/schedule';

interface Team {
  id: number;
  name: string;
}

type View = 'grid' | 'top5';

export default function ExpoPage() {
  const [phase, setPhase] = useState<Phase>(() => getPhase());
  const [view, setView] = useState<View>('grid');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  // Re-evaluate every 30 s so the page auto-transitions as the day progresses.
  useEffect(() => {
    const tick = () => {
      const p = getPhase();
      setPhase(p);
      if (p.kind === 'post_voting' && p.leaderboardReady) {
        setView((v) => (v === 'grid' ? 'top5' : v));
      }
    };
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const votingActive = phase.kind === 'voting';
  const leaderboardVisible = phase.kind === 'post_voting' && phase.leaderboardReady;
  const votingOpen = isVotingOpen();

  const teams = teamsData as Team[];

  return (
    <main className="text-white px-8 py-6">
      {/* ── Top nav ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        {/* Status badge */}
        {votingActive ? (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/15 border border-green-500/30 text-green-400 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Live
            </span>
            <div>
              <p className="text-white font-bold text-lg leading-none">Voting is open</p>
              <p className="text-slate-500 text-xs mt-0.5">{SCHEDULE.voting.label}</p>
            </div>
          </div>
        ) : (
          <div />
        )}

        {/* Nav buttons */}
        <nav className="flex gap-2">
          {(votingActive || leaderboardVisible) && (
            <button
              onClick={() => setView('grid')}
              className={`px-5 py-2 rounded-lg font-medium transition-colors ${
                view === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              Teams
            </button>
          )}
          {leaderboardVisible && (
            <button
              onClick={() => setView('top5')}
              className={`px-5 py-2 rounded-lg font-medium transition-colors ${
                view === 'top5' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              🏆 Top 5
            </button>
          )}
        </nav>
      </div>

      {/* ── Content ─────────────────────────────────────────── */}
      {view === 'top5' && leaderboardVisible ? (
        <Leaderboard />
      ) : votingActive || leaderboardVisible ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} onSelect={() => setSelectedTeam(team)} />
          ))}
        </div>
      ) : (
        <ScheduleCard phase={phase} />
      )}

      {selectedTeam && (
        <VoteModal
          team={selectedTeam}
          votingOpen={votingOpen}
          onClose={() => setSelectedTeam(null)}
        />
      )}
    </main>
  );
}

// ── Schedule card shown outside the voting window ────────────────────────────

function ScheduleCard({ phase }: { phase: Phase }) {
  const emoji = phase.kind === 'before_event' ? '⏳' : '🏁';

  const headline =
    phase.kind === 'before_event' ? "Voting hasn't opened yet" : 'Voting has ended';

  const rows = [
    { label: 'Voting',      time: SCHEDULE.voting.label },
    { label: 'Leaderboard', time: 'After voting closes'  },
  ];

  return (
    <div className="max-w-md mx-auto mt-20 text-center space-y-6">
      <div className="text-6xl">{emoji}</div>
      <h2 className="text-2xl font-bold text-white">{headline}</h2>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-left space-y-3">
        <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mb-4">
          {SCHEDULE.eventDateLabel} — Schedule
        </p>
        {rows.map(({ label, time }) => (
          <div key={label} className="flex justify-between items-center">
            <span className="text-slate-300 font-medium">{label}</span>
            <span className="text-slate-500 text-sm">{time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
