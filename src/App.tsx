import React, { useState } from 'react';
import { AuroraShaderBackground } from './components/AuroraShaderBackground';
import { PolarBearAvatar } from './components/PolarBearAvatar';
import { SignInCard } from './components/SignInCard';
import { BearMood } from './types';

export default function App() {
  const [focusedInput, setFocusedInput] = useState<'username' | 'password' | null>(null);
  const [bearMood, setBearMood] = useState<BearMood>('idle');

  const triggerMood = (mood: BearMood) => {
    setBearMood(mood);
    if (mood === 'celebrating' || mood === 'happy' || mood === 'confused') {
      setTimeout(() => {
        setBearMood('idle');
      }, 2400);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-center items-center px-4 py-10 overflow-x-hidden font-['Inter'] selection:bg-[#c3c0ff] selection:text-[#0f0069]">
      {/* WebGL Pastel Arctic Aurora Shader Background */}
      <AuroraShaderBackground />

      {/* Main Login Container */}
      <main className="w-full max-w-md mx-auto my-auto flex flex-col items-center relative z-10">
        {/* The Interactive Polar Bear Avatar */}
        <div className="relative w-full flex justify-center">
          <PolarBearAvatar
            mood={bearMood}
            focusedInput={focusedInput}
            showPassword={false}
            onBearClick={() => triggerMood('celebrating')}
          />
        </div>

        {/* The Simplified Sign In Card */}
        <SignInCard
          setFocusedInput={setFocusedInput}
          onTriggerMood={triggerMood}
        />
      </main>
    </div>
  );
}

