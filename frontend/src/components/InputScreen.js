import React, { useState, useEffect } from 'react';
import { Mic, Clipboard, Sparkles, Menu } from 'lucide-react';
import { createScribble } from '../services/scribbles';
import { useVoiceRecording } from '../hooks/useVoiceRecording';

function InputScreen({ userId, onNavigate }) {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const { isRecording, transcript, startRecording, stopRecording, resetTranscript } = useVoiceRecording();

  // Update text with voice transcript
  useEffect(() => {
    if (transcript) {
      setText(transcript);
    }
  }, [transcript]);

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      setText(clipText);
    } catch (err) {
      alert('Clipboard access denied. Please paste manually.');
    }
  };

  const handleVoice = () => {
    if (isRecording) {
      stopRecording();
    } else {
      resetTranscript();
      startRecording();
    }
  };

  const handleSubmit = async () => {
    if (!text.trim()) return;

    setIsAnalyzing(true);
    setFeedback(null);

    try {
      const scribble = await createScribble(text, userId);
      
      // Show success feedback
      const categoryEmojis = {
        tbr: '📚',
        reminder: '⏰',
        idea: '💡',
        custom: '🧾'
      };

      const categoryNames = {
        tbr: 'To Be Read',
        reminder: 'Reminders',
        idea: 'Ideas',
        custom: 'Notes'
      };

      setFeedback({
        emoji: categoryEmojis[scribble.category],
        message: `Added to: ${categoryNames[scribble.category]}`
      });

      // Clear input
      setText('');
      resetTranscript();

      // Navigate to feed after 2 seconds
      setTimeout(() => {
        onNavigate('feed');
      }, 2000);

    } catch (error) {
      setFeedback({
        emoji: '❌',
        message: 'Failed to save. Please try again.'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">scribly</h1>
        <button
          onClick={() => onNavigate('settings')}
          className="p-2 hover:bg-white rounded-full transition-all"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
      </div>

      {/* Main Input Card */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-2xl">
          <div 
            className="bg-yellow-100 rounded-3xl shadow-2xl p-8 border-2 border-yellow-200 transform rotate-1"
            style={{ 
              background: 'linear-gradient(135deg, #fef9c3 0%, #fde68a 100%)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
            }}
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Scribble anything... we'll take it from here."
              className="w-full h-80 bg-transparent border-none outline-none resize-none text-gray-800 placeholder-gray-500 text-lg"
              style={{ fontFamily: 'Patrick Hand, cursive' }}
              disabled={isRecording || isAnalyzing}
            />

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6 justify-end items-center">
              <button
                onClick={handlePaste}
                disabled={isRecording || isAnalyzing}
                className="p-4 bg-white rounded-full shadow-md hover:shadow-lg transition-all hover:scale-110 disabled:opacity-50"
                title="Paste from clipboard"
              >
                <Clipboard className="w-6 h-6 text-gray-700" />
              </button>

              <button
                onClick={handleVoice}
                disabled={isAnalyzing}
                className={`p-4 rounded-full shadow-md hover:shadow-lg transition-all hover:scale-110 ${
                  isRecording ? 'bg-red-500 animate-pulse' : 'bg-white'
                }`}
                title={isRecording ? 'Stop recording' : 'Start voice input'}
              >
                <Mic className={`w-6 h-6 ${isRecording ? 'text-white' : 'text-red-500'}`} />
              </button>

              <button
                onClick={handleSubmit}
                disabled={!text.trim() || isAnalyzing}
                className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Sparkles className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Submit
                  </>
                )}
              </button>
            </div>

            {/* Voice Recording Indicator */}
            {isRecording && (
              <div className="mt-4 flex items-center gap-2 text-red-600 animate-pulse">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span className="font-medium">Recording... Speak now</span>
              </div>
            )}
          </div>

          {/* Feedback Message */}
          {feedback && (
            <div className="mt-6 bg-white rounded-2xl p-6 shadow-xl text-center animate-bounce">
              <span className="text-4xl">{feedback.emoji}</span>
              <p className="text-gray-800 font-semibold mt-2 text-lg">{feedback.message}</p>
            </div>
          )}

          {/* Quick Navigation */}
          <div className="mt-6 text-center">
            <button
              onClick={() => onNavigate('feed')}
              className="text-gray-600 underline hover:text-gray-800 transition-all"
            >
              View your scribbles →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InputScreen;