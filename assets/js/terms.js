/**
 * Terms & Conditions Page - Scroll Animations
 */
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('.terms-section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing after animation
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    sections.forEach(section => {
        observer.observe(section);
    });
    
    // Immediate visibility for any section already in view on load
    // (useful if page loads scrolled)
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight - 100) {
            section.classList.add('visible');
            observer.unobserve(section);
        }
    });
});