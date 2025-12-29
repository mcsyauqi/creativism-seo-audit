'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ScoreCircleProps {
  score: number;
  grade: string;
  size?: number;
}

export default function ScoreCircle({ score, grade, size = 180 }: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;

  // Get color based on score
  const getColor = () => {
    if (score >= 90) return '#10B981'; // Success
    if (score >= 75) return '#2982BA'; // Primary
    if (score >= 60) return '#FFAD00'; // Warning
    if (score >= 40) return '#F59E0B'; // Warning darker
    return '#EF4444'; // Danger
  };

  const getGradeColor = () => {
    switch (grade) {
      case 'A':
        return 'text-green-500';
      case 'B':
        return 'text-[#2982BA]';
      case 'C':
        return 'text-[#FFAD00]';
      case 'D':
        return 'text-orange-500';
      default:
        return 'text-red-500';
    }
  };

  useEffect(() => {
    const duration = 1500;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setAnimatedScore(Math.round(score * easeOutQuart));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [score]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-4xl font-bold text-gray-800"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {animatedScore}
        </motion.span>
        <motion.span
          className={`text-2xl font-bold ${getGradeColor()}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.3 }}
        >
          Grade {grade}
        </motion.span>
      </div>
    </div>
  );
}
