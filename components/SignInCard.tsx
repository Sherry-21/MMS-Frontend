'use client';

import React, { useState } from 'react';
import { Loader2, Eye, EyeOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { BearMood } from '@/types';
import { soundEngine } from '@/lib/sound';

interface SignInCardProps {
  showPassword: boolean;
  onToggleShowPassword: () => void;
  onUsernameChange: (val: string) => void;
  setFocusedInput: (input: 'username' | 'password' | null) => void;
  onTriggerMood: (mood: BearMood) => void;
}

export const SignInCard: React.FC<SignInCardProps> = ({
  showPassword,
  onToggleShowPassword,
  onUsernameChange,
  setFocusedInput,
  onTriggerMood,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.isMuted = nextMuted;
    if (!nextMuted) {
      soundEngine.playBearClick();
    }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUsername(val);
    onUsernameChange(val);
    soundEngine.playKeyTick();
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    soundEngine.playKeyTick();
  };

  const fillDemo = () => {
    const demoUser = 'alex@arctic.dev';
    const demoPass = 'polar-secret-123';
    setUsername(demoUser);
    setPassword(demoPass);
    onUsernameChange(demoUser);
    soundEngine.playBearClick();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      soundEngine.playError();
      onTriggerMood('confused');
      setStatusMessage({ type: 'error', text: 'Please fill in both username and password.' });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      soundEngine.playSuccess();
      onTriggerMood('celebrating');
      setStatusMessage({ type: 'success', text: `Welcome back, ${username.split('@')[0]}!` });
      setTimeout(() => {
        setStatusMessage(null);
        onTriggerMood('idle');
      }, 2800);
    }, 1100);
  };

  return (
    <div
      id="signin-card"
      className="backdrop-blur-md bg-white/95 border border-white/70 shadow-2xl rounded-2xl p-7 max-w-md w-full relative z-20 transition-all duration-300"
    >
      {/* Sound Toggle Button in corner */}
      <button
        type="button"
        id="sound-toggle-btn"
        onClick={toggleMute}
        title={isMuted ? 'Unmute polar bear sounds' : 'Mute polar bear sounds'}
        className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
        aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} className="text-indigo-600" />}
      </button>

      {/* Card Header */}
      <div className="flex flex-col items-center text-center mb-6 pt-1">
        <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#0b1c30] tracking-tight">
          Welcome Back
        </h1>
        <p className="font-['Inter'] text-sm text-[#464555] mt-1">
          Enter your credentials to sign in
        </p>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          id="status-message"
          className={`mb-4 p-3 rounded-lg text-xs font-medium text-center transition-all ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border border-rose-200 text-rose-700'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Form */}
      <form id="loginForm" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Username */}
        <div className="flex flex-col gap-1.5 text-left">
          <label
            htmlFor="username"
            className="font-['Inter'] text-sm text-[#0b1c30] font-medium"
          >
            Username or Email
          </label>
          <div className="relative flex items-center">
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={handleUsernameChange}
              onFocus={() => setFocusedInput('username')}
              onBlur={() => setFocusedInput(null)}
              placeholder="e.g. alex@arctic.dev"
              className="w-full h-11 px-3.5 bg-[#eff4ff] text-[#0b1c30] placeholder:text-[#777587] font-['Inter'] text-sm rounded-lg border border-transparent focus:border-[#3525cd]/40 outline-none transition-all duration-200 focus:bg-white focus:shadow-sm"
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5 text-left">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="font-['Inter'] text-sm text-[#0b1c30] font-medium"
            >
              Password
            </label>
            <span className="text-xs text-slate-400 select-none">
              {showPassword ? 'Peeking enabled! 👀' : 'Bear covers eyes 🙈'}
            </span>
          </div>
          <div className="relative flex items-center">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={handlePasswordChange}
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              placeholder="Enter your password"
              className="w-full h-11 pl-3.5 pr-11 bg-[#eff4ff] text-[#0b1c30] placeholder:text-[#777587] font-['Inter'] text-sm rounded-lg border border-transparent focus:border-[#3525cd]/40 outline-none transition-all duration-200 focus:bg-white focus:shadow-sm"
            />
            {/* Show / Hide Toggle Button */}
            <button
              type="button"
              id="toggle-password-visibility"
              onClick={onToggleShowPassword}
              className="absolute right-2.5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-md transition-colors duration-150 cursor-pointer"
              title={showPassword ? 'Hide password (bear covers eyes)' : 'Show password (bear peeks!)'}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff size={18} className="text-indigo-600" />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex flex-col gap-3">
          <button
            id="submitBtn"
            type="submit"
            disabled={isLoading}
            className="w-full h-11 bg-[#3525cd] hover:bg-[#3525cd]/95 text-white font-semibold text-sm rounded-lg shadow-md hover:shadow-lg active:scale-[0.99] transition-all duration-200 flex items-center justify-center cursor-pointer disabled:opacity-80"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="animate-spin text-white" size={18} />
                <span id="btnText">Authenticating...</span>
              </span>
            ) : (
              <span id="btnText">Sign In</span>
            )}
          </button>

          {/* Quick demo autofill */}
          <button
            type="button"
            id="fill-demo-btn"
            onClick={fillDemo}
            className="w-full text-xs text-indigo-600 hover:text-indigo-800 hover:underline flex items-center justify-center gap-1.5 py-1 transition-colors cursor-pointer"
          >
            <Sparkles size={13} />
            <span>Fill sample credentials to test</span>
          </button>
        </div>
      </form>
    </div>
  );
};
