import { useEffect, useState, useRef } from "react";

interface CountdownTimerProps {
  seconds: number;
  isRunning: boolean;
  onComplete: () => void;
  onToggle?: () => void;
  showStart?: boolean;
}

const CountdownTimer = ({ seconds, isRunning, onComplete, onToggle, showStart = false }: CountdownTimerProps) => {
  const [currentSecond, setCurrentSecond] = useState(seconds);
  const [progress, setProgress] = useState(100);
  const hasCompletedRef = useRef(false);
  const pausedProgressRef = useRef(100);
  const pausedSecondRef = useRef(seconds);

  useEffect(() => {
    if (!isRunning) {
      // Store current values when paused
      pausedProgressRef.current = progress;
      pausedSecondRef.current = currentSecond;
      return;
    }

    // If resuming (not a fresh start)
    if (hasCompletedRef.current) {
      return;
    }

    let currentCount = pausedSecondRef.current;
    let currentProgress = pausedProgressRef.current;
    
    const countdownInterval = setInterval(() => {
      currentCount -= 1;
      setCurrentSecond(currentCount);
      
      if (currentCount <= 0) {
        clearInterval(countdownInterval);
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          onComplete();
        }
      }
    }, 1000);

    // Progress animation (100ms updates for smooth animation)
    const progressInterval = setInterval(() => {
      currentProgress -= 100 / (seconds * 10);
      if (currentProgress <= 0) {
        currentProgress = 0;
        clearInterval(progressInterval);
      }
      setProgress(currentProgress);
    }, 100);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(progressInterval);
    };
  }, [isRunning, seconds, onComplete]);

  // Reset when seconds changes (new flashcard)
  useEffect(() => {
    setCurrentSecond(seconds);
    setProgress(100);
    hasCompletedRef.current = false;
    pausedProgressRef.current = 100;
    pausedSecondRef.current = seconds;
  }, [seconds]);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress / 100);

  const handleClick = () => {
    if (onToggle) {
      onToggle();
    }
  };

  return (
    <div 
      className={`relative flex items-center justify-center w-28 h-28 animate-scale-in ${onToggle ? 'cursor-pointer hover:scale-105 transition-transform' : ''}`}
      onClick={handleClick}
    >
      {/* Background circle with crosshairs */}
      <svg className="absolute w-full h-full" viewBox="0 0 100 100">
        {/* Outer track */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="hsl(var(--timer-track))"
          strokeWidth="3"
        />
        {/* Crosshairs */}
        <line x1="50" y1="5" x2="50" y2="20" stroke="hsl(var(--timer-track))" strokeWidth="1" />
        <line x1="50" y1="80" x2="50" y2="95" stroke="hsl(var(--timer-track))" strokeWidth="1" />
        <line x1="5" y1="50" x2="20" y2="50" stroke="hsl(var(--timer-track))" strokeWidth="1" />
        <line x1="80" y1="50" x2="95" y2="50" stroke="hsl(var(--timer-track))" strokeWidth="1" />
        {/* Inner filled circle */}
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="hsl(var(--timer))"
        />
        {/* Progress arc */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="hsl(var(--timer))"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="timer-circle"
          style={{ transition: 'stroke-dashoffset 100ms linear' }}
        />
        {/* Pause indicator when not running (not shown when showStart is active) */}
        {!isRunning && !hasCompletedRef.current && !showStart && (
          <>
            <rect x="42" y="38" width="5" height="24" fill="hsl(var(--primary-foreground))" rx="1" />
            <rect x="53" y="38" width="5" height="24" fill="hsl(var(--primary-foreground))" rx="1" />
          </>
        )}
      </svg>
      {/* Number or Start text */}
      <span 
        key={showStart ? 'start' : currentSecond}
        className={`relative z-10 font-bold text-primary-foreground ${isRunning ? 'animate-countdown-pulse' : ''} ${showStart ? 'text-xl' : 'text-4xl'}`}
      >
        {showStart ? 'Start' : (!isRunning && currentSecond > 0 ? '' : currentSecond)}
      </span>
    </div>
  );
};

export default CountdownTimer;
