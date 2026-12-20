export const reviewerTipKeys = (userId: string) => ({
  hideDemo: `hide-demo-tip:${userId}`,
  demoSeen: `demo-tip-seen:${userId}`,
  bookingsSeen: `bookings-note-seen:${userId}`,
});

export function resetReviewerTips(userId: string) {
  const keys = reviewerTipKeys(userId);
  localStorage.removeItem(keys.demoSeen);
  localStorage.removeItem(keys.bookingsSeen);
}
