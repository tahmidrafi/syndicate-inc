import React, { useState, useEffect } from 'react';
import { initAudio } from './audioManager';

// Assets to preload
const PRELOAD_IMAGES = [
    '/img/business-sprites.png',
    '/img/staff-sprites.png',
    '/img/avatar-sprites.png',
    '/img/ui-sprites.png',
    '/img/nav-sprites.png',
    '/img/rank-sprites.png',
    '/img/status-sprites.png',
    '/img/loading-bg.png',
    '/img/logo.png',
];

const PRELOAD_AUDIO = [
    '/audio/bgm/main.mp3',
    '/audio/bgm/danger.mp3',
    '/audio/bgm/jail.mp3',
    '/audio/bgm/success.mp3',
    '/audio/sfx/heat/alert.mp3',
    '/audio/sfx/heat/caught.mp3',
    '/audio/sfx/heat/paid.mp3',
    '/audio/sfx/heat/reduce.mp3',
    '/audio/sfx/heat/release.mp3',
    '/audio/sfx/heat/siren.mp3',
    '/audio/sfx/money/bonus.mp3',
    '/audio/sfx/money/buy.mp3',
    '/audio/sfx/money/cash.mp3',
    '/audio/sfx/money/collect.mp3',
    '/audio/sfx/money/jackpot.mp3',
    '/audio/sfx/progress/complete.mp3',
    '/audio/sfx/progress/levelup.mp3',
    '/audio/sfx/progress/milestone.mp3',
    '/audio/sfx/progress/unlock.mp3',
    '/audio/sfx/progress/upgrade.mp3',
    '/audio/sfx/ui/click.mp3',
    '/audio/sfx/ui/error.mp3',
    '/audio/sfx/ui/success.mp3',
];

const LOADING_MESSAGES = [
    "Warming up the money printer...",
    "Bribing the loading bar...",
    "Counting unmarked bills...",
    "Establishing offshore accounts...",
    "Silencing witnesses...",
    "Greasing some palms...",
    "Laundering the pixels...",
    "Recruiting associates...",
    "Shredding the evidence...",
    "Buying the judges...",
];

interface LoadingScreenProps {
    onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
    const [progress, setProgress] = useState(0);
    const [message, setMessage] = useState(LOADING_MESSAGES[0]);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const totalAssets = PRELOAD_IMAGES.length + PRELOAD_AUDIO.length;
        let loadedAssets = 0;

        const updateProgress = () => {
            if (!isMounted) return;
            loadedAssets++;
            const newProgress = Math.round((loadedAssets / totalAssets) * 100);
            setProgress(newProgress);

            // Update message periodically (only for active effect)
            if (loadedAssets % 5 === 0) {
                setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
            }

            if (loadedAssets >= totalAssets) {
                setIsComplete(true);
            }
        };

        // Preload images
        PRELOAD_IMAGES.forEach(src => {
            const img = new Image();
            img.onload = updateProgress;
            img.onerror = updateProgress; // Count even on error to not block
            img.src = src;
        });

        // Preload audio
        PRELOAD_AUDIO.forEach(src => {
            const audio = new Audio();
            audio.oncanplaythrough = updateProgress;
            audio.onerror = updateProgress; // Count even on error
            audio.src = src;
        });

        // Rotate messages while loading
        const messageInterval = setInterval(() => {
            if (isMounted && !isComplete) {
                setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
            }
        }, 2000);

        return () => {
            isMounted = false;
            clearInterval(messageInterval);
        };
    }, []);

    const handleStart = () => {
        // Initialize audio on user interaction
        initAudio();
        onComplete();
    };

    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center z-[9999]"
            style={{
                backgroundImage: 'url(/img/loading-bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: '#0a0a1a', // Fallback
            }}
        >
            {/* Overlay for better contrast */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center gap-8 px-8 max-w-sm w-full">
                {/* Logo */}
                <img
                    src="/img/logo.png"
                    alt="Syndicate Inc."
                    className="w-64 h-auto drop-shadow-2xl"
                    style={{ filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.3))' }}
                />

                {/* Progress Section */}
                <div className="w-full space-y-3">
                    {/* Progress Bar */}
                    <div
                        className="w-full h-3 rounded-full overflow-hidden"
                        style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                    >
                        <div
                            className="h-full rounded-full transition-all duration-300 ease-out"
                            style={{
                                width: `${progress}%`,
                                background: 'linear-gradient(90deg, #ffd700, #ffaa00, #ffd700)',
                                boxShadow: '0 0 10px rgba(255,215,0,0.5)',
                            }}
                        />
                    </div>

                    {/* Percentage */}
                    <div className="text-center text-white/80 text-sm font-bold">
                        {progress}%
                    </div>

                    {/* Loading Message */}
                    <div
                        className="text-center text-sm italic min-h-[40px] flex items-center justify-center"
                        style={{ color: 'rgba(255,215,0,0.8)' }}
                    >
                        {message}
                    </div>
                </div>

                {/* Start Button */}
                {isComplete && (
                    <button
                        onClick={handleStart}
                        className="px-12 py-4 rounded-xl font-bold text-xl uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95"
                        style={{
                            background: 'linear-gradient(135deg, #ffd700 0%, #ffaa00 50%, #ffd700 100%)',
                            color: '#000',
                            boxShadow: '0 0 30px rgba(255,215,0,0.5), inset 0 2px 4px rgba(255,255,255,0.3)',
                            textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                        }}
                    >
                        Start
                    </button>
                )}
            </div>

            {/* Version / Credits */}
            <div className="absolute bottom-4 text-center text-white/30 text-xs">
                v1.0 • Made with crime
            </div>
        </div>
    );
};

export default LoadingScreen;
