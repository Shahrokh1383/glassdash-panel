import React, { useRef, useCallback } from "react";

const TiltWrapper = ({ children, className }) => {
  const cardRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    const card = cardRef.current;
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const rect = card.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const maxRotation = 10;
    const rotateX = ((mouseY - centerY) / centerY) * -maxRotation;
    const rotateY = ((mouseX - centerX) / centerX) * maxRotation;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px) scale(1.03)`;
    card.style.setProperty("--mouse-x", `${(mouseX / rect.width) * 100}%`);
    card.style.setProperty("--mouse-y", `${(mouseY / rect.height) * 100}%`);
  }, []);

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current;
    if (card) card.style.transform = "";
  }, []);

  return (
    <div
      ref={cardRef}
      className={`glass-card stat-card ${className || ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

export default TiltWrapper;