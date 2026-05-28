import { useState, useEffect } from "react";
import { calculatePasswordStrength, getPasswordStrengthLabel } from "../../utils/validation";

export function usePasswordStrength(password) {
  const [strength, setStrength] = useState(0);
  const [label, setLabel] = useState({ text: "Password strength", className: "", color: "" });

  useEffect(() => {
    if (!password) {
      setStrength(0);
      setLabel({ text: "Password strength", className: "", color: "" });
    } else {
      const s = calculatePasswordStrength(password);
      setStrength(s);
      setLabel(getPasswordStrengthLabel(s));
    }
  }, [password]);

  return { strength, label };
}