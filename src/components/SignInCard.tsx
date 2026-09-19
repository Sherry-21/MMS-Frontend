import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { BearMood } from '../types';

interface SignInCardProps {
  setFocusedInput: (input: 'username' | 'password' | null) => void;
  onTriggerMood: (mood: BearMood) => void;
}

export const SignInCard: React.FC<SignInCardProps> = ({
  setFocusedInput,
  onTriggerMood,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      onTriggerMood('confused');
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      onTriggerMood('celebrating');
      setStatusMessage('Signed in successfully!');
      setTimeout(() => {
        setStatusMessage(null);
        onTriggerMood('idle');
      }, 2500);
    }, 1200);
  };

  return (
    <div
      id="signin-card"
      className="backdrop-blur-md bg-white/90 border border-white/60 shadow-2xl rounded-2xl p-8 max-w-md w-full relative z-10 transition-all duration-300"
    >
      {/* Card Header */}
      <div className="flex flex-col items-center text-center mb-6 pt-2">
        <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#0b1c30] tracking-tight">
          SignIn
        </h1>
        <p className="font-['Inter'] text-sm text-[#464555] mt-1">
          Enter your credentials to access your account
        </p>
      </div>

      {/* Optional success status banner */}
      {statusMessage && (
        <div className="mb-4 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium text-center">
          {statusMessage}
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
            Username
          </label>
          <div className="relative flex items-center">
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onFocus={() => setFocusedInput('username')}
              onBlur={() => setFocusedInput(null)}
              placeholder="Username or email"
              className="w-full h-11 px-3.5 bg-[#eff4ff] text-[#0b1c30] placeholder:text-[#777587] font-['Inter'] text-sm rounded-lg border border-transparent focus:border-[#3525cd]/30 outline-none transition-all duration-200 focus:bg-white focus:shadow-sm"
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5 text-left">
          <label
            htmlFor="password"
            className="font-['Inter'] text-sm text-[#0b1c30] font-medium"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              placeholder="Enter your password"
              className="w-full h-11 px-3.5 bg-[#eff4ff] text-[#0b1c30] placeholder:text-[#777587] font-['Inter'] text-sm rounded-lg border border-transparent focus:border-[#3525cd]/30 outline-none transition-all duration-200 focus:bg-white focus:shadow-sm"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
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
        </div>
      </form>
    </div>
  );
};
