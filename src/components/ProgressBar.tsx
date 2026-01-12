import { useRef, useState, useCallback } from "react";

interface ProgressBarProps {
  current: number;
  total: number;
  onNavigate: (index: number) => void;
}

const ProgressBar = ({ current, total, onNavigate }: ProgressBarProps) => {
  const barRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const calculateIndex = useCallback((clientX: number) => {
    if (!barRef.current) return current;
    const rect = barRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    return Math.round(percentage * (total - 1));
  }, [current, total]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    const newIndex = calculateIndex(e.clientX);
    onNavigate(newIndex);
  }, [calculateIndex, onNavigate]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const newIndex = calculateIndex(e.clientX);
    onNavigate(newIndex);
  }, [isDragging, calculateIndex, onNavigate]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch support
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    const newIndex = calculateIndex(e.touches[0].clientX);
    onNavigate(newIndex);
  }, [calculateIndex, onNavigate]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const newIndex = calculateIndex(e.touches[0].clientX);
    onNavigate(newIndex);
  }, [isDragging, calculateIndex, onNavigate]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const progressPercentage = total > 1 ? ((current + 1) / total) * 100 : 100;

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      <div
        ref={barRef}
        className="relative h-3 bg-muted rounded-full cursor-pointer overflow-hidden touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Progress fill */}
        <div
          className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-150 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
        
        {/* Drag handle */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-primary-foreground border-2 border-primary rounded-full shadow-md transition-transform ${
            isDragging ? "scale-125" : "hover:scale-110"
          }`}
          style={{ left: `calc(${progressPercentage}% - 10px)` }}
        />
      </div>
      
      {/* Labels */}
      <div className="flex justify-between mt-1 text-xs text-muted-foreground">
        <span>{current + 1} / {total}</span>
        <span>{Math.round(progressPercentage)}% complete</span>
      </div>
    </div>
  );
};

export default ProgressBar;
