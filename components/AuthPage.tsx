import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { EyeIcon, EyeOffIcon } from './icons';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { signIn, signUp } = useAuth();

  const validatePassword = (pass: string) => {
    if (pass.length < 6) return 'Password must be at least 6 characters long.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isLogin) {
      const passError = validatePassword(password);
      if (passError) {
        setError(passError);
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }
    }

    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-tr from-aqua-deep to-teal-500 flex items-center justify-center p-4 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full z-0">
            <div className="absolute top-0 left-0 w-[1600px] h-full bg-no-repeat bg-left-top bg-[url('https://uploads-ssl.webflow.com/62e3d3b75485451a4457f58b/62e3d3b7548545802257f626_Group%201735.svg')] animate-wave"></div>
            <div className="absolute top-0 left-0 w-[1600px] h-full bg-no-repeat bg-left-top bg-[url('https://uploads-ssl.webflow.com/62e3d3b75485451a4457f58b/62e3d3b7548545802257f626_Group%201735.svg')] animate-wave opacity-50" style={{ left: '-200px', animationDelay: '-3s', animationDuration: '28s' }}></div>
        </div>
      <div className="relative z-10 w-full max-w-md bg-white/20 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-white">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">Welcome to Water Saver AI 🌊</h1>
          <p className="mt-2 text-lg opacity-80">Every Drop Counts.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 bg-white/30 rounded-lg border border-white/40 focus:ring-2 focus:ring-aqua-light focus:outline-none placeholder:text-gray-200"
          />
          <div className="relative">
            <input
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white/30 rounded-lg border border-white/40 focus:ring-2 focus:ring-aqua-light focus:outline-none placeholder:text-gray-200"
            />
            <button
              type="button"
              onClick={() => setIsPasswordVisible(!isPasswordVisible)}
              className="absolute inset-y-0 right-0 px-3 flex items-center text-white/70 hover:text-white"
            >
              {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white/30 rounded-lg border border-white/40 focus:ring-2 focus:ring-aqua-light focus:outline-none placeholder:text-gray-200"
            />
          )}

          {error && <p className="text-red-300 bg-red-900/50 p-3 rounded-lg text-center">{error}</p>}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-aqua-light text-aqua-deep font-bold rounded-lg shadow-lg hover:bg-white transition-colors duration-300 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-sm hover:underline">
            {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;