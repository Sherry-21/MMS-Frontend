import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { BearMood } from '../types';

interface PolarBearAvatarProps {
  mood?: BearMood;
  focusedInput?: 'username' | 'password' | 'otp' | 'email' | 'name' | null;
  showPassword?: boolean;
  onBearClick?: () => void;
  className?: string;
}

export const PolarBearAvatar: React.FC<PolarBearAvatarProps> = ({
  mood = 'idle',
  focusedInput = null,
  showPassword = false,
  onBearClick,
  className = '',
}) => {
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [localClickReaction, setLocalClickReaction] = useState(false);
  const avatarRef = useRef<HTMLDivElement | null>(null);

  // Natural blinking interval with variable timing
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const triggerBlink = () => {
      if (mood !== 'covering') {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 160);
      }
      const nextDelay = 2600 + Math.random() * 2400;
      timeoutId = setTimeout(triggerBlink, nextDelay);
    };

    timeoutId = setTimeout(triggerBlink, 1800);
    return () => clearTimeout(timeoutId);
  }, [mood]);

  // Cute blink whenever user focuses on input instead of eyes going down
  useEffect(() => {
    if (focusedInput === 'username') {
      setIsBlinking(true);
      const timer = setTimeout(() => setIsBlinking(false), 180);
      return () => clearTimeout(timer);
    }
  }, [focusedInput]);

  // Global mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Calculate pupil offsets relative to eye center
  const calculatePupilOffset = (eyeCenterXRatio: number) => {
    if (!avatarRef.current) return { x: 0, y: 0 };
    const rect = avatarRef.current.getBoundingClientRect();

    const eyeX = rect.left + rect.width * eyeCenterXRatio;
    const eyeY = rect.top + rect.height * 0.58;

    const dx = mousePos.x - eyeX;
    const dy = mousePos.y - eyeY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const maxRadius = 3.6;
    const r = Math.min(maxRadius, dist / 28);

    return {
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
    };
  };

  const leftPupil = calculatePupilOffset(0.37);
  const rightPupil = calculatePupilOffset(0.63);

  // Determine active visual state
  const isCovering = mood === 'covering' || (focusedInput === 'password' && !showPassword);
  const isPeeking = mood === 'peeking' || (focusedInput === 'password' && showPassword);
  const isCelebrating = mood === 'celebrating';
  const isConfused = mood === 'confused';
  const isHappy = mood === 'happy' || isCelebrating;

  const handleClick = () => {
    setLocalClickReaction(true);
    if (onBearClick) onBearClick();
    setTimeout(() => setLocalClickReaction(false), 1200);
  };

  return (
    <div
      ref={avatarRef}
      onClick={handleClick}
      className={`relative mx-auto w-36 h-32 -mb-7 z-20 flex justify-center items-end select-none cursor-pointer transition-transform duration-300 drop-shadow-md ${className}`}
      title="Click me for a friendly wave!"
    >
      <motion.svg
        className="w-36 h-32 overflow-visible"
        viewBox="0 0 144 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          y: localClickReaction ? [0, -8, 0] : isCelebrating ? [0, -6, 0] : 0,
          rotate: isConfused ? -4 : 0,
        }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {/* Left Ear */}
        <motion.g
          animate={{
            rotate: isCelebrating ? [-6, 6, -6] : isConfused ? -8 : 0,
            originX: '34px',
            originY: '42px',
          }}
          transition={{ repeat: isCelebrating ? Infinity : 0, duration: 0.6 }}
        >
          <circle cx="34" cy="42" r="17" fill="#ffffff" stroke="#e0e7ff" strokeWidth="2" />
          <circle cx="34" cy="42" r="9" fill="#fbcfe8" />
        </motion.g>

        {/* Right Ear */}
        <motion.g
          animate={{
            rotate: isCelebrating ? [6, -6, 6] : 0,
            originX: '110px',
            originY: '42px',
          }}
          transition={{ repeat: isCelebrating ? Infinity : 0, duration: 0.6 }}
        >
          <circle cx="110" cy="42" r="17" fill="#ffffff" stroke="#e0e7ff" strokeWidth="2" />
          <circle cx="110" cy="42" r="9" fill="#fbcfe8" />
        </motion.g>

        {/* Bear Head / Body */}
        <path
          d="M22 128 C20 78 40 38 72 38 C104 38 124 78 122 128 Z"
          fill="#ffffff"
          stroke="#e0e7ff"
          strokeWidth="2"
        />

        {/* Cheeks (Blushing) */}
        <motion.ellipse
          cx="43"
          cy="88"
          rx="7.5"
          ry="5"
          fill="#fbcfe8"
          animate={{
            opacity: isCovering || isHappy || localClickReaction ? 1 : 0.75,
            scale: isCovering || isHappy ? 1.25 : 1,
            originX: '43px',
            originY: '88px',
          }}
          transition={{ duration: 0.3 }}
        />
        <motion.ellipse
          cx="101"
          cy="88"
          rx="7.5"
          ry="5"
          fill="#fbcfe8"
          animate={{
            opacity: isCovering || isHappy || localClickReaction ? 1 : 0.75,
            scale: isCovering || isHappy ? 1.25 : 1,
            originX: '101px',
            originY: '88px',
          }}
          transition={{ duration: 0.3 }}
        />

        {/* EYES SECTION */}
        {/* Left Eye */}
        <g id="left-eye-group">
          {isBlinking ? (
            // Cute closed eyelid arc during blink
            <path
              d="M46.5 74.5 Q53 78.5 59.5 74.5"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle
                cx="53"
                cy="74"
                r="7.5"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              {isHappy ? (
                // Happy curved eye ^
                <path
                  d="M47 75 Q53 69 59 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <g style={{ transform: `translate(${leftPupil.x}px, ${leftPupil.y}px)` }}>
                  <circle cx="53" cy="74" r="3.6" fill="#1e293b" />
                  <circle cx="51.5" cy="72.2" r="1.1" fill="#ffffff" pointerEvents="none" />
                </g>
              )}
            </>
          )}
        </g>

        {/* Right Eye */}
        <g id="right-eye-group">
          {isBlinking ? (
            // Cute closed eyelid arc during blink
            <path
              d="M84.5 74.5 Q91 78.5 97.5 74.5"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle
                cx="91"
                cy="74"
                r="7.5"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              {isHappy ? (
                // Happy curved eye ^
                <path
                  d="M85 75 Q91 69 97 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <g style={{ transform: `translate(${rightPupil.x}px, ${rightPupil.y}px)` }}>
                  <circle cx="91" cy="74" r="3.6" fill="#1e293b" />
                  <circle cx="89.5" cy="72.2" r="1.1" fill="#ffffff" pointerEvents="none" />
                </g>
              )}
            </>
          )}
        </g>

        {/* Snout / Muzzle */}
        <ellipse cx="72" cy="88" rx="14" ry="10" fill="#f8fafc" />

        {/* Nose */}
        <path
          d="M67.5 83.5 C69 82 75 82 76.5 83.5 C77.5 84.5 73.5 88 72 88 C70.5 88 66.5 84.5 67.5 83.5 Z"
          fill="#1e293b"
        />

        {/* Mouth */}
        {isConfused ? (
          // Slightly crooked little 'o' mouth
          <circle cx="72" cy="91" r="2.2" fill="#1e293b" />
        ) : isHappy ? (
          // Wide open happy smile :D
          <path
            d="M67 89.5 Q72 96 77 89.5 Z"
            fill="#f43f5e"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
        ) : (
          // Gentle curved smile
          <path
            d="M69 90.5 Q72 93 75 90.5"
            fill="none"
            stroke="#1e293b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}

        {/* INTERACTIVE PAWS */}
        {/* Left Paw */}
        <motion.g
          animate={
            isCelebrating
              ? { y: -30, x: -14, rotate: -25 }
              : isCovering
              ? { y: -52, x: 0, rotate: 0 }
              : isPeeking
              ? { y: -36, x: 4, rotate: 18 } // peeks slightly open
              : { y: 16, x: 0, rotate: 0 } // hidden below card rim
          }
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        >
          {/* Paw Shape */}
          <path
            d="M32 120 C32 108 42 102 52 102 C62 102 70 108 70 120 Z"
            fill="#ffffff"
            stroke="#e0e7ff"
            strokeWidth="2"
          />
          {/* Main Paw Pad */}
          <ellipse cx="51" cy="113" rx="7" ry="5" fill="#fbcfe8" />
          {/* Toe Pads */}
          <circle cx="43" cy="106" r="2.2" fill="#fbcfe8" />
          <circle cx="51" cy="104.5" r="2.2" fill="#fbcfe8" />
          <circle cx="59" cy="106" r="2.2" fill="#fbcfe8" />
        </motion.g>

        {/* Right Paw */}
        <motion.g
          animate={
            isCelebrating
              ? { y: -30, x: 14, rotate: 25 }
              : isCovering
              ? { y: -52, x: 0, rotate: 0 }
              : isPeeking
              ? { y: -52, x: 0, rotate: 0 } // covers right eye while peeking left eye!
              : { y: 16, x: 0, rotate: 0 } // hidden below card rim
          }
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        >
          {/* Paw Shape */}
          <path
            d="M74 120 C74 108 82 102 92 102 C102 102 112 108 112 120 Z"
            fill="#ffffff"
            stroke="#e0e7ff"
            strokeWidth="2"
          />
          {/* Main Paw Pad */}
          <ellipse cx="93" cy="113" rx="7" ry="5" fill="#fbcfe8" />
          {/* Toe Pads */}
          <circle cx="85" cy="106" r="2.2" fill="#fbcfe8" />
          <circle cx="93" cy="104.5" r="2.2" fill="#fbcfe8" />
          <circle cx="101" cy="106" r="2.2" fill="#fbcfe8" />
        </motion.g>

        {/* Sparkles / Reaction icon when clicked or celebrating */}
        {(localClickReaction || isCelebrating) && (
          <motion.g
            initial={{ opacity: 0, scale: 0.5, y: 10 }}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.2, 0.9], y: -15 }}
            transition={{ duration: 0.9, repeat: isCelebrating ? Infinity : 0 }}
          >
            <path
              d="M72 20 L74 27 L81 29 L74 31 L72 38 L70 31 L63 29 L70 27 Z"
              fill="#fbbf24"
            />
            <circle cx="38" cy="24" r="2.5" fill="#ec4899" opacity="0.8" />
            <circle cx="106" cy="24" r="2.5" fill="#6366f1" opacity="0.8" />
          </motion.g>
        )}
      </motion.svg>
    </div>
  );
};
