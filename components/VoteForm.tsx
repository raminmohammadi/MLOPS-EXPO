'use client';
import { useState } from 'react';
import { isAllowedEmail, ALLOWED_EMAIL_DOMAINS_LABEL } from '@/lib/email';

interface Team {
  id: number;
  name: string;
}

type Status = 'idle' | 'loading' | 'success' | 'already_voted' | 'ineligible' | 'error';

export default function VoteForm({ team, votingOpen }: { team: Team; votingOpen: boolean }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  if (!votingOpen) {
    return (
      <Screen>
        <div className="text-center space-y-4">
          <div className="text-5xl">🔒</div>
          <h1 className="text-2xl font-bold">Voting Closed</h1>
          <p className="text-slate-400 text-sm">
            The voting window (9:00 AM – 1:00 PM EST) has ended. Thank you for taking part in
            MLOps Expo Chapter 7.
          </p>
        </div>
      </Screen>
    );
  }

  const submitVote = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side hint — the server is still the authoritative gate.
    if (!isAllowedEmail(email)) {
      setStatus('ineligible');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId: team.id, email }),
      });

      if (res.ok) {
        setStatus('success');
      } else if (res.status === 409) {
        setStatus('already_voted');
      } else if (res.status === 403) {
        setStatus('ineligible');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <Screen>
        <div className="text-center space-y-4">
          <div className="text-6xl">✅</div>
          <h1 className="text-3xl font-bold">Vote Recorded!</h1>
          <p className="text-slate-400">
            Thanks for voting for <span className="text-white font-semibold">{team.name}</span>.
          </p>
          <p className="text-slate-500 text-sm">MLOps Expo Chapter 7</p>
        </div>
      </Screen>
    );
  }

  if (status === 'already_voted') {
    return (
      <Screen>
        <div className="text-center space-y-4">
          <div className="text-6xl">⚠️</div>
          <h1 className="text-3xl font-bold">Already Voted</h1>
          <p className="text-slate-400">
            This email has already cast its vote. Each person may vote once only.
          </p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex flex-col items-center gap-2 mb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
          Team {team.id}
        </span>
        <h1 className="text-2xl font-bold text-white text-center">{team.name}</h1>
        <p className="text-slate-400 text-sm text-center">
          Enter your Northeastern email to vote. You may vote once only.
        </p>
      </div>

      <form onSubmit={submitVote} className="space-y-4">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'ineligible' || status === 'error') setStatus('idle');
          }}
          placeholder="you@northeastern.edu"
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors"
        >
          {status === 'loading' ? 'Submitting…' : 'Cast My Vote'}
        </button>
        {status === 'ineligible' && (
          <p className="text-amber-400 text-center text-sm">
            Only {ALLOWED_EMAIL_DOMAINS_LABEL} email addresses can vote.
          </p>
        )}
        {status === 'error' && (
          <p className="text-red-400 text-center text-sm">Something went wrong. Please try again.</p>
        )}
      </form>
    </Screen>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        {/* Expo logo at top of every voting card */}
        <div className="flex justify-center mb-6">
          <img
            src="/logos/MLOPS_Logo.png"
            alt="MLOps Expo"
            className="h-12 w-auto object-contain opacity-90"
          />
        </div>
        {children}
      </div>
    </div>
  );
}
