import React, { useState } from 'react';
import { AuroraShaderBackground } from './components/AuroraShaderBackground';
import { PolarBearAvatar } from './components/PolarBearAvatar';
import { SignInCard } from './components/SignInCard';
import { BearMood } from './types';
import { soundEngine } from './lib/sound';

export default function App() {
  const [focusedInput, setFocusedInput] = useState<'username' | 'password' | null>(null);
  const [bearMood, setBearMood] = useState<BearMood>('idle');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [usernameText, setUsernameText] = useState<string>('');

  const triggerMood = (mood: BearMood) => {
    setBearMood(mood);
    if (mood === 'celebrating' || mood === 'happy' || mood === 'confused') {
      setTimeout(() => {
        setBearMood('idle');
      }, 2600);
    }
  };

  const handleToggleShowPassword = () => {
    setShowPassword((prev) => {
      const next = !prev;
      if (focusedInput === 'password') {
        if (next) {
          soundEngine.playPeek();
        } else {
          soundEngine.playCoverEyes();
        }
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-center items-center px-4 py-8 overflow-x-hidden font-['Inter'] selection:bg-[#c3c0ff] selection:text-[#0f0069]">
      {/* WebGL Pastel Arctic Aurora Shader Background */}
      <AuroraShaderBackground />

      {/* Main Login Container */}
      <main className="w-full max-w-md mx-auto my-auto flex flex-col items-center relative z-10">
        {/* The Interactive Polar Bear Avatar */}
        <div className="relative w-full flex justify-center z-30">
          <PolarBearAvatar
            mood={bearMood}
            focusedInput={focusedInput}
            showPassword={showPassword}
            usernameLength={usernameText.length}
            onBearClick={() => triggerMood('celebrating')}
          />
        </div>

        {/* The Sign In Card */}
        <SignInCard
          showPassword={showPassword}
          onToggleShowPassword={handleToggleShowPassword}
          onUsernameChange={(val) => setUsernameText(val)}
          setFocusedInput={setFocusedInput}
          onTriggerMood={triggerMood}
        />
      </main>
    </div>
  );
}
