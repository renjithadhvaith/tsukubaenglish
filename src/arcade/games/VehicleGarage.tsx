/* 🚛 Little Explorer World — Interactive Vehicle Garage (for ages 2–4, Dec 2026).
   14 big bouncy animated vehicles (Dump Truck, Bulldozer, Fire Truck, Ambulance, Police Car,
   Monster Truck, Excavator, Crane, Tow Truck, Garbage Truck, School Bus, Train, Helicopter, Rocket)
   that ACTUALLY MOVE across the stage when tapped, with real Web Audio vehicle sounds, American Kokoro
   voice, playful toddler music, and automatic upgrade to Colab 3D clay sprites (/tsunagi/vehicles/*.webp). */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { say, stopSpeech } from '../lib/speech';
import { requiredAt } from '../lib/arrays';
import { MUSIC_TRACKS, playVehicleSfx, startExplorerMusic, stopExplorerMusic, type VehicleId } from './vehicleAudio';
import {
  VEHICLE_SPRITES,
  VEHICLE_THUMBS,
  loadedSpriteUrls,
  markSpriteLoaded,
  preloadVehicleSprite,
  useVehicleArtMode,
  type VehicleArtMode,
} from './vehicleSprites';
import './vehicleworld.css';
import { CarTrackTrail } from './CarTrackTrail';
import { Vehicle360, useHasSpin } from './Vehicle360';

export type VehicleSpec = {
  id: VehicleId;
  name: string;
  ja: string;
  emoji: string;
  soundWord: string;
  color: string;
  bg: string;
  motion: 'drive' | 'fly' | 'blast';
};

export const VEHICLES: VehicleSpec[] = [
  { id: 'dump-truck', name: 'Dump Truck', ja: 'ダンプカー', emoji: '🚚', soundWord: 'Beep beep! Dump!', color: '#F59E0B', bg: '#FEF3C7', motion: 'drive' },
  { id: 'bulldozer', name: 'Bulldozer', ja: 'ブルドーザー', emoji: '🚜', soundWord: 'Chug chug! Push!', color: '#EAB308', bg: '#FEF9C3', motion: 'drive' },
  { id: 'fire-truck', name: 'Fire Truck', ja: 'しょうぼうしゃ', emoji: '🚒', soundWord: 'Woo-ooo! Splash!', color: '#DC2626', bg: '#FEE2E2', motion: 'drive' },
  { id: 'ambulance', name: 'Ambulance', ja: 'きゅうきゅうしゃ', emoji: '🚑', soundWord: 'Wee-ooo! Wee-ooo!', color: '#EF4444', bg: '#FEE2E2', motion: 'drive' },
  { id: 'police-car', name: 'Police Car', ja: 'パトカー', emoji: '🚓', soundWord: 'Whoop! Whoop!', color: '#2563EB', bg: '#DBEAFE', motion: 'drive' },
  { id: 'monster-truck', name: 'Monster Truck', ja: 'モンスタートラック', emoji: '🚙', soundWord: 'VROOOOM! Jump!', color: '#9333EA', bg: '#F3E8FF', motion: 'drive' },
  { id: 'excavator', name: 'Excavator', ja: 'ショベルカー', emoji: '🦾', soundWord: 'Dig dig! Scoop!', color: '#D97706', bg: '#FEF3C7', motion: 'drive' },
  { id: 'crane', name: 'Crane', ja: 'クレーンしゃ', emoji: '🏗️', soundWord: 'Up, up, up!', color: '#EA580C', bg: '#FFEDD5', motion: 'drive' },
  { id: 'tow-truck', name: 'Tow Truck', ja: 'レッカーしゃ', emoji: '🛻', soundWord: 'Honk honk! Pull!', color: '#059669', bg: '#D1FAE5', motion: 'drive' },
  { id: 'garbage-truck', name: 'Garbage Truck', ja: 'ごみしゅうしゅうしゃ', emoji: '🚛', soundWord: 'Beep beep! Crunch!', color: '#16A34A', bg: '#DCFCE7', motion: 'drive' },
  { id: 'school-bus', name: 'School Bus', ja: 'スクールバス', emoji: '🚌', soundWord: 'Beep beep! All aboard!', color: '#CA8A04', bg: '#FEF9C3', motion: 'drive' },
  { id: 'train', name: 'Train', ja: 'でんしゃ', emoji: '🚂', soundWord: 'Choo-choo!', color: '#B91C1C', bg: '#FFE4E6', motion: 'drive' },
  { id: 'helicopter', name: 'Helicopter', ja: 'ヘリコプター', emoji: '🚁', soundWord: 'Whup-whup! Fly!', color: '#D97706', bg: '#FEF3C7', motion: 'fly' },
  { id: 'rocket', name: 'Rocket', ja: 'ロケット', emoji: '🚀', soundWord: '3, 2, 1, Blastoff!', color: '#E11D48', bg: '#FFE4E6', motion: 'blast' },
];

/** Chunky, joyful animated vehicles — instant SVG cartoon placeholder fading smoothly to bundled Colab 3D sprites */
export function VehicleArt({
  id,
  acting = false,
  className = '',
  artMode,
  size = 'stage',
  onSpriteLoad,
}: {
  id: VehicleId;
  acting?: boolean;
  className?: string;
  artMode?: VehicleArtMode | undefined;
  size?: 'stage' | 'thumb' | undefined;
  onSpriteLoad?: (() => void) | undefined;
}) {
  const [sharedMode] = useVehicleArtMode();
  const mode = artMode ?? sharedMode;
  const src = size === 'thumb' ? VEHICLE_THUMBS[id] : VEHICLE_SPRITES[id];
  const w = size === 'thumb' ? 200 : 480;
  const h = size === 'thumb' ? 150 : 360;
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [loaded, setLoaded] = useState(() => loadedSpriteUrls.has(src));

  useEffect(() => {
    setImgFailed(false);
    const already = loadedSpriteUrls.has(src) || Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0);
    if (already) markSpriteLoaded(src);
    setLoaded(already);
  }, [src, mode]);

  if (mode === 'studio' && !imgFailed) {
    return (
      <span className={`vg-art-slot${size === 'thumb' ? ' is-thumb' : ''}${!loaded ? ' is-overlay' : ''}`}>
        {!loaded && (
          <CartoonVehicleSvg
            id={id}
            acting={acting}
            className={`vg-art-placeholder${className ? ` ${className}` : ''}`}
          />
        )}
        <img
          ref={imgRef}
          src={src}
          alt=""
          width={w}
          height={h}
          loading={size === 'thumb' ? 'lazy' : 'eager'}
          decoding="async"
          fetchPriority={size === 'stage' ? 'high' : 'auto'}
          onLoad={() => {
            markSpriteLoaded(src);
            setLoaded(true);
            onSpriteLoad?.();
          }}
          onError={() => setImgFailed(true)}
          className={`vg-custom-img${loaded ? ' is-ready' : ''}${acting ? ' is-act' : ''}${className ? ` ${className}` : ''}`}
          draggable={false}
        />
      </span>
    );
  }

  return <CartoonVehicleSvg id={id} acting={acting} className={className} />;
}

function CartoonVehicleSvg({
  id,
  acting = false,
  className = '',
}: {
  id: VehicleId;
  acting?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 220"
      className={`vg-svg vg-${id}${acting ? ' is-act' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="180" cy="196" rx="128" ry="13" fill="rgba(22,32,63,0.16)" />

      {id === 'dump-truck' && (
        <g className="vg-body">
          <g className="vg-dump-bed">
            <path d="M52 136 L74 72 L205 72 L198 136 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
            <path d="M62 88 H196" stroke="#D97706" strokeWidth="6" />
            <circle cx="98" cy="66" r="12" fill="#F97316" className="vg-rock r1" />
            <circle cx="128" cy="60" r="14" fill="#38BDF8" className="vg-rock r2" />
            <circle cx="158" cy="66" r="11" fill="#A855F7" className="vg-rock r3" />
          </g>
          <path d="M206 146 V84 Q206 72 220 72 H276 L304 108 V146 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <path d="M222 86 H268 L288 110 H222 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <rect x="64" y="138" width="244" height="22" rx="8" fill="#334155" stroke="#1E293B" strokeWidth="5" />
          <circle cx="304" cy="130" r="8" fill="#FEF08A" stroke="#1E293B" strokeWidth="4" />
          <g className="vg-wheel" style={{ transformOrigin: '112px 168px' }}><circle cx="112" cy="168" r="28" fill="#1E293B" /><circle cx="112" cy="168" r="13" fill="#CBD5E1" /><path d="M112 155 V181 M99 168 H125" stroke="#475569" strokeWidth="4" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '256px 168px' }}><circle cx="256" cy="168" r="28" fill="#1E293B" /><circle cx="256" cy="168" r="13" fill="#CBD5E1" /><path d="M256 155 V181 M243 168 H269" stroke="#475569" strokeWidth="4" /></g>
        </g>
      )}

      {id === 'bulldozer' && (
        <g className="vg-body">
          <rect x="218" y="48" width="14" height="46" rx="5" fill="#475569" stroke="#1E293B" strokeWidth="5" />
          <circle cx="225" cy="34" r="12" fill="#E2E8F0" className="vg-puff" />
          <rect x="108" y="64" width="96" height="72" rx="14" fill="#FACC15" stroke="#1E293B" strokeWidth="6" />
          <rect x="122" y="78" width="68" height="40" rx="8" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <rect x="196" y="90" width="76" height="52" rx="10" fill="#EAB308" stroke="#1E293B" strokeWidth="6" />
          <g className="vg-blade">
            <path d="M258 134 L296 146" stroke="#475569" strokeWidth="10" strokeLinecap="round" />
            <path d="M294 94 Q326 128 312 176 H286 Q300 132 280 100 Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          </g>
          <rect x="84" y="142" width="184" height="46" rx="23" fill="#334155" stroke="#1E293B" strokeWidth="6" />
          {[112, 152, 192, 232].map((cx) => (
            <circle key={cx} cx={cx} cy="165" r="14" fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
          ))}
        </g>
      )}

      {id === 'fire-truck' && (
        <g className="vg-body">
          {/* Extending ladder + water splash */}
          <g className="vg-ladder">
            <path d="M78 88 L226 42" stroke="#E2E8F0" strokeWidth="16" strokeLinecap="round" />
            <path d="M78 88 L226 42" stroke="#1E293B" strokeWidth="4" strokeDasharray="10 10" strokeLinecap="round" />
            <path d="M232 42 Q284 22 326 60" fill="none" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" className="vg-water" />
          </g>
          {/* Flashing red siren */}
          <rect x="234" y="64" width="24" height="14" rx="6" fill="#EF4444" stroke="#1E293B" strokeWidth="4" className="vg-siren-red" />
          <circle cx="246" cy="58" r="22" fill="rgba(239,68,68,0.35)" className="vg-siren-glow" />
          {/* Fire engine red body */}
          <path d="M56 158 V92 H214 V76 H276 L306 112 V158 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <rect x="62" y="124" width="238" height="14" fill="#FACC15" />
          <path d="M226 88 H270 L292 114 H226 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <rect x="86" y="102" width="106" height="18" rx="6" fill="#F8FAFC" stroke="#1E293B" strokeWidth="4" />
          <g className="vg-wheel" style={{ transformOrigin: '112px 168px' }}><circle cx="112" cy="168" r="26" fill="#1E293B" /><circle cx="112" cy="168" r="12" fill="#E2E8F0" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '254px 168px' }}><circle cx="254" cy="168" r="26" fill="#1E293B" /><circle cx="254" cy="168" r="12" fill="#E2E8F0" /></g>
        </g>
      )}

      {id === 'ambulance' && (
        <g className="vg-body">
          <rect x="198" y="50" width="38" height="18" rx="8" fill="#EF4444" stroke="#1E293B" strokeWidth="5" className="vg-siren-red" />
          <circle cx="217" cy="46" r="24" fill="rgba(239,68,68,0.35)" className="vg-siren-glow" />
          <path d="M58 158 V76 Q58 64 72 64 H246 L296 106 V158 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <rect x="61" y="124" width="232" height="16" fill="#EF4444" />
          <rect x="124" y="80" width="16" height="44" rx="4" fill="#EF4444" />
          <rect x="110" y="94" width="44" height="16" rx="4" fill="#EF4444" />
          <path d="M222 78 H248 L280 106 H222 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <g className="vg-wheel" style={{ transformOrigin: '116px 168px' }}><circle cx="116" cy="168" r="26" fill="#1E293B" /><circle cx="116" cy="168" r="12" fill="#E2E8F0" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '248px 168px' }}><circle cx="248" cy="168" r="26" fill="#1E293B" /><circle cx="248" cy="168" r="12" fill="#E2E8F0" /></g>
        </g>
      )}

      {id === 'police-car' && (
        <g className="vg-body">
          <rect x="148" y="54" width="26" height="16" rx="6" fill="#EF4444" stroke="#1E293B" strokeWidth="4" className="vg-siren-red" />
          <rect x="174" y="54" width="26" height="16" rx="6" fill="#2563EB" stroke="#1E293B" strokeWidth="4" className="vg-siren-blue" />
          <circle cx="174" cy="54" r="28" fill="rgba(59,130,246,0.32)" className="vg-siren-glow" />
          <path d="M56 156 V116 L104 72 H234 L276 112 L308 122 V156 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="6" strokeLinejoin="round" />
          <rect x="122" y="106" width="112" height="46" rx="6" fill="#FFFFFF" />
          <polygon points="178,114 183,124 194,125 186,133 188,144 178,138 168,144 170,133 162,125 173,124" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M114 82 H168 V106 H94 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="4" />
          <path d="M180 82 H228 L254 106 H180 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="4" />
          <g className="vg-wheel" style={{ transformOrigin: '112px 166px' }}><circle cx="112" cy="166" r="26" fill="#0F172A" /><circle cx="112" cy="166" r="12" fill="#CBD5E1" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '252px 166px' }}><circle cx="252" cy="166" r="26" fill="#0F172A" /><circle cx="252" cy="166" r="12" fill="#CBD5E1" /></g>
        </g>
      )}

      {id === 'monster-truck' && (
        <g className="vg-body vg-monster-jump">
          <path d="M108 128 V150 M252 128 V150" stroke="#FACC15" strokeWidth="10" strokeDasharray="6 4" />
          <path d="M68 126 V90 H136 L166 56 H244 L268 88 H302 V126 Z" fill="#9333EA" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <path d="M168 68 H236 L252 90 H154 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <path d="M84 114 L118 98 L112 110 L146 98 L116 118 L122 108 Z" fill="#FACC15" />
          <g className="vg-wheel" style={{ transformOrigin: '108px 158px' }}><circle cx="108" cy="158" r="38" fill="#1E293B" stroke="#0F172A" strokeWidth="6" strokeDasharray="14 6" /><circle cx="108" cy="158" r="17" fill="#FACC15" /><circle cx="108" cy="158" r="7" fill="#1E293B" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '252px 158px' }}><circle cx="252" cy="158" r="38" fill="#1E293B" stroke="#0F172A" strokeWidth="6" strokeDasharray="14 6" /><circle cx="252" cy="158" r="17" fill="#FACC15" /><circle cx="252" cy="158" r="7" fill="#1E293B" /></g>
        </g>
      )}

      {id === 'excavator' && (
        <g className="vg-body">
          {/* Articulated digging boom & scoop bucket */}
          <g className="vg-digger">
            <path d="M188 106 L252 54 L298 112" fill="none" stroke="#F59E0B" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M188 106 L252 54 L298 112" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M290 108 L322 126 Q326 154 294 156 L278 134 Z" fill="#475569" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          </g>
          {/* Cab */}
          <rect x="86" y="70" width="110" height="76" rx="14" fill="#F59E0B" stroke="#1E293B" strokeWidth="6" />
          <rect x="108" y="82" width="66" height="42" rx="8" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          {/* Tracks */}
          <rect x="66" y="144" width="160" height="44" rx="22" fill="#334155" stroke="#1E293B" strokeWidth="6" />
          {[92, 130, 168, 204].map((cx) => (
            <circle key={cx} cx={cx} cy="166" r="13" fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
          ))}
        </g>
      )}

      {id === 'crane' && (
        <g className="vg-body">
          <g className="vg-crane-boom">
            <path d="M152 114 L62 34" stroke="#F97316" strokeWidth="16" strokeLinecap="round" />
            <path d="M152 114 L62 34" stroke="#1E293B" strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round" />
            <line x1="62" y1="34" x2="62" y2="96" stroke="#334155" strokeWidth="4" />
            <polygon points="62,88 68,100 81,102 71,111 74,124 62,118 50,124 53,111 43,102 56,100" fill="#FACC15" stroke="#B45309" strokeWidth="3" className="vg-crane-star" />
          </g>
          <rect x="132" y="96" width="84" height="52" rx="10" fill="#F97316" stroke="#1E293B" strokeWidth="6" />
          <path d="M220 148 V88 H274 L300 116 V148 Z" fill="#FB923C" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <path d="M232 98 H268 L286 118 H232 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <rect x="92" y="144" width="214" height="18" rx="8" fill="#334155" stroke="#1E293B" strokeWidth="5" />
          <g className="vg-wheel" style={{ transformOrigin: '132px 170px' }}><circle cx="132" cy="170" r="24" fill="#1E293B" /><circle cx="132" cy="170" r="11" fill="#CBD5E1" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '258px 170px' }}><circle cx="258" cy="170" r="24" fill="#1E293B" /><circle cx="258" cy="170" r="11" fill="#CBD5E1" /></g>
        </g>
      )}

      {id === 'tow-truck' && (
        <g className="vg-body">
          <g className="vg-tow-arm">
            <path d="M168 128 L78 72" stroke="#10B981" strokeWidth="14" strokeLinecap="round" />
            <line x1="78" y1="72" x2="78" y2="114" stroke="#334155" strokeWidth="4" />
            <path d="M78 114 Q68 128 80 134 Q90 138 88 126" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          </g>
          <rect x="218" y="64" width="22" height="14" rx="6" fill="#FACC15" stroke="#1E293B" strokeWidth="4" className="vg-siren-red" />
          <path d="M188 152 V80 H260 L296 114 V152 Z" fill="#10B981" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <path d="M204 92 H252 L276 114 H204 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <rect x="76" y="132" width="122" height="22" rx="6" fill="#059669" stroke="#1E293B" strokeWidth="6" />
          <g className="vg-wheel" style={{ transformOrigin: '120px 168px' }}><circle cx="120" cy="168" r="26" fill="#1E293B" /><circle cx="120" cy="168" r="12" fill="#CBD5E1" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '252px 168px' }}><circle cx="252" cy="168" r="26" fill="#1E293B" /><circle cx="252" cy="168" r="12" fill="#CBD5E1" /></g>
        </g>
      )}

      {id === 'garbage-truck' && (
        <g className="vg-body">
          {/* Lifting rear compactor chute */}
          <g className="vg-compactor">
            <path d="M52 146 L68 74 H196 V146 Z" fill="#22C55E" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
            <path d="M74 96 H180 M74 118 H180" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
          </g>
          {/* Cab */}
          <path d="M204 148 V84 H270 L300 116 V148 Z" fill="#16A34A" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <path d="M220 96 H262 L284 118 H220 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <rect x="64" y="142" width="240" height="18" rx="6" fill="#334155" stroke="#1E293B" strokeWidth="5" />
          <g className="vg-wheel" style={{ transformOrigin: '112px 168px' }}><circle cx="112" cy="168" r="26" fill="#1E293B" /><circle cx="112" cy="168" r="12" fill="#CBD5E1" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '252px 168px' }}><circle cx="252" cy="168" r="26" fill="#1E293B" /><circle cx="252" cy="168" r="12" fill="#CBD5E1" /></g>
        </g>
      )}

      {id === 'school-bus' && (
        <g className="vg-body">
          {/* Bus body */}
          <path d="M54 156 V76 Q54 64 68 64 H268 L296 108 V156 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          <rect x="58" y="122" width="234" height="10" fill="#1E293B" />
          {/* Windows */}
          {[76, 118, 160, 202].map((wx) => (
            <rect key={wx} x={wx} y="78" width="32" height="32" rx="6" fill="#BAE6FD" stroke="#1E293B" strokeWidth="4" />
          ))}
          <path d="M244 78 H266 L284 108 H244 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="4" />
          {/* Pop-out STOP sign */}
          <circle cx="236" cy="134" r="14" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" className="vg-stop" />
          <g className="vg-wheel" style={{ transformOrigin: '114px 166px' }}><circle cx="114" cy="166" r="26" fill="#1E293B" /><circle cx="114" cy="166" r="12" fill="#CBD5E1" /></g>
          <g className="vg-wheel" style={{ transformOrigin: '250px 166px' }}><circle cx="250" cy="166" r="26" fill="#1E293B" /><circle cx="250" cy="166" r="12" fill="#CBD5E1" /></g>
        </g>
      )}

      {id === 'train' && (
        <g className="vg-body">
          <circle cx="264" cy="40" r="14" fill="#FFFFFF" className="vg-puff" />
          <circle cx="238" cy="28" r="18" fill="#F1F5F9" className="vg-puff p2" />
          <path d="M252 94 L246 54 H282 L276 94 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
          <rect x="64" y="62" width="88" height="92" rx="12" fill="#DC2626" stroke="#1E293B" strokeWidth="6" />
          <rect x="54" y="52" width="108" height="16" rx="8" fill="#FACC15" stroke="#1E293B" strokeWidth="5" />
          <rect x="82" y="80" width="52" height="38" rx="8" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          <rect x="148" y="92" width="144" height="62" rx="14" fill="#2563EB" stroke="#1E293B" strokeWidth="6" />
          <path d="M292 126 L322 154 H292 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          {[104, 178, 248].map((cx) => (
            <g key={cx} className="vg-wheel" style={{ transformOrigin: `${cx}px 168px` }}>
              <circle cx={cx} cy="168" r="24" fill="#1E293B" />
              <circle cx={cx} cy="168" r="11" fill="#FACC15" />
            </g>
          ))}
        </g>
      )}

      {id === 'helicopter' && (
        <g className="vg-body">
          {/* Spinning top rotor blades */}
          <g className="vg-rotor" style={{ transformOrigin: '188px 54px' }}>
            <rect x="76" y="48" width="224" height="10" rx="5" fill="#1E293B" />
            <circle cx="188" cy="53" r="9" fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
          </g>
          <rect x="182" y="54" width="12" height="22" fill="#334155" />
          {/* Tail boom & tail rotor */}
          <path d="M132 106 L64 94 L56 112 L132 126 Z" fill="#0284C7" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="60" cy="96" r="16" fill="none" stroke="#1E293B" strokeWidth="5" strokeDasharray="10 6" className="vg-wheel" style={{ transformOrigin: '60px 96px' }} />
          {/* Cabin bubble */}
          <ellipse cx="192" cy="112" rx="74" ry="42" fill="#0EA5E9" stroke="#1E293B" strokeWidth="6" />
          <path d="M192 78 Q248 80 256 112 H192 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
          {/* Landing skids */}
          <path d="M154 152 L144 172 M224 152 L234 172 M126 172 H256" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
        </g>
      )}

      {id === 'rocket' && (
        <g className="vg-body">
          {/* Glowing rocket flames */}
          <path d="M158 158 Q180 212 202 158 Z" fill="#F97316" className="vg-flame" />
          <path d="M168 158 Q180 194 192 158 Z" fill="#FACC15" className="vg-flame" />
          {/* Fins */}
          <path d="M148 122 L118 158 H152 Z" fill="#E11D48" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M212 122 L242 158 H208 Z" fill="#E11D48" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          {/* Body */}
          <path d="M148 156 V92 Q148 44 180 24 Q212 44 212 92 V156 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="6" strokeLinejoin="round" />
          {/* Nose cone */}
          <path d="M154 68 Q180 26 206 68 Z" fill="#E11D48" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
          {/* Window */}
          <circle cx="180" cy="102" r="20" fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
          <circle cx="174" cy="96" r="6" fill="#FFFFFF" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

export function VehicleGarage() {
  const [idx, setIdx] = useState(0);
  const [acting, setActing] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [musicIdx, setMusicIdx] = useState(-1); // -1 = off, 0..2 = MUSIC_TRACKS
  const [burstKey, setBurstKey] = useState(0);
  const [artMode, toggleArtMode] = useVehicleArtMode();

  const actTimer = useRef<number | null>(null);
  const zoomTimer = useRef<number | null>(null);

  const cur = requiredAt(VEHICLES, idx);
  const [spin, setSpin] = useState(false); /* 🔄 360° view (Dec 5 2026) */
  const hasSpin = useHasSpin(cur.id);

  useEffect(() => {
    if (artMode === 'studio' && loadedSpriteUrls.has(VEHICLE_SPRITES[cur.id])) {
      const nextV = VEHICLES[(idx + 1) % VEHICLES.length];
      if (nextV) preloadVehicleSprite(nextV.id);
    }
  }, [idx, cur.id, artMode]);

  useEffect(() => {
    return () => {
      if (actTimer.current !== null) window.clearTimeout(actTimer.current);
      if (zoomTimer.current !== null) window.clearTimeout(zoomTimer.current);
      stopExplorerMusic();
      stopSpeech();
    };
  }, []);

  const triggerAction = useCallback((v: VehicleSpec) => {
    playVehicleSfx(v.id);
    setActing(false);
    window.requestAnimationFrame(() => setActing(true));
    setBurstKey((k) => k + 1);
    if (actTimer.current !== null) window.clearTimeout(actTimer.current);
    actTimer.current = window.setTimeout(() => setActing(false), 1150);
    try {
      say(v.name);
    } catch { /* ignore */ }
  }, []);

  const pickVehicle = (nextIdx: number) => {
    const v = VEHICLES[nextIdx];
    if (!v) return;
    setIdx(nextIdx);
    triggerAction(v);
  };

  const driveNext = () => {
    if (zooming) return;
    playVehicleSfx(cur.id);
    setZooming(true);
    if (zoomTimer.current !== null) window.clearTimeout(zoomTimer.current);
    zoomTimer.current = window.setTimeout(() => {
      const nextIdx = (idx + 1) % VEHICLES.length;
      setIdx(nextIdx);
      setZooming(false);
      const nextV = VEHICLES[nextIdx];
      if (nextV) {
        try { say(nextV.name); } catch { /* ignore */ }
      }
    }, 680);
  };

  const toggleMusic = () => {
    const nextIdx = musicIdx + 1 >= MUSIC_TRACKS.length ? -1 : musicIdx + 1;
    setMusicIdx(nextIdx);
    if (nextIdx < 0) {
      stopExplorerMusic();
    } else {
      startExplorerMusic(requiredAt(MUSIC_TRACKS, nextIdx).id);
    }
  };
  const curTrack = musicIdx >= 0 ? requiredAt(MUSIC_TRACKS, musicIdx) : null;

  const moveClass = acting
    ? cur.motion === 'fly'
      ? ' is-fly'
      : cur.motion === 'blast'
        ? ' is-blast'
        : ' is-drive'
    : '';

  return (
    <section
      className="vg-wrap"
      aria-label="Truck and Vehicle Garage"
      style={{ '--vg-c': cur.color, '--vg-bg': cur.bg } as React.CSSProperties}
    >
      <CarTrackTrail />
      {/* Sunny interactive road stage */}
      <div className="vg-stage">
        <div className="vg-sky" aria-hidden="true">
          <span className="vg-sun" />
          <span className="vg-cloud c1" />
          <span className="vg-cloud c2" />
        </div>
        <div className="vg-hills" aria-hidden="true" />
        <div className="vg-road" aria-hidden="true">
          <div className={`vg-dashes${acting || zooming ? ' is-fast' : ''}`} />
        </div>

        {/* 3D Trucks / Cartoon style toggle top-left */}
        <button
          type="button"
          data-testid="vg-style-btn"
          className={`vg-style-btn${artMode === 'studio' ? ' is-on' : ''}`}
          onClick={toggleArtMode}
          aria-pressed={artMode === 'studio'}
        >
          {artMode === 'studio' ? '✨ 3D Trucks' : '🎨 Cartoon'}
        </button>

        {/* 3-Track Music Jukebox toggle floating top-right */}
        <button
          type="button"
          className={`vg-music-btn${curTrack ? ' is-on' : ''}`}
          onClick={toggleMusic}
          aria-pressed={Boolean(curTrack)}
        >
          {curTrack ? `${curTrack.emoji} ${curTrack.label}` : '🎵 Music'}
        </button>

        {/* 🔄 360°: the vehicle turns all the way round (drag to turn) */}
        {spin && hasSpin && <Vehicle360 id={cur.id} name={cur.name} />}

        {/* Giant tappable vehicle — drives, flies, or blasts off when clicked! */}
        {!(spin && hasSpin) && <button
          type="button"
          className={`vg-car-btn${zooming ? ' is-zoom' : ''}${moveClass}`}
          onClick={() => triggerAction(cur)}
          aria-label={`Tap ${cur.name}`}
        >
          <VehicleArt
            id={cur.id}
            acting={acting}
            artMode={artMode}
            size="stage"
            onSpriteLoad={() => {
              const nextV = VEHICLES[(idx + 1) % VEHICLES.length];
              if (nextV) preloadVehicleSprite(nextV.id);
            }}
          />
          {burstKey > 0 && acting && (
            <span key={burstKey} className="vg-burst" aria-hidden="true">
              <span>⭐</span><span>✨</span><span>🌟</span><span>🎶</span>
            </span>
          )}
        </button>}

        {/* Big friendly title & sound word */}
        <div className="vg-label">
          <h2>{cur.name}</h2>
          <p>
            <span lang="ja">{cur.ja}</span> · <strong>{cur.soundWord}</strong>
          </p>
        </div>

        {/* Big toddler action controls */}
        <div className="vg-actions">
          <button type="button" className="vg-big-btn vg-honk" onClick={() => triggerAction(cur)}>
            🔊 {cur.soundWord}
          </button>
          {hasSpin && (
            <button
              type="button"
              data-testid="vg-spin-btn"
              className={`vg-big-btn vg-spin${spin ? ' is-on' : ''}`}
              onClick={() => setSpin((v) => !v)}
              aria-pressed={spin}
            >
              🔄 360°
            </button>
          )}
          <button type="button" className="vg-big-btn vg-go" onClick={driveNext}>
            💨 Drive Next ▶
          </button>
        </div>
      </div>

      {/* 14 big chunky vehicle selector cards */}
      <div className="vg-picker" role="tablist" aria-label="Choose a vehicle">
        {VEHICLES.map((v, i) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            className={`vg-card${i === idx ? ' is-on' : ''}`}
            style={{ '--vc': v.color, '--vbg': v.bg } as React.CSSProperties}
            onClick={() => pickVehicle(i)}
          >
            <span className="vg-card-thumb" data-no3d="1" aria-hidden="true">
              <VehicleArt id={v.id} artMode={artMode} size="thumb" className="vg-thumb-art" />
            </span>
            <b>{v.name}</b>
            <small lang="ja">{v.ja}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
