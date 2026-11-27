import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { requiredAt } from '../lib/arrays';
import { shuffle, type Item } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { sharedAudio, vpSlicePCM } from '../lib/voicepack';
import { AutoFitText } from '../lib/autofit';
import { Pic, Progress, confetti } from '../components/ui';
import { Tsunagi } from '../components/tsunagi';
import { KEY_SENTENCES } from '../data/keySentences';
import { info as phonInfo } from './sounds';
import type { GameCtx } from './types';
import './partb.css';

const BARS = 44;
const WEAK_WORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'from', 'with', 'by',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'is', 'am', 'are', 'do', 'does', 'can',
]);

export interface WaveProfile {
  bars: number[];       // 0..1 amplitude per bar (length BARS)
  peakBar: number;      // index 0..BARS-1 where stress peak fell
  durationMs: number;
  beats: Array<{ label: string; strong: boolean }>;
}

/** Downsample raw PCM into BARS RMS envelope bars + peak stress bar. */
export function pcmToBars(pcm: Float32Array, durationMs: number, beats: WaveProfile['beats']): WaveProfile {
  const out = new Array<number>(BARS).fill(0.08);
  if (pcm.length > 0) {
    const step = Math.max(1, Math.floor(pcm.length / BARS));
    let maxRms = 0.001;
    for (let b = 0; b < BARS; b++) {
      const s0 = b * step;
      const s1 = Math.min(pcm.length, s0 + step);
      let sum = 0;
      for (let i = s0; i < s1; i++) {
        const v = pcm[i] ?? 0;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / Math.max(1, s1 - s0));
      out[b] = rms;
      if (rms > maxRms) maxRms = rms;
    }
    for (let b = 0; b < BARS; b++) {
      out[b] = Math.min(1, Math.max(0.08, (out[b]! / maxRms) * 0.94));
    }
  }
  let peakBar = 0;
  for (let b = 1; b < BARS; b++) {
    if ((out[b] ?? 0) > (out[peakBar] ?? 0)) peakBar = b;
  }
  return { bars: out, peakBar, durationMs: Math.max(350, durationMs), beats };
}

/** StressScope / Sound Garden syllable & sentence-beat decomposition + fallback model envelope. */
export function linguisticProfileFor(text: string): WaveProfile {
  const clean = text.trim();
  const tokens = clean.split(/\s+/).filter(Boolean);
  let beats: Array<{ label: string; strong: boolean }> = [];

  if (tokens.length === 1) {
    const f = phonInfo(tokens[0]!.replace(/[^A-Za-z]/g, ''));
    if (f && f.chunks && f.chunks.length === f.vowels.length) {
      beats = f.chunks.map((c, idx) => ({
        label: c,
        strong: idx === f.strong || (f.strong < 0 && idx === 0),
      }));
    } else {
      const w = tokens[0]!;
      if (w.length >= 6) {
        const mid = Math.ceil(w.length / 2);
        beats = [
          { label: w.slice(0, mid), strong: true },
          { label: w.slice(mid), strong: false },
        ];
      } else {
        beats = [{ label: w, strong: true }];
      }
    }
  } else {
    beats = tokens.map(tok => {
      const bare = tok.toLowerCase().replace(/[^a-z']/g, '');
      return { label: tok, strong: !WEAK_WORDS.has(bare) || /n't$/.test(bare) };
    });
    if (!beats.some(b => b.strong) && beats[0]) beats[0] = { ...beats[0], strong: true };
  }

  const n = Math.max(1, beats.length);
  const bars = Array.from({ length: BARS }, (_, b) => {
    const pos = (b / BARS) * n;
    const idx = Math.min(n - 1, Math.floor(pos));
    const local = pos - idx;
    const arch = Math.sin(local * Math.PI);
    const amp = beats[idx]?.strong ? 0.92 : 0.42;
    return Math.max(0.1, Number((amp * arch).toFixed(3)));
  });

  let peakBar = Math.floor(BARS * 0.35);
  for (let b = 0; b < BARS; b++) {
    if ((bars[b] ?? 0) > (bars[peakBar] ?? 0)) peakBar = b;
  }
  return {
    bars,
    peakBar,
    durationMs: Math.max(550, tokens.length * 420),
    beats,
  };
}

function WaveformSVG({
  profile,
  progress,
  color,
  highlightPeak,
  label,
}: {
  profile: WaveProfile | null;
  progress: number;
  color: string;
  highlightPeak: boolean;
  label: string;
}) {
  const bars = profile?.bars || new Array<number>(BARS).fill(0.1);
  const peak = profile?.peakBar ?? -1;
  return (
    <svg viewBox="0 0 440 82" className="vm-wave-svg" role="img" aria-label={label}>
      {bars.map((h, i) => {
        const x = 6 + i * 9.8;
        const barH = Math.max(6, h * 64);
        const y = 41 - barH / 2;
        const active = progress > 0 && i / BARS <= progress;
        const isPeak = highlightPeak && Math.abs(i - peak) <= 1;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="6.4"
            height={barH}
            rx="3.2"
            fill={isPeak ? '#FACC15' : active ? color : 'currentColor'}
            opacity={isPeak ? 1 : active ? 0.95 : 0.32}
          />
        );
      })}
      {highlightPeak && peak >= 0 && (
        <g transform={`translate(${9 + peak * 9.8}, 11)`}>
          <circle cx="0" cy="0" r="7" fill="#FACC15" stroke="#16203F" strokeWidth="2" />
        </g>
      )}
      {progress > 0 && progress < 1 && (
        <line
          x1={6 + progress * 428}
          y1="4"
          x2={6 + progress * 428}
          y2="78"
          stroke="#EF4444"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/** Reusable compact Voice Mirror widget (used standalone AND inside Item 12 Lie Detector!). */
export function VoiceMirrorMini({
  targetText,
  onCompleted,
}: {
  targetText: string;
  onCompleted?: () => void;
}) {
  const [modelProf, setModelProf] = useState<WaveProfile>(() => linguisticProfileFor(targetText));
  const [stuProf, setStuProf] = useState<WaveProfile | null>(null);
  const [recState, setRecState] = useState<'idle' | 'recording' | 'denied'>('idle');
  const [raceProg, setRaceProg] = useState(0);
  const [slowMode, setSlowMode] = useState(false);

  const stuBufRef = useRef<AudioBuffer | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  // Load real Kokoro PCM envelope when available; keep strictly in-memory
  useEffect(() => {
    let alive = true;
    const base = linguisticProfileFor(targetText);
    setModelProf(base);
    setStuProf(null);
    stuBufRef.current = null;
    setRaceProg(0);
    setSlowMode(false);
    void vpSlicePCM(targetText).then(slice => {
      if (!alive || !slice) return;
      setModelProf(pcmToBars(slice.pcm, slice.durationMs, base.beats));
    });
    return () => {
      alive = false;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
      stuBufRef.current = null;
    };
  }, [targetText]);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecState('denied');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      mediaRecRef.current = mr;
      mr.ondataavailable = ev => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = async () => {
        stopTracks();
        setRecState('idle');
        try {
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          const ab = await blob.arrayBuffer();
          const ac = sharedAudio();
          if (ac) {
            const decoded = await ac.decodeAudioData(ab.slice(0));
            stuBufRef.current = decoded; // Device RAM only — never uploaded or saved!
            setStuProf(pcmToBars(decoded.getChannelData(0), decoded.duration * 1000, modelProf.beats));
            sfx.good();
            onCompleted?.();
            return;
          }
        } catch {
          /* fallback synthetic envelope if browser codec cannot decode webm in AudioContext */
        }
        setStuProf({ ...modelProf, peakBar: Math.min(BARS - 2, modelProf.peakBar + 1) });
        sfx.good();
        onCompleted?.();
      };
      setRecState('recording');
      mr.start();
      // Auto-stop after reasonable window if student forgets to tap Stop
      window.setTimeout(() => {
        if (mr.state === 'recording') mr.stop();
      }, 4200);
    } catch {
      stopTracks();
      setRecState('denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
      mediaRecRef.current.stop();
    }
  };

  const playStudentAudio = useCallback((rate = 1) => {
    const buf = stuBufRef.current;
    const ac = sharedAudio();
    if (!buf || !ac) return;
    try {
      if (ac.state !== 'running') void ac.resume().catch(() => {});
      const s = ac.createBufferSource();
      s.buffer = buf;
      s.playbackRate.value = rate;
      s.connect(ac.destination);
      s.start();
    } catch {
      /* ignore */
    }
  }, []);

  const runRace = (slow: boolean) => {
    cancelAnimationFrame(rafRef.current);
    setSlowMode(slow);
    const totalMs = (Math.max(modelProf.durationMs, stuProf?.durationMs ?? 700) + 180) * (slow ? 2.2 : 1);
    if (!slow) {
      say(targetText); // Locked 1.0x American voice!
    } else if (stuBufRef.current) {
      playStudentAudio(0.55); // Student's own local buffer in slow motion
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / totalMs);
      setRaceProg(p);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const activeBeatIdx =
    raceProg > 0 && raceProg < 1
      ? Math.min(modelProf.beats.length - 1, Math.floor(raceProg * modelProf.beats.length))
      : -1;

  return (
    <div data-testid="voice-mirror-panel">
      <div className="vm-tracks">
        <div className="vm-track">
          <div className="vm-track-head">
            <span>🇺🇸 American Voice (Kokoro 1.0×)</span>
            <button type="button" className="u-btn" onClick={() => say(targetText)}>🔊 Model</button>
          </div>
          <WaveformSVG
            profile={modelProf}
            progress={raceProg}
            color="#38BDF8"
            highlightPeak={slowMode || !!stuProf}
            label="American voice waveform"
          />
        </div>

        <div className="vm-track">
          <div className="vm-track-head">
            <span>🧑‍🎓 Your Voice (stays on this device only 🔒)</span>
            {stuBufRef.current && (
              <button type="button" className="u-btn" onClick={() => playStudentAudio(1)}>▶️ Mine</button>
            )}
          </div>
          <WaveformSVG
            profile={stuProf}
            progress={stuProf ? raceProg : 0}
            color="#34D399"
            highlightPeak={slowMode || !!stuProf}
            label="Student voice waveform"
          />
        </div>
      </div>

      {/* StressScope Syllable / Content-Word Stress Highlight */}
      <div className="vm-stress-row" aria-label="Stress pattern">
        {modelProf.beats.map((b, i) => (
          <span
            key={i}
            className={'vm-syl' + (b.strong ? ' is-strong' : '') + (activeBeatIdx === i ? ' is-active' : '')}
            style={activeBeatIdx === i ? { outline: '3px solid #EF4444' } : undefined}
          >
            {b.strong ? `⭐ ${b.label}` : b.label}
          </span>
        ))}
      </div>

      <div className="u-row" style={{ marginTop: '0.65rem' }}>
        {recState !== 'recording' ? (
          <button type="button" className="u-btn u-main" onClick={() => void startRecording()}>
            🎙️ {stuProf ? 'Record Again' : 'Record My Voice'}
          </button>
        ) : (
          <button type="button" className="u-btn u-main" onClick={stopRecording}>
            ⏹️ Stop Recording
          </button>
        )}
        <button type="button" className="u-btn" onClick={() => runRace(false)}>
          🏁 Race Waveforms
        </button>
        <button
          type="button"
          className={'u-btn' + (slowMode ? ' u-main' : '')}
          data-testid="vm-slow-replay"
          onClick={() => runRace(true)}
        >
          🐢 Slow-Mo Stress Replay
        </button>
      </div>

      {recState === 'denied' && (
        <p className="u-small u-center" style={{ marginTop: '0.4rem' }}>
          🎤 Microphone access is off on this browser — you can still tap <b>🏁 Race</b> &amp; <b>🐢 Slow-Mo Stress Replay</b> to practice stress aloud!
        </p>
      )}
    </div>
  );
}

/** Item 8 — Full Voice Mirror Unit Activity (#/<gid>/<uid>/voicemirror). */
export function VoiceMirror({ ctx }: { ctx: GameCtx }) {
  const uid = useMemo(() => {
    try { return window.location.hash.replace(/^#\/?/, '').split('/')[1] || 'u1'; } catch { return 'u1'; }
  }, []);

  const wordDeck = useMemo(() => {
    const base = (ctx.pool.length ? ctx.pool : ctx.all).filter(i => i.w.trim().length > 0);
    return base.length ? shuffle(base).slice(0, 8) : [{ w: 'international', p: '🌐', j: '国際的な', group: 'Words' }];
  }, [ctx.pool, ctx.all]);

  const sentDeck = useMemo(() => {
    const ks = KEY_SENTENCES[`${ctx.gid}/${uid}`] || [];
    const s = [...ctx.sents, ...ks]
      .map(x => x.replace(/___\([^)]*\)/g, '').replace(/___+/g, '').trim())
      .filter(x => x.split(/\s+/).length >= 3);
    const uniq = Array.from(new Set(s));
    return uniq.length ? shuffle(uniq).slice(0, 6) : ['Let’s go to the zoo.', 'I like apples very much.'];
  }, [ctx.gid, ctx.sents, uid]);

  const [kind, setKind] = useState<'word' | 'sent'>('word');
  const [idx, setIdx] = useState(0);
  const [mirroredCount, setMirroredCount] = useState(0);
  const [cheered, setCheered] = useState(false);

  const total = kind === 'word' ? wordDeck.length : sentDeck.length;
  const safeIdx = idx % Math.max(1, total);
  const curWord: Item | null = kind === 'word' ? requiredAt(wordDeck, safeIdx) : null;
  const targetText = kind === 'word' ? curWord!.w : requiredAt(sentDeck, safeIdx);

  const next = () => {
    setCheered(false);
    if (safeIdx + 1 >= total) {
      ctx.finish(Math.max(1, mirroredCount), total, { title: '🎙️ Voice Mirror Complete!' });
      return;
    }
    setIdx(i => i + 1);
  };

  return (
    <div className="pb-wrap" data-testid="voice-mirror-game">
      <div className="pb-top">
        <div className="pb-pills" role="tablist">
          <button
            type="button"
            className={'pb-pill' + (kind === 'word' ? ' is-on' : '')}
            onClick={() => { setKind('word'); setIdx(0); setCheered(false); }}
          >
            🔤 Unit Words ({wordDeck.length})
          </button>
          <button
            type="button"
            className={'pb-pill' + (kind === 'sent' ? ' is-on' : '')}
            onClick={() => { setKind('sent'); setIdx(0); setCheered(false); }}
          >
            💬 Unit Sentences ({sentDeck.length})
          </button>
        </div>
        <span className="u-pill">{safeIdx + 1} / {total}</span>
      </div>

      <div className="pb-card">
        <Progress v={safeIdx / total} />
        <div className="u-center" style={{ marginBottom: '0.5rem' }}>
          {curWord && (
            <div style={{ fontSize: '3.6rem', lineHeight: 1 }}>
              <Pic p={curWord.p} w={curWord.w} />
            </div>
          )}
          <AutoFitText as="h2" text={targetText} minPx={16} />
          {curWord?.j && <p lang="ja" className="u-small" style={{ margin: '0.15rem 0' }}>{curWord.j}</p>}
        </div>

        <VoiceMirrorMini
          targetText={targetText}
          onCompleted={() => {
            if (!cheered) {
              setCheered(true);
              setMirroredCount(c => c + 1);
              ctx.record(targetText.slice(0, 50), true);
            }
          }}
        />

        {cheered && (
          <div className="u-center" style={{ marginTop: '0.65rem' }}>
            <Tsunagi pose="hero" size={82} mood="cheer" bubble="Great stress rhythm! Check the yellow peak!" />
          </div>
        )}

        <div className="u-row" style={{ marginTop: '0.75rem' }}>
          <button type="button" className="u-btn" onClick={() => setIdx(i => (i - 1 + total) % total)}>◀ Back</button>
          <button type="button" className="u-btn u-main" onClick={next}>
            {safeIdx + 1 >= total ? 'Finish ✓' : 'Next ➜'}
          </button>
        </div>
        <p className="u-small u-center" style={{ marginBottom: 0 }}>
          🔒 Privacy: Recordings stay in memory on this device only and are never uploaded.{' '}
          <span lang="ja">録音はこの端末の中だけで再生され、送信されません。</span>
        </p>
      </div>
    </div>
  );
}
