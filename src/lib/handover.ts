export function requireOwnerCandidate(ownerId: string, currentId: string, confirmed: boolean) {
  if (ownerId === currentId) throw new Error("Choose the new owner's account, not your own.");
  if (!confirmed) throw new Error("The owner must confirm their email before approval.");
}

export function requireHandoverOwner(userId: string, ownerId: string, previousId: string) {
  if (userId !== ownerId || userId === previousId) throw new Error("Only the approved owner can complete handover.");
}