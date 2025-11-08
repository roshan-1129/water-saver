import React, { useState, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import { UserProfile } from '../types';
import { getProfile, updateProfile } from '../firebase/userService';

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { user, deleteAccount } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      getProfile(user.uid).then(data => {
        setProfile(data);
        setLoading(false);
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (profile) {
      const { name, value } = e.target;
      setProfile({
        ...profile,
        [name]: name === 'familySize' || name === 'goal' ? parseInt(value) : value,
      });
    }
  };

  const handleSave = async () => {
    if (user && profile) {
      await updateProfile(user.uid, profile);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    }
  };
  
  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action is irreversible.')) {
      deleteAccount();
    }
  };

  if (loading || !profile) {
    return <div>Loading settings...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-aqua-deep dark:text-dark-text">Settings</h1>
      
      {/* Profile Settings */}
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-aqua-deep dark:text-dark-text mb-6">User Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-subtext">Name</label>
            <input type="text" name="name" value={profile.name} onChange={handleInputChange} className="mt-1 block w-full input-style" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-subtext">City</label>
            <input type="text" name="city" value={profile.city} onChange={handleInputChange} className="mt-1 block w-full input-style" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-subtext">Family Size</label>
            <input type="number" name="familySize" value={profile.familySize} onChange={handleInputChange} min="1" className="mt-1 block w-full input-style" />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-subtext">Water Source</label>
            <select name="waterSource" value={profile.waterSource} onChange={handleInputChange} className="mt-1 block w-full input-style">
                <option>Municipal</option>
                <option>Well Water</option>
                <option>Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* App & Goal Settings */}
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-aqua-deep dark:text-dark-text mb-6">Preferences</h2>
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-subtext">Monthly Saving Goal ({profile.goal}%)</label>
                <input type="range" name="goal" value={profile.goal} onChange={handleInputChange} min="0" max="50" step="5" className="mt-1 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700" />
            </div>
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-dark-subtext">Theme</label>
                 <div className="flex items-center space-x-2">
                    <button onClick={() => setTheme('light')} className={`px-4 py-1 rounded-full text-sm ${theme === 'light' ? 'bg-aqua-deep text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>Light</button>
                    <button onClick={() => setTheme('dark')} className={`px-4 py-1 rounded-full text-sm ${theme === 'dark' ? 'bg-aqua-deep text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>Dark</button>
                </div>
            </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <button onClick={handleSave} className="px-6 py-2 bg-aqua-medium text-white font-semibold rounded-lg shadow-md hover:bg-aqua-deep transition-colors">
          Save Changes
        </button>
        {isSaved && <span className="text-green-500">Settings saved successfully!</span>}
      </div>

       {/* Danger Zone */}
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-4">Danger Zone</h2>
        <div className="flex justify-between items-center">
            <p className="text-red-600 dark:text-red-300">Permanently delete your account and all associated data.</p>
            <button onClick={handleDeleteAccount} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-800 transition-colors">
                Delete My Account
            </button>
        </div>
      </div>

      <style jsx>{`
        .input-style {
            padding: 0.5rem 0.75rem;
            background-color: white;
            border: 1px solid #d1d5db;
            border-radius: 0.375rem;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }
        .dark .input-style {
            background-color: #4a5568;
            border-color: #718096;
            color: #e2e8f0;
        }
      `}</style>
    </div>
  );
};

export default Settings;