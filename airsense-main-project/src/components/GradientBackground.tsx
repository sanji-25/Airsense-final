import { useEffect, useState } from 'react';

const GradientBackground = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 20,
        y: (e.clientY / window.innerHeight) * 20,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Main gradient */}
      <div className="absolute inset-0 bg-background" />
      
      {/* Animated gradient orbs with parallax effect */}
      <div 
        className="gradient-orb w-[600px] h-[600px] -top-48 -left-48 animate-orb-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(168 84% 45% / 0.4), transparent 70%)',
          transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      />
      <div 
        className="gradient-orb w-[500px] h-[500px] top-1/3 -right-32 animate-orb-float-reverse"
        style={{ 
          background: 'radial-gradient(circle, hsl(200 80% 50% / 0.3), transparent 70%)',
          transform: `translate(${-mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
          transition: 'transform 0.3s ease-out',
          animationDelay: '-7s',
        }}
      />
      <div 
        className="gradient-orb w-[400px] h-[400px] bottom-0 left-1/4 animate-orb-pulse"
        style={{ 
          background: 'radial-gradient(circle, hsl(280 70% 50% / 0.25), transparent 70%)',
          transform: `translate(${mousePosition.x * 0.2}px, ${-mousePosition.y * 0.2}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      />
      <div 
        className="gradient-orb w-[350px] h-[350px] top-1/2 left-1/2 -translate-x-1/2 animate-orb-breathe"
        style={{ 
          background: 'radial-gradient(circle, hsl(168 84% 45% / 0.2), transparent 70%)',
        }}
      />
      <div 
        className="gradient-orb w-[200px] h-[200px] top-20 right-1/4 animate-orb-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(45 93% 55% / 0.15), transparent 70%)',
          animationDelay: '-12s',
        }}
      />
      
      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/30 animate-particle-float"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * -3}s`,
              animationDuration: `${8 + i * 2}s`,
            }}
          />
        ))}
      </div>
      
      {/* Noise texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default GradientBackground;
