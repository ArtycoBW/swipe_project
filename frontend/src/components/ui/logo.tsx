'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
  showText?: boolean;
}

const sizes = {
  sm: { icon: 32, text: 'text-lg' },
  md: { icon: 40, text: 'text-xl' },
  lg: { icon: 56, text: 'text-2xl' },
  xl: { icon: 72, text: 'text-4xl' },
};

export function Logo({ size = 'md', animated = true, className, showText = true }: LogoProps) {
  const { icon, text } = sizes[size];

  const iconVariants = {
    initial: { rotate: 0 },
    hover: { rotate: 12, scale: 1.1 },
  };

  const heartVariants = {
    initial: { scale: 1 },
    hover: { scale: [1, 1.2, 1], transition: { duration: 0.3 } },
  };

  return (
    <motion.div
      className={cn('flex items-center gap-2', className)}
      initial="initial"
      whileHover={animated ? 'hover' : undefined}
    >
      <motion.div
        className="relative"
        variants={iconVariants}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        <svg
          width={icon}
          height={icon}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="peachGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFB88C" />
              <stop offset="50%" stopColor="#FF9A6C" />
              <stop offset="100%" stopColor="#FF7F5C" />
            </linearGradient>
            <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FFF5F0" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <circle
            cx="32"
            cy="32"
            r="30"
            fill="url(#peachGradient)"
            filter="url(#glow)"
          />

          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
          />

          <motion.g variants={heartVariants}>
            <path
              d="M26 22C26 22 30 18 36 20C42 22 42 28 38 32C34 36 28 36 26 40C24 44 28 48 36 46"
              stroke="url(#heartGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M40 24C40 24 42 22 44 24C46 26 44 28 42 30C40 28 38 26 40 24Z"
              fill="url(#heartGradient)"
            />
          </motion.g>

          <circle cx="20" cy="20" r="2" fill="rgba(255,255,255,0.8)" />
          <circle cx="48" cy="44" r="1.5" fill="rgba(255,255,255,0.6)" />
          <circle cx="16" cy="40" r="1" fill="rgba(255,255,255,0.5)" />
        </svg>
      </motion.div>

      {showText && (
        <motion.div
          className="flex flex-col"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <span className={cn('font-bold tracking-tight text-gradient', text)}>
            Swipe
          </span>
          <span className={cn('font-light text-muted-foreground -mt-1',
            size === 'sm' ? 'text-xs' :
            size === 'md' ? 'text-xs' :
            size === 'lg' ? 'text-sm' : 'text-base'
          )}>
            Project
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}

export function LogoIcon({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="peachGradientIcon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFB88C" />
          <stop offset="50%" stopColor="#FF9A6C" />
          <stop offset="100%" stopColor="#FF7F5C" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#peachGradientIcon)" />
      <path
        d="M26 22C26 22 30 18 36 20C42 22 42 28 38 32C34 36 28 36 26 40C24 44 28 48 36 46"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M40 24C40 24 42 22 44 24C46 26 44 28 42 30C40 28 38 26 40 24Z"
        fill="white"
      />
    </svg>
  );
}
