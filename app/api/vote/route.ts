import { NextRequest, NextResponse } from 'next/server';
import teamsData from '@/lib/teams.json';
import { recordVote } from '@/lib/store';
import { isVotingOpen } from '@/lib/schedule';
import { isAllowedEmail, ALLOWED_EMAIL_DOMAINS_LABEL } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  let body: { teamId?: string | number; email?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { teamId, email } = body;

  if (!teamId || !email) {
    return NextResponse.json(
      { error: 'Both teamId and email are required.' },
      { status: 400 },
    );
  }

  const teamIdStr = String(teamId);
  const team = teamsData.find((t) => String(t.id) === teamIdStr);
  if (!team) {
    return NextResponse.json({ error: 'Unknown team.' }, { status: 400 });
  }

  // Server-side time gate — rejects votes outside the 9 AM – 1 PM EST window.
  if (!isVotingOpen()) {
    return NextResponse.json(
      { error: 'Voting is not currently open.' },
      { status: 403 },
    );
  }

  // Only Northeastern addresses may vote.
  if (!isAllowedEmail(email)) {
    return NextResponse.json(
      { error: `Please use a ${ALLOWED_EMAIL_DOMAINS_LABEL} email address.` },
      { status: 403 },
    );
  }

  const result = recordVote(teamIdStr, email);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 409 });
  }

  return NextResponse.json({ success: true, teamName: team.name });
}
