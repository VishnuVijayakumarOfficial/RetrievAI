import { useRef, useEffect } from 'react';
import builtForVideo from './assets/Builtforbg.mp4';

export default function ScrollVideo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetProgress = useRef(0);
  const currentProgress = useRef(0);

  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const scrollPosition = -rect.top;
      const scrollHeight = rect.height - window.innerHeight;
      
      let progress = scrollPosition / scrollHeight;
      targetProgress.current = Math.max(0, Math.min(1, progress));
    };

    const renderLoop = () => {
      // Linear interpolation (lerp) for buttery smooth easing
      currentProgress.current += (targetProgress.current - currentProgress.current) * 0.08;
      
      const video = videoRef.current;
      if (video && video.duration && !isNaN(video.duration)) {
        const targetTime = currentProgress.current * video.duration;
        // Only seek if the difference is noticeable to prevent micro-stutters
        if (Math.abs(video.currentTime - targetTime) > 0.02) {
          video.currentTime = targetTime;
        }
      }
      
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Ensure we start correctly
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.addEventListener('loadedmetadata', handleScroll);
    }
    
    // Kick off animation loop
    handleScroll();
    animationFrameId = requestAnimationFrame(renderLoop);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (videoElement) {
        videoElement.removeEventListener('loadedmetadata', handleScroll);
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div ref={containerRef} style={{ height: '300vh', position: 'relative', background: '#000' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', width: '100%', overflow: 'hidden' }}>
        <video
          ref={videoRef}
          src={builtForVideo}
          muted
          playsInline
          preload="auto"
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
        />
        <div style={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)', 
          color: 'white', 
          zIndex: 10, 
          textAlign: 'center',
          width: '100%'
        }}>
          <h2 style={{ fontSize: '4rem', fontWeight: 800, textShadow: '0 10px 30px rgba(0,0,0,0.8)' }}>
            See It In Action
          </h2>
          <p style={{ fontSize: '1.25rem', marginTop: '1rem', textShadow: '0 5px 15px rgba(0,0,0,0.8)' }}>
            Scroll down to explore the interface.
          </p>
        </div>
      </div>
    </div>
  );
}
