import React from "react";

export const WeeklyHoursChart: React.FC<{ hours: number[] }> = ({ hours }) => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const maxVal = Math.max(...hours, 2.5);
  return (
    <div className="flex h-44 items-end justify-between gap-3 pt-4">
      {hours.map((h, i) => {
        const pct = Math.max(12, Math.round((h / maxVal) * 100));
        return (
          <div key={days[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-xs font-bold text-primary">{h}h</span>
            <div
              className="w-full max-w-[32px] rounded-t-lg bg-gradient-to-t from-primary to-brand-blue transition-all"
              style={{ height: `${pct}%` }}
            />
            <span className="text-xs text-slate-500">{days[i]}</span>
          </div>
        );
      })}
    </div>
  );
};
