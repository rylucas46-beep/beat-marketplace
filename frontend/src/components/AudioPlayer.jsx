'use client';

import { useAudio } from '@/context/AudioContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPause, FiSkipForward, FiVolume2, FiVolumeX, FiX } from 'react-icons/fi';
import { resolveMediaUrl } from '@/lib/media';

export default function AudioPlayer() {
  const { currentBeat, isPlaying, progress, volume, currentTime, formatTime, duration, togglePlay, seek, changeVolume, stop } = useAudio();

  return (
    <AnimatePresence>
      {currentBeat && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
          className="fixed bottom-0 left-0 right-0 z-40 bg-dark-200/95 backdrop-blur-xl border-t border-gray-800/50 shadow-2xl shadow-neon-purple/5">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center gap-4">
              <button onClick={stop} className="text-gray-500 hover:text-red-400 transition-colors flex-shrink-0">
                <FiX className="w-4 h-4" />
              </button>

              <img src={resolveMediaUrl(currentBeat.cover_url)} alt="" className="w-10 h-10 md:w-12 md:h-12 rounded-lg object-cover flex-shrink-0" />

              <div className="min-w-0 flex-1 md:flex-none md:w-48">
                <p className="text-white text-sm font-medium truncate">{currentBeat.title}</p>
                <p className="text-gray-500 text-xs truncate">{currentBeat.genre}</p>
              </div>

              <div className="hidden md:flex items-center gap-3 flex-1 max-w-xl">
                <span className="text-xs text-gray-500 w-10 text-right">{formatTime(currentTime)}</span>
                <div className="flex-1 relative group cursor-pointer" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = ((e.clientX - rect.left) / rect.width) * 100;
                  seek(Math.max(0, Math.min(100, percent)));
                }}>
                  <div className="h-1.5 bg-dark-300 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-neon-purple to-neon-blue rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `calc(${progress}% - 6px)` }} />
                </div>
                <span className="text-xs text-gray-500 w-10">{formatTime(duration)}</span>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={togglePlay}
                  className="p-2.5 bg-neon-purple rounded-full text-white hover:bg-neon-blue transition-all hover:scale-105">
                  {isPlaying ? <FiPause className="w-4 h-4" /> : <FiPlay className="w-4 h-4 ml-0.5" />}
                </button>
              </div>

              <div className="hidden md:flex items-center gap-2 flex-shrink-0">
                <button onClick={() => changeVolume(volume === 0 ? 70 : 0)} className="text-gray-400 hover:text-white transition-colors">
                  {volume === 0 ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4" />}
                </button>
                <div className="w-20 relative group cursor-pointer" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = ((e.clientX - rect.left) / rect.width) * 100;
                  changeVolume(Math.max(0, Math.min(100, percent)));
                }}>
                  <div className="h-1 bg-dark-300 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-400 rounded-full group-hover:bg-neon-purple transition-colors" style={{ width: `${volume * 100}%` }} />
                  </div>
                  <div className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `calc(${volume * 100}% - 5px)` }} />
                </div>
              </div>
            </div>

            <div className="md:hidden mt-2 relative group cursor-pointer" onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = ((e.clientX - rect.left) / rect.width) * 100;
              seek(Math.max(0, Math.min(100, percent)));
            }}>
              <div className="h-1 bg-dark-300 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-neon-purple to-neon-blue rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
