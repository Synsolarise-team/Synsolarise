import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { UPLOADED_MEDIA } from '../data/synsolariseData';

interface SynsolariseLogoProps {
  size?: number;
  className?: string;
  animated?: boolean;
  showOrbit?: boolean;
}

export function SynsolariseLogo({
  size = 40,
  className = '',
  animated = true,
  showOrbit = true,
}: SynsolariseLogoProps) {
  const [imgError, setImgError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;

  return (
    <motion.div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      initial={shouldAnimate ? { opacity: 0.75, scale: 0.9 } : false}
      animate={
        shouldAnimate
          ? {
              opacity: 1,
              y: [0, -2.5, 0],
              scale: [1, 1.05, 1],
            }
          : { opacity: 1 }
      }
      transition={
        shouldAnimate
          ? {
              opacity: { duration: 0.4, ease: 'easeOut' },
              y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
            }
          : undefined
      }
      whileHover={
        !prefersReducedMotion
          ? { scale: 1.12, rotate: -4, transition: { duration: 0.18 } }
          : undefined
      }
    >
      {/* Dual Green & Blue Solar Orbit Halo Rings */}
      {showOrbit && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className={`absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none ${
              !prefersReducedMotion ? 'animate-solar-orbit' : ''
            }`}
          >
            <defs>
              <linearGradient id="syn-logo-orbit-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FACC15" />
                <stop offset="28%" stopColor="#F97316" />
                <stop offset="56%" stopColor="#22C55E" />
                <stop offset="80%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#0052CC" />
              </linearGradient>
            </defs>
            <circle
              cx="32"
              cy="32"
              r="29"
              fill="none"
              stroke="url(#syn-logo-orbit-grad)"
              strokeWidth="2.2"
              strokeDasharray="15 7 4 7"
              strokeLinecap="round"
              opacity="0.9"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className={`absolute -inset-0.5 w-[calc(100%+4px)] h-[calc(100%+4px)] pointer-events-none ${
              !prefersReducedMotion ? 'animate-solar-orbit-reverse' : ''
            }`}
          >
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="#F97316"
              strokeWidth="1.25"
              strokeDasharray="6 10"
              strokeLinecap="round"
              opacity="0.62"
            />
          </svg>
        </>
      )}

      {!imgError ? (
        <img
          src={UPLOADED_MEDIA.officialLogo}
          alt="SYNSOLARISE official logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="relative z-10 w-full h-full object-contain rounded-sm"
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative z-10"
        >
          <path
            d="M17 26C17 17.7 23.7 11 32 11C40.3 11 47 17.7 47 26H43C43 19.9 38.1 15 32 15C25.9 15 21 19.9 21 26H17Z"
            fill="#F59E0B"
          />
          <path
            d="M31.2 26.5C31.2 21.2 26.5 17.8 20.2 18.6C21.2 23.4 25.4 26.5 31.2 26.5Z"
            fill="#16A34A"
          />
          <path
            d="M32.8 26.5C32.8 21.2 37.5 17.8 43.8 18.6C42.8 23.4 38.6 26.5 32.8 26.5Z"
            fill="#22C55E"
          />
          <path d="M6 28.5H30.8V56L6 28.5Z" fill="#091E42" />
          <path d="M58 28.5H33.2V56L58 28.5Z" fill="#0052CC" />
        </svg>
      )}
    </motion.div>
  );
}

interface AnimatedSynsolariseTextProps {
  variant?: 'dark' | 'light';
  bordered?: boolean;
  className?: string;
}

const BRAND_LETTERS = ['S', 'Y', 'N', 'S', 'O', 'L', 'A', 'R', 'I', 'S', 'E'];

export function AnimatedSynsolariseText({
  variant = 'dark',
  bordered = false,
  className = '',
}: AnimatedSynsolariseTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const synColor = variant === 'light' ? 'text-white' : 'text-[#061A40] dark:text-white';
  const solarColor =
    variant === 'light' ? 'text-emerald-300' : 'text-[#15803D] dark:text-emerald-400';
  const iseColor = variant === 'light' ? 'text-sky-300' : 'text-[#0052CC] dark:text-sky-400';

  const lettersNode = (
    <span
      aria-label="SYNSOLARISE"
      className={`inline-flex items-baseline font-display font-extrabold tracking-tight whitespace-nowrap ${className}`}
    >
      {BRAND_LETTERS.map((char, index) => {
        const isSolarAccent = index >= 3 && index <= 7; // S-O-L-A-R emerald green
        const isBlueEnd = index >= 8; // I-S-E signature cobalt blue
        const colorClass = isSolarAccent ? solarColor : isBlueEnd ? iseColor : synColor;

        return (
          <motion.span
            key={`${char}-${index}`}
            aria-hidden="true"
            className={`inline-block ${colorClass}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 7, scale: 0.94 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    y: [0, -3, 0],
                    scale: [1, 1.05, 1],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: { duration: 0.28, delay: index * 0.035 },
                    y: {
                      duration: 0.6,
                      delay: index * 0.065,
                      repeat: Infinity,
                      repeatDelay: 3.2,
                      ease: 'easeInOut',
                    },
                    scale: {
                      duration: 0.6,
                      delay: index * 0.065,
                      repeat: Infinity,
                      repeatDelay: 3.2,
                      ease: 'easeInOut',
                    },
                  }
            }
            whileHover={
              prefersReducedMotion
                ? undefined
                : { y: -4, scale: 1.14, transition: { duration: 0.14 } }
            }
          >
            {char}
          </motion.span>
        );
      })}
    </span>
  );

  if (!bordered) {
    return lettersNode;
  }

  return (
    <span className="inline-flex p-[1.5px] rounded-md bg-gradient-to-r from-[#FACC15] via-[#22C55E] to-[#0052CC] dark:from-[#FACC15] dark:via-[#22C55E] dark:to-[#38BDF8] synsolarise-border-flow">
      <span
        className={`inline-flex items-center px-3 py-1 rounded-[5px] ${
          variant === 'light'
            ? 'bg-[#051026]/95'
            : 'bg-white dark:bg-[#051026]'
        }`}
      >
        {lettersNode}
      </span>
    </span>
  );
}
