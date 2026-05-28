export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function calculatePasswordStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;
  return strength;
}

export function getPasswordStrengthLabel(strength) {
  if (strength < 3) return { text: "Weak password", className: "weak", color: "var(--coral)" };
  if (strength < 5) return { text: "Medium password", className: "medium", color: "var(--warning)" };
  return { text: "Strong password", className: "strong", color: "var(--success)" };
}