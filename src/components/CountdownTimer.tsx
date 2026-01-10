import { useEffect, useState, useRef } from "react";

interface CountdownTimerProps {
  seconds: number;
  isRunning: boolean;
  onComplete: () => void;
}

const CountdownTimer = ({ seconds, isRunning, onComplete }: CountdownTimerProps) => {
  const [currentSecond, setCurrentSecond] = useState(seconds);
  const [progress, setProgress] = useState(100);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    hasCompletedRef.current = false;
    setCurrentSecond(seconds);
    setProgress(100);

    let currentCount = seconds;
    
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
    let currentProgress = 100;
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

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <div className="relative flex items-center justify-center w-28 h-28 animate-scale-in">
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
      </svg>
      {/* Number */}
      <span 
        key={currentSecond}
        className="relative z-10 text-4xl font-bold text-primary-foreground animate-countdown-pulse"
      >
        {currentSecond}
      </span>
    </div>
  );
};

export default CountdownTimer;
