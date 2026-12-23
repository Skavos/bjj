import { useEffect, useMemo, useState } from 'react';
import { useData } from '../db/store';
import { currentFocus, inOrder } from '../core/stats';

/** The time, looked at again whenever the app comes back to the screen (open overnight). */
export function useNow(): Date {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const look = () => document.visibilityState === 'visible' && set(new Date());
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  return now;
}

export function useTrainings() {
  const data = useData();
  const ordered = useMemo(() => inOrder(data.trainings), [data.trainings]);
  const focus = useMemo(() => currentFocus(data.focuses), [data.focuses]);
  return { data, ordered, focus };
}
