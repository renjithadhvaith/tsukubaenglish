/* 🚛 Statically bundled Colab 3D vehicle sprites + shared ✨ 3D Trucks / 🎨 Cartoon toggle store */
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
