'use client';
import { QRCodeSVG } from 'qrcode.react';

interface Team {
  id: number;
  name: string;
}

export default function VoteModal({
  team,
  votingOpen,
  onClose,
}: {
  team: Team;
  votingOpen: boolean;
  onClose: () => void;
}) {
  const voteUrl = `${window.location.origin}/vote?teamId=${team.id}`;

  return (
    <div
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Team identity */}
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Team {team.id}
          </p>
          <h2 className="text-3xl font-bold leading-tight mt-1">{team.name}</h2>
        </div>

        {/* Vote button */}
        <div className="mb-6">
          {votingOpen ? (
            <a
              href={voteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-base transition-colors shadow-lg shadow-blue-900/30"
            >
              🗳️ Vote for {team.name}
            </a>
          ) : (
            <div className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-500 font-semibold text-base cursor-not-allowed">
              🔒 Voting closed
            </div>
          )}
        </div>

        {/* QR — scan to vote from your phone */}
        <div className="flex flex-col items-center gap-3">
          <div className={`relative bg-white p-3 rounded-xl shadow-lg transition-opacity ${votingOpen ? '' : 'opacity-25'}`}>
            <QRCodeSVG value={voteUrl} size={160} />
          </div>
          <p className={`text-sm text-center ${votingOpen ? 'text-slate-400' : 'text-red-400'}`}>
            {votingOpen
              ? 'Scan the QR code with your phone to cast your vote.'
              : 'Voting has closed.'}
          </p>
        </div>
      </div>
    </div>
  );
}
