import { formatPkr } from "@/lib/pakistan";

// Availability Polls
export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export function voteInPoll(options: PollOption[], optionId: string): PollOption[] {
  return options.map((opt) =>
    opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt,
  );
}

export function getWinningPollOption(options: PollOption[]): PollOption | null {
  if (options.length === 0) return null;
  return options.reduce((best, curr) => (curr.votes > best.votes ? curr : best), options[0]);
}

// Group Orders
export interface GroupOrderParticipant {
  name: string;
  phone: string;
  shareCount: number;
  paid: boolean;
}

export function calculateGroupOrderSplit(totalPkr: number, participants: GroupOrderParticipant[]) {
  const totalShares = participants.reduce((sum, p) => sum + Math.max(0, p.shareCount), 0);
  if (totalShares === 0) return [];
  const perSharePkr = totalPkr / totalShares;
  return participants.map((p) => {
    const amountPkr = Math.round(perSharePkr * Math.max(0, p.shareCount));
    return {
      ...p,
      amountPkr,
      formattedAmount: formatPkr(amountPkr),
    };
  });
}
