'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BearMood } from '@/types';
import { soundEngine } from '@/lib/sound';

interface PolarBearAvatarProps {
  mood?: BearMood;
  focusedInput?: 'username' | 'password' | 'otp' | 'email' | 'name' | null;
  showPassword?: boolean;
  usernameLength?: number;
  onBearClick?: () => void;
  className?: string;
}

export const PolarBearAvatar: React.FC<PolarBearAvatarProps> = ({
  mood = 'idle',
  focusedInput = null,
  showPassword = false,
  usernameLength = 0,
  onBearClick,
  className = '',
}) => {
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hasMouseMoved, setHasMouseMoved] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [localClickReaction, setLocalClickReaction] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const avatarRef = useRef<HTMLDivElement | null>(null);

  // Natural blinking interval with variable timing
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const triggerBlink = () => {
      if (mood !== 'covering' && focusedInput !== 'password') {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 160);
      }
      const nextDelay = 2600 + Math.random() * 2400;
      timeoutId = setTimeout(triggerBlink, nextDelay);
    };

    timeoutId = setTimeout(triggerBlink, 2000);
    return () => clearTimeout(timeoutId);
  }, [mood, focusedInput]);

  // Global mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      if (!hasMouseMoved) setHasMouseMoved(true);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [hasMouseMoved]);

  // Determine active visual state
  const isCovering = mood === 'covering' || (focusedInput === 'password' && !showPassword);
  const isPeeking = mood === 'peeking' || (focusedInput === 'password' && showPassword);
  const isCelebrating = mood === 'celebrating';
  const isConfused = mood === 'confused';
  const isHappy = mood === 'happy' || isCelebrating || localClickReaction;

  // Sound triggers on state changes
  useEffect(() => {
    if (isCovering) {
      soundEngine.playCoverEyes();
    }
  }, [isCovering]);

  useEffect(() => {
    if (isPeeking) {
      soundEngine.playPeek();
    }
  }, [isPeeking]);

  useEffect(() => {
    if (isCelebrating) {
      soundEngine.playSuccess();
    }
  }, [isCelebrating]);

  useEffect(() => {
    if (isConfused) {
      soundEngine.playError();
    }
  }, [isConfused]);

  // Calculate pupil offsets relative to eye center
  const calculatePupilOffset = (eyeCenterXRatio: number) => {
    // If username is focused, the bear looks down and follows typing horizontally
    if (focusedInput === 'username') {
      const trackingX = Math.min(3.2, Math.max(-3.2, (usernameLength - 10) * 0.28));
      return {
        x: trackingX,
        y: 2.8,
      };
    }

    // If peeking, left pupil looks down sheepishly at the password
    if (isPeeking) {
      return {
        x: -1.2,
        y: 2.6,
      };
    }

    // If mouse has not moved yet, rest eyes comfortably looking forward
    if (!hasMouseMoved || !avatarRef.current) {
      return { x: 0, y: 0.5 };
    }

    const rect = avatarRef.current.getBoundingClientRect();
    const eyeX = rect.left + rect.width * eyeCenterXRatio;
    const eyeY = rect.top + rect.height * 0.58;

    const dx = mousePos.x - eyeX;
    const dy = mousePos.y - eyeY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const maxRadius = 3.4;
    const r = Math.min(maxRadius, dist / 26);

    return {
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
    };
  };

  const leftPupil = calculatePupilOffset(0.37);
  const rightPupil = calculatePupilOffset(0.63);

  const handleClick = () => {
    setLocalClickReaction(true);
    setClickCount((prev) => prev + 1);
    soundEngine.playBearClick();
    if (onBearClick) onBearClick();
    setTimeout(() => setLocalClickReaction(false), 1400);
  };

  // Determine speech bubble text
  let bubbleText = '';
  if (localClickReaction) {
    const greetings = [
      'Hehe, that tickles! 🐾',
      'Hi there, friend! ❄️',
      'Rawr! (I am friendly) 🐻',
      'Ready to sign in! ✨',
    ];
    bubbleText = greetings[clickCount % greetings.length];
  } else if (isCelebrating) {
    bubbleText = 'Yay! Welcome in! 🎉';
  } else if (isConfused) {
    bubbleText = 'Oops, check details! 🤔';
  } else if (isCovering) {
    bubbleText = "I'm not looking! 🙈";
  } else if (isPeeking) {
    bubbleText = 'Just a little peek! 👀';
  } else if (focusedInput === 'username') {
    bubbleText = usernameLength > 0 ? 'Looking good! ✍️' : 'What is your username? ❄️';
  }

  return (
    <div
      ref={avatarRef}
      onClick={handleClick}
      className={`relative mx-auto w-40 h-32 -mb-7 z-30 flex flex-col justify-end items-center select-none cursor-pointer transition-transform duration-300 drop-shadow-md ${className}`}
      title="Click me to interact with the polar bear!"
    >
      {/* Dynamic Speech Bubble */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 4 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-6 bg-white/95 text-[#0b1c30] text-xs font-semibold px-3 py-1 rounded-full shadow-lg border border-indigo-100 flex items-center gap-1.5 pointer-events-none whitespace-nowrap z-40"
          >
            <span>{bubbleText}</span>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-r border-b border-indigo-100" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.svg
        className="w-36 h-32 overflow-visible"
        viewBox="0 0 144 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          y: localClickReaction ? [0, -9, 0] : isCelebrating ? [0, -6, 0] : 0,
          rotate: isConfused ? -4 : focusedInput === 'username' ? 1.5 : 0,
        }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {/* Left Ear */}
        <motion.g
          animate={{
            rotate: isCelebrating ? [-7, 7, -7] : isConfused ? -9 : localClickReaction ? -8 : 0,
            originX: '34px',
            originY: '42px',
          }}
          transition={{ repeat: isCelebrating ? Infinity : 0, duration: 0.55 }}
        >
          <circle cx="34" cy="42" r="17" fill="#ffffff" stroke="#e0e7ff" strokeWidth="2" />
          <circle cx="34" cy="42" r="9" fill="#fbcfe8" />
        </motion.g>

        {/* Right Ear */}
        <motion.g
          animate={{
            rotate: isCelebrating ? [7, -7, 7] : localClickReaction ? 8 : 0,
            originX: '110px',
            originY: '42px',
          }}
          transition={{ repeat: isCelebrating ? Infinity : 0, duration: 0.55 }}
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
          {isBlinking && !isCovering ? (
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
              {isHappy && !isCovering && !isPeeking ? (
                // Happy curved eye ^
                <path
                  d="M47 75 Q53 69 59 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <g transform={`translate(${leftPupil.x}, ${leftPupil.y})`}>
                  <circle cx="53" cy="74" r="3.6" fill="#1e293b" />
                  <circle cx="51.5" cy="72.2" r="1.1" fill="#ffffff" pointerEvents="none" />
                </g>
              )}
            </>
          )}
        </g>

        {/* Right Eye */}
        <g id="right-eye-group">
          {isBlinking && !isCovering && !isPeeking ? (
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
              {isHappy && !isCovering && !isPeeking ? (
                // Happy curved eye ^
                <path
                  d="M85 75 Q91 69 97 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <g transform={`translate(${rightPupil.x}, ${rightPupil.y})`}>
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
              ? { y: -26, x: -14, rotate: -25 }
              : isCovering
              ? { y: -42, x: 2, rotate: -4 }
              : isPeeking
              ? { y: -18, x: 8, rotate: 20 } // drops down so left eye peeks!
              : { y: 20, x: 0, rotate: 0 } // hidden below card rim
          }
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        >
          {/* Paw Shape with extended base to fully cover card edge */}
          <path
            d="M30 135 C30 106 40 98 52 98 C64 98 72 106 72 135 Z"
            fill="#ffffff"
            stroke="#e0e7ff"
            strokeWidth="2"
          />
          {/* Main Paw Pad */}
          <ellipse cx="51" cy="115" rx="7" ry="5.5" fill="#fbcfe8" />
          {/* Toe Pads */}
          <circle cx="43" cy="107" r="2.3" fill="#fbcfe8" />
          <circle cx="51" cy="105" r="2.3" fill="#fbcfe8" />
          <circle cx="59" cy="107" r="2.3" fill="#fbcfe8" />
        </motion.g>

        {/* Right Paw */}
        <motion.g
          animate={
            isCelebrating
              ? { y: -26, x: 14, rotate: 25 }
              : isCovering
              ? { y: -42, x: -2, rotate: 4 }
              : isPeeking
              ? { y: -42, x: -2, rotate: 4 } // stays covering right eye!
              : { y: 20, x: 0, rotate: 0 } // hidden below card rim
          }
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        >
          {/* Paw Shape with extended base to fully cover card edge */}
          <path
            d="M72 135 C72 106 80 98 92 98 C104 98 114 106 114 135 Z"
            fill="#ffffff"
            stroke="#e0e7ff"
            strokeWidth="2"
          />
          {/* Main Paw Pad */}
          <ellipse cx="93" cy="115" rx="7" ry="5.5" fill="#fbcfe8" />
          {/* Toe Pads */}
          <circle cx="85" cy="107" r="2.3" fill="#fbcfe8" />
          <circle cx="93" cy="105" r="2.3" fill="#fbcfe8" />
          <circle cx="101" cy="107" r="2.3" fill="#fbcfe8" />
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
