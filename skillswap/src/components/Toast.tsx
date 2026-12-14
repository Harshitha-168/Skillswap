import React from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";

export const Toast: React.FC = () => {
  const { toast } = useSkillSwap();
  if (!toast) return null;

  const colorMap = {
    info: "bg-dark-purple text-white",
    success: "bg-emerald-800 text-white",
    error: "bg-red-700 text-white"
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className={`rounded-xl px-4 py-3 text-sm font-semibold shadow-xl ${colorMap[toast.type]}`}>
        {toast.message}
      </div>
    </div>
  );
};
