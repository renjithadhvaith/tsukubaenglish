import React, { useEffect, useRef, useState } from 'react';
import type { NwObjectKind } from './numberWorldEngine';

import imgApple from '../assets/explorer/apple.webp';
import imgBall from '../assets/explorer/ball.webp';
import imgBalloon from '../assets/explorer/balloon.webp';
import imgBanana from '../assets/explorer/banana.webp';
import imgCarrot from '../assets/explorer/carrot.webp';
import imgCat from '../assets/explorer/cat.webp';
import imgCrayon from '../assets/explorer/crayon.webp';
import imgDog from '../assets/explorer/dog.webp';
import imgElephant from '../assets/explorer/elephant.webp';
import imgFlower from '../assets/explorer/flower.webp';
import imgGiraffe from '../assets/explorer/giraffe.webp';
import imgGrape from '../assets/explorer/grape.webp';
import imgLion from '../assets/explorer/lion.webp';
import imgOrange from '../assets/explorer/orange.webp';
import imgPanda from '../assets/explorer/panda.webp';
import imgPenguin from '../assets/explorer/penguin.webp';
import imgRabbit from '../assets/explorer/rabbit.webp';
import imgStar from '../assets/explorer/star.webp';
import imgStrawberry from '../assets/explorer/strawberry.webp';

/** Bundled glossy 3D Pixar-clay WebP sprites for Little Explorer World animals, fruits & toys. */
export const EXPLORER_SPRITES: Partial<Record<NwObjectKind, string>> = {
  apple: imgApple,
  ball: imgBall,
  balloon: imgBalloon,
  banana: imgBanana,
  carrot: imgCarrot,
  cat: imgCat,
  crayon: imgCrayon,
  dog: imgDog,
  elephant: imgElephant,
  flower: imgFlower,
  giraffe: imgGiraffe,
  grape: imgGrape,
  lion: imgLion,
  orange: imgOrange,
  panda: imgPanda,
  penguin: imgPenguin,
  rabbit: imgRabbit,
  star: imgStar,
  strawberry: imgStrawberry,
};

const loadedExplorerUrls = new Set<string>();

/** Renders a bundled 3D Pixar-clay sprite with an instant emoji placeholder until loaded (or when unmapped). */
export function ExplorerArt({
  kind,
  fallbackEmoji,
  className = '',
  eager = false,
}: {
  kind: NwObjectKind;
  fallbackEmoji: string;
  className?: string;
  eager?: boolean;
}) {
  const src = EXPLORER_SPRITES[kind];
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(() => (src ? loadedExplorerUrls.has(src) : false));

  useEffect(() => {
    setFailed(false);
    if (!src) {
      setLoaded(false);
      return;
    }
    const ready = loadedExplorerUrls.has(src) || Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0);
    if (ready) loadedExplorerUrls.add(src);
    setLoaded(ready);
  }, [src]);

  if (!src || failed) {
    return (
      <span className={`nw-exp-fallback${className ? ` ${className}` : ''}`} aria-hidden="true">
        {fallbackEmoji}
      </span>
    );
  }

  return (
    <span className={`nw-exp-art-slot${className ? ` ${className}` : ''}`} aria-hidden="true">
      {!loaded && <span className="nw-exp-placeholder">{fallbackEmoji}</span>}
      <img
        ref={imgRef}
        src={src}
        alt=""
        width={240}
        height={240}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => {
          loadedExplorerUrls.add(src);
          setLoaded(true);
        }}
        onError={() => setFailed(true)}
        className={`nw-exp-img${loaded ? ' is-ready' : ''}`}
        draggable={false}
      />
    </span>
  );
}
