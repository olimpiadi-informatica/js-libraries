import { type ReactNode, useEffect, useState } from "react";

import { differenceInMilliseconds, isPast } from "date-fns";

type Props = {
  start?: Date;
  end?: Date;
  children: ReactNode;
};

export function WithinTimeRange({ start, end, children }: Props) {
  const visible = useIsAfter(start) ?? true;
  const hidden = useIsAfter(end) ?? false;

  return visible && !hidden && children;
}
WithinTimeRange.displayName = "WithinTimeRange";

export function useIsAfter(time?: Date) {
  const [value, setValue] = useState(() => (time ? isPast(time) : undefined));

  useEffect(() => {
    if (!time) {
      setValue(undefined);
      return;
    }

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(timeout);
      const diff = differenceInMilliseconds(time, Date.now());
      setValue(diff < 0);
      if (diff >= 0) {
        timeout = setTimeout(check, Math.min(diff + 50, 2_147_483_647));
      }
    };

    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", check);
    };
  }, [time]);

  return value;
}
