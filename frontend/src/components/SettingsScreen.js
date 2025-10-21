import React, { useState, useEffect } from 'react';
import { ArrowLeft, Mail, Clock, LogOut, User, Bell } from 'lucide-react';
import { supabase } from '../lib/supabase';

function SettingsScreen({ userId, onNavigate }) {
  const [profile, setProfile] = useState(null);
  const [digestTime, setDigestTime] = useState('09:00');
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      if (data) {
        setProfile(data);
        setDigestTime(data.digest_time || '09:00');
        setDigestEnabled(data.digest_enabled);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          digest_time: digestTime,
          digest_enabled: digestEnabled
        })
        .eq('id', userId);

      if (error) throw error;

      setMessage('✅ Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Failed to save settings');
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      await supabase.auth.signOut();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto p-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('feed')}
              className="p-2 hover:bg-gray-100 rounded-full transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-4 space-y-6 mt-6">
        
        {/* Account Section */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-6 h-6 text-gray-700" />
            <h2 className="text-xl font-bold text-gray-800">Account</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl text-gray-600 cursor-not-allowed"
              />
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-red-600 hover:text-red-800 font-medium transition-all"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Daily Digest Section */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <Mail className="w-6 h-6 text-gray-700" />
            <h2 className="text-xl font-bold text-gray-800">Daily Digest</h2>
          </div>

          <div className="space-y-6">
            {/* Enable/Disable Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800">Enable Daily Digest</h3>
                <p className="text-sm text-gray-600">
                  Receive a daily summary of your scribbles
                </p>
              </div>
              <button
                onClick={() => setDigestEnabled(!digestEnabled)}
                className={`relative w-14 h-8 rounded-full transition-all ${
                  digestEnabled ? 'bg-yellow-400' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute w-6 h-6 bg-white rounded-full top-1 transition-all ${
                    digestEnabled ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>

            {/* Time Picker */}
            {digestEnabled && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2" />
                  Delivery Time
                </label>
                <input
                  type="time"
                  value={digestTime}
                  onChange={(e) => setDigestTime(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <p className="text-sm text-gray-500 mt-2">
                  You'll receive your daily digest at {digestTime} every day
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6 text-gray-700" />
            <h2 className="text-xl font-bold text-gray-800">Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800">Email Notifications</h3>
                <p className="text-sm text-gray-600">Get notified about important updates</p>
              </div>
              <button
                className="relative w-14 h-8 rounded-full bg-gray-300"
                disabled
              >
                <div className="absolute w-6 h-6 bg-white rounded-full top-1 left-1" />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Coming soon: Push notifications and reminders
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="sticky bottom-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-4 bg-yellow-400 text-gray-800 rounded-2xl font-semibold hover:bg-yellow-500 disabled:opacity-50 transition-all shadow-lg"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          
          {message && (
            <div className="mt-3 text-center text-sm font-medium">
              {message}
            </div>
          )}
        </div>

        {/* App Info */}
        <div className="text-center text-sm text-gray-500 pb-8">
          <p>Scribly MVP v1.0.0</p>
          <p className="mt-1">Made with ❤️ for lazy organizers</p>
        </div>
      </div>
    </div>
  );
}

export default SettingsScreen;