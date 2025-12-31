// ═══ AUDIO MANAGER START ═══
// Singleton audio manager for BGM and SFX

type BGMTrack = 'main' | 'danger' | 'jail';
type SFXCategory = 'ui' | 'money' | 'progress' | 'heat';

interface AudioSettings {
    bgmMuted: boolean;
    sfxMuted: boolean;
    masterVolume: number;
    bgmVolume: number;
    sfxVolume: number;
}

const DEFAULT_SETTINGS: AudioSettings = {
    bgmMuted: false,
    sfxMuted: false,
    masterVolume: 0.8,
    bgmVolume: 0.5,
    sfxVolume: 0.7,
};

class AudioManager {
    private static instance: AudioManager | null = null;

    private bgmElements: Map<BGMTrack, HTMLAudioElement> = new Map();
    private sfxCache: Map<string, HTMLAudioElement> = new Map();
    private currentBGM: BGMTrack | null = null;
    private settings: AudioSettings = { ...DEFAULT_SETTINGS };
    private initialized = false;

    // BGM paths
    private readonly BGM_PATHS: Record<BGMTrack, string> = {
        main: '/audio/bgm/main.mp3',
        danger: '/audio/bgm/danger.mp3',
        jail: '/audio/bgm/jail.mp3',
    };

    // SFX paths - relative to /audio/sfx/
    private readonly SFX_PATHS: Record<string, string> = {
        // UI
        'ui/click': '/audio/sfx/ui/click.wav',
        'ui/error': '/audio/sfx/ui/error.flac',
        'ui/decline': '/audio/sfx/ui/decline.wav',
        // Money
        'money/buy': '/audio/sfx/money/buy.wav',
        'money/collect': '/audio/sfx/money/collect.wav',
        'money/small': '/audio/sfx/money/small.wav',
        'money/medium': '/audio/sfx/money/medium.wav',
        'money/large': '/audio/sfx/money/large.wav',
        // Progress
        'progress/milestone': '/audio/sfx/progress/milestone.wav',
        'progress/upgrade': '/audio/sfx/progress/upgrade.wav',
        'progress/staff': '/audio/sfx/progress/staff.wav',
        'progress/unlock': '/audio/sfx/progress/unlock.wav',
        'progress/levelup': '/audio/sfx/progress/levelup.wav',
        // Heat
        'heat/rise': '/audio/sfx/heat/rise.wav',
        'heat/max': '/audio/sfx/heat/max.wav',
        'heat/bribe': '/audio/sfx/heat/bribe.wav',
        'heat/paid': '/audio/sfx/heat/paid.wav',
        'heat/jail': '/audio/sfx/heat/jail.wav',
        'heat/release': '/audio/sfx/heat/release.wav',
    };

    private constructor() {
        this.loadSettings();
    }

    static getInstance(): AudioManager {
        if (!AudioManager.instance) {
            AudioManager.instance = new AudioManager();
        }
        return AudioManager.instance;
    }

    // Initialize and preload audio (call after user interaction)
    async init(): Promise<void> {
        if (this.initialized) return;

        // Create BGM elements
        for (const [track, path] of Object.entries(this.BGM_PATHS)) {
            const audio = new Audio(path);
            audio.loop = true;
            audio.volume = this.getEffectiveBGMVolume();
            audio.preload = 'auto';
            this.bgmElements.set(track as BGMTrack, audio);
        }

        // Preload critical SFX
        const criticalSFX = ['ui/click', 'money/buy', 'money/collect', 'ui/error'];
        for (const sfxId of criticalSFX) {
            await this.preloadSFX(sfxId);
        }

        this.initialized = true;
    }

    private async preloadSFX(sfxId: string): Promise<void> {
        if (this.sfxCache.has(sfxId)) return;

        const path = this.SFX_PATHS[sfxId];
        if (!path) return;

        const audio = new Audio(path);
        audio.preload = 'auto';
        audio.volume = this.getEffectiveSFXVolume();
        this.sfxCache.set(sfxId, audio);
    }

    // Play BGM with crossfade
    playBGM(track: BGMTrack): void {
        if (this.currentBGM === track) return;

        // Fade out current
        if (this.currentBGM) {
            const current = this.bgmElements.get(this.currentBGM);
            if (current) {
                this.fadeOut(current, 500);
            }
        }

        // Fade in new
        const next = this.bgmElements.get(track);
        if (next) {
            next.currentTime = 0;
            next.volume = 0;
            next.play().catch(() => {/* Ignore autoplay errors */ });
            this.fadeIn(next, 500, this.getEffectiveBGMVolume());
        }

        this.currentBGM = track;
    }

    // Play victory fanfare (one-shot, doesn't interrupt BGM)
    playVictory(): void {
        if (this.settings.sfxMuted) return;
        const audio = new Audio('/audio/bgm/success.mp3');
        audio.volume = this.getEffectiveSFXVolume();
        audio.play().catch(() => { });
    }

    // Play SFX
    playSFX(sfxId: string): void {
        if (this.settings.sfxMuted) return;

        const path = this.SFX_PATHS[sfxId];
        if (!path) {
            console.warn(`Unknown SFX: ${sfxId}`);
            return;
        }

        // Use cached version or create new
        let audio = this.sfxCache.get(sfxId);
        if (audio) {
            // Clone for overlapping sounds
            audio = audio.cloneNode() as HTMLAudioElement;
        } else {
            audio = new Audio(path);
        }

        audio.volume = this.getEffectiveSFXVolume();
        audio.play().catch(() => { });
    }

    // Volume helpers
    private getEffectiveBGMVolume(): number {
        return this.settings.bgmMuted ? 0 : this.settings.bgmVolume * this.settings.masterVolume;
    }

    private getEffectiveSFXVolume(): number {
        return this.settings.sfxMuted ? 0 : this.settings.sfxVolume * this.settings.masterVolume;
    }

    // Fade helpers
    private fadeOut(audio: HTMLAudioElement, durationMs: number): void {
        const steps = 20;
        const stepTime = durationMs / steps;
        const volumeStep = audio.volume / steps;

        let currentStep = 0;
        const interval = setInterval(() => {
            currentStep++;
            audio.volume = Math.max(0, audio.volume - volumeStep);
            if (currentStep >= steps) {
                clearInterval(interval);
                audio.pause();
                audio.currentTime = 0;
            }
        }, stepTime);
    }

    private fadeIn(audio: HTMLAudioElement, durationMs: number, targetVolume: number): void {
        const steps = 20;
        const stepTime = durationMs / steps;
        const volumeStep = targetVolume / steps;

        audio.volume = 0;
        let currentStep = 0;
        const interval = setInterval(() => {
            currentStep++;
            audio.volume = Math.min(targetVolume, audio.volume + volumeStep);
            if (currentStep >= steps) {
                clearInterval(interval);
            }
        }, stepTime);
    }

    // Controls
    toggleBGMMute(): boolean {
        this.settings.bgmMuted = !this.settings.bgmMuted;
        this.applyVolumes();
        this.saveSettings();
        return this.settings.bgmMuted;
    }

    toggleSFXMute(): boolean {
        this.settings.sfxMuted = !this.settings.sfxMuted;
        this.saveSettings();
        return this.settings.sfxMuted;
    }

    setBGMMuted(muted: boolean): void {
        this.settings.bgmMuted = muted;
        this.applyVolumes();
        this.saveSettings();
    }

    setSFXMuted(muted: boolean): void {
        this.settings.sfxMuted = muted;
        this.saveSettings();
    }

    isBGMMuted(): boolean {
        return this.settings.bgmMuted;
    }

    isSFXMuted(): boolean {
        return this.settings.sfxMuted;
    }

    setMasterVolume(level: number): void {
        this.settings.masterVolume = Math.max(0, Math.min(1, level));
        this.applyVolumes();
        this.saveSettings();
    }

    getMasterVolume(): number {
        return this.settings.masterVolume;
    }

    setBGMVolume(level: number): void {
        this.settings.bgmVolume = Math.max(0, Math.min(1, level));
        this.applyVolumes();
        this.saveSettings();
    }

    setSFXVolume(level: number): void {
        this.settings.sfxVolume = Math.max(0, Math.min(1, level));
        this.saveSettings();
    }

    private applyVolumes(): void {
        const bgmVol = this.getEffectiveBGMVolume();
        for (const audio of this.bgmElements.values()) {
            audio.volume = bgmVol;
        }
    }

    // Persistence
    private loadSettings(): void {
        try {
            const saved = localStorage.getItem('syndicate_audio');
            if (saved) {
                this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
            }
        } catch {
            this.settings = { ...DEFAULT_SETTINGS };
        }
    }

    private saveSettings(): void {
        try {
            localStorage.setItem('syndicate_audio', JSON.stringify(this.settings));
        } catch {
            // Ignore storage errors
        }
    }

    // Stop all audio
    stopAll(): void {
        for (const audio of this.bgmElements.values()) {
            audio.pause();
            audio.currentTime = 0;
        }
        this.currentBGM = null;
    }
}

// Export singleton getter
export const getAudioManager = () => AudioManager.getInstance();

// Convenience exports
export const playBGM = (track: BGMTrack) => getAudioManager().playBGM(track);
export const playSFX = (sfxId: string) => getAudioManager().playSFX(sfxId);
export const playVictory = () => getAudioManager().playVictory();
export const initAudio = () => getAudioManager().init();

// Settings exports
export const setBGMMuted = (muted: boolean) => getAudioManager().setBGMMuted(muted);
export const setSFXMuted = (muted: boolean) => getAudioManager().setSFXMuted(muted);
export const setMasterVolume = (level: number) => getAudioManager().setMasterVolume(level);
export const isBGMMuted = () => getAudioManager().isBGMMuted();
export const isSFXMuted = () => getAudioManager().isSFXMuted();
export const getMasterVolume = () => getAudioManager().getMasterVolume();

// ═══ AUDIO MANAGER END ═══
