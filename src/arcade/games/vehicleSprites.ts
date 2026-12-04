/* 🚛 Statically bundled Colab 3D vehicle sprites + lightweight card thumbs + ✨ 3D Trucks / 🎨 Cartoon toggle */
import { useEffect, useState } from 'react';
import type { VehicleId } from './vehicleAudio';

import dumpTruck from '../assets/vehicles/dump-truck.webp';
import bulldozer from '../assets/vehicles/bulldozer.webp';
import fireTruck from '../assets/vehicles/fire-truck.webp';
import ambulance from '../assets/vehicles/ambulance.webp';
import policeCar from '../assets/vehicles/police-car.webp';
import monsterTruck from '../assets/vehicles/monster-truck.webp';
import excavator from '../assets/vehicles/excavator.webp';
import crane from '../assets/vehicles/crane.webp';
import towTruck from '../assets/vehicles/tow-truck.webp';
import garbageTruck from '../assets/vehicles/garbage-truck.webp';
import schoolBus from '../assets/vehicles/school-bus.webp';
import train from '../assets/vehicles/train.webp';
import helicopter from '../assets/vehicles/helicopter.webp';
import rocket from '../assets/vehicles/rocket.webp';

import dumpTruckThumb from '../assets/vehicles/thumb/dump-truck.webp';
import bulldozerThumb from '../assets/vehicles/thumb/bulldozer.webp';
import fireTruckThumb from '../assets/vehicles/thumb/fire-truck.webp';
import ambulanceThumb from '../assets/vehicles/thumb/ambulance.webp';
import policeCarThumb from '../assets/vehicles/thumb/police-car.webp';
import monsterTruckThumb from '../assets/vehicles/thumb/monster-truck.webp';
import excavatorThumb from '../assets/vehicles/thumb/excavator.webp';
import craneThumb from '../assets/vehicles/thumb/crane.webp';
import towTruckThumb from '../assets/vehicles/thumb/tow-truck.webp';
import garbageTruckThumb from '../assets/vehicles/thumb/garbage-truck.webp';
import schoolBusThumb from '../assets/vehicles/thumb/school-bus.webp';
import trainThumb from '../assets/vehicles/thumb/train.webp';
import helicopterThumb from '../assets/vehicles/thumb/helicopter.webp';
import rocketThumb from '../assets/vehicles/thumb/rocket.webp';

export const VEHICLE_SPRITES: Record<VehicleId, string> = {
  'dump-truck': dumpTruck,
  bulldozer,
  'fire-truck': fireTruck,
  ambulance,
  'police-car': policeCar,
  'monster-truck': monsterTruck,
  excavator,
  crane,
  'tow-truck': towTruck,
  'garbage-truck': garbageTruck,
  'school-bus': schoolBus,
  train,
  helicopter,
  rocket,
};

export const VEHICLE_THUMBS: Record<VehicleId, string> = {
  'dump-truck': dumpTruckThumb,
  bulldozer: bulldozerThumb,
  'fire-truck': fireTruckThumb,
  ambulance: ambulanceThumb,
  'police-car': policeCarThumb,
  'monster-truck': monsterTruckThumb,
  excavator: excavatorThumb,
  crane: craneThumb,
  'tow-truck': towTruckThumb,
  'garbage-truck': garbageTruckThumb,
  'school-bus': schoolBusThumb,
  train: trainThumb,
  helicopter: helicopterThumb,
  rocket: rocketThumb,
};

export const loadedSpriteUrls = new Set<string>();
const preloadedIds = new Set<VehicleId>();

export function markSpriteLoaded(url: string): void {
  loadedSpriteUrls.add(url);
}

/** Idle-preload a vehicle's big stage sprite so clicking Drive Next swaps instantaneously. */
export function preloadVehicleSprite(id: VehicleId): void {
  if (typeof window === 'undefined' || preloadedIds.has(id)) return;
  const src = VEHICLE_SPRITES[id];
  if (loadedSpriteUrls.has(src)) {
    preloadedIds.add(id);
    return;
  }
  preloadedIds.add(id);
  const run = () => {
    try {
      const im = new Image();
      im.onload = () => markSpriteLoaded(src);
      im.src = src;
    } catch { /* ignore */ }
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(run, { timeout: 600 });
  } else {
    window.setTimeout(run, 50);
  }
}

export type VehicleArtMode = 'studio' | 'cartoon';

const STORAGE_KEY = 'tsukuba_vehicle_art_mode';
const listeners = new Set<(mode: VehicleArtMode) => void>();

function readStoredMode(): VehicleArtMode {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === 'cartoon' || raw === 'studio') return raw;
    }
  } catch {
    /* ignore storage failures */
  }
  return 'studio';
}

let currentMode: VehicleArtMode | null = null;

export function getVehicleArtMode(): VehicleArtMode {
  if (currentMode === null) currentMode = readStoredMode();
  return currentMode;
}

export function setVehicleArtMode(mode: VehicleArtMode): void {
  currentMode = mode;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
  } catch {
    /* ignore storage failures */
  }
  listeners.forEach((fn) => fn(mode));
}

export function useVehicleArtMode(): [VehicleArtMode, () => void] {
  const [mode, setMode] = useState<VehicleArtMode>(() => getVehicleArtMode());

  useEffect(() => {
    setMode(getVehicleArtMode());
    listeners.add(setMode);
    return () => {
      listeners.delete(setMode);
    };
  }, []);

  const toggle = () => {
    setVehicleArtMode(getVehicleArtMode() === 'studio' ? 'cartoon' : 'studio');
  };

  return [mode, toggle];
}
