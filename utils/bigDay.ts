/**
 * The day the home page's copy names ("nothing to wear tomorrow"). Tomorrow, because most people look for help in the
 * middle of the problem, and Roz can help in an emergency (Dec 27). On a Friday or Saturday it's Monday, so it never
 * names a day off. Never today's weekday: "on Monday", read on a Monday, sounds like next week. Holidays aren't known.
 */
export interface BigDay {
  /** After a verb: "nothing to wear …" */
  when: 'tomorrow' | 'on Monday';
  /** As the subject: "… is already sorted" */
  name: 'tomorrow' | 'Monday';
  /** The weekday itself, for Roz's outfit card: she sends it the next morning, when "tomorrow" would be a day out */
  weekday: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const bigDay = (from: Date = new Date()): BigDay => {
  const today = from.getDay(); // 0 Sunday … 6 Saturday
  return today >= 5
    ? { when: 'on Monday', name: 'Monday', weekday: 'Monday' }
    : { when: 'tomorrow', name: 'tomorrow', weekday: WEEKDAYS[today + 1] };
};
