/**
 * The weekday the home page's copy names ("nothing to wear on Thursday"): two days from the visitor's own today, moved
 * to Monday if that lands on a weekend. Two days because One event asks for at least that much notice, so the page
 * never names a day Style Forage can't help with. Holidays aren't known.
 */
export const upcomingDay = (from: Date = new Date()): string => {
  const day = (from.getDay() + 2) % 7; // 0 Sunday … 6 Saturday
  return ['Monday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Monday'][day];
};
