'use client';

import { useEffect, useRef } from 'react';
import { initParkingUstad } from '@/lib/gameEngine';

declare global {
  interface Window {
    THREE?: unknown;
  }
}

function loadThreeBundle(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.THREE) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-three-bundle="true"]'
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.THREE) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Three.js bundle')),
        { once: true }
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/three-bundle.js';
    script.async = false;
    script.dataset.threeBundle = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Three.js bundle'));
    document.head.appendChild(script);
  });
}

export default function ParkingUstadGame() {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    loadThreeBundle()
      .then(() => {
        if (cancelled) return;
        cleanup = initParkingUstad();
      })
      .catch((err) => {
        console.error('Parking Ustad initialization error:', err);
      });

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <>
      <canvas id="c" />

      <div id="menu" className="ov">
        <div className="mp">
          <h1>
            Parking
            <br />
            Ustad
          </h1>
          <p className="sub">
            3D car parking with Pakistani favourites, Chinese and Japanese cars.
            Plays on phone and PC.
          </p>
          <button className="pri" id="bPlay" type="button">
            Parking levels
          </button>
          <button className="pri" id="bFree" type="button">
            Tokyo Free Roam: open world
          </button>
          <button id="bGarage" type="button">
            Garage: choose car and colour
          </button>
          <div className="mrow">
            <button id="bQ" type="button">
              Graphics
            </button>
            <button id="bSnd" type="button">
              Awaaz
            </button>
            <button id="bFs" type="button">
              Full screen
            </button>
          </div>
          <p className="keys">
            PC: W A S D or arrow keys · Space handbrake / drift · C camera · M
            manual gears (E up, Q down) · P pause
          </p>
        </div>
        <div id="mCar" />
      </div>

      <div id="garage" className="ov hide">
        <div className="gtop">
          <button id="gBack" type="button">
            ← Back
          </button>
          <div>
            <h2 id="gName" />
            <p id="gTag" />
          </div>
          <div id="gStats" />
        </div>
        <div className="gbot">
          <div className="sw" id="gCols">
            <span style={{ color: 'var(--mut)', fontWeight: 700 }}>
              Colour:
            </span>
          </div>
          <div className="gbar">
            <button id="gPrev" aria-label="Previous car" type="button">
              ‹
            </button>
            <div id="gList" />
            <button id="gNext" aria-label="Next car" type="button">
              ›
            </button>
          </div>
          <button className="pri" id="gPick" type="button">
            Drive this one
          </button>
        </div>
      </div>

      <div id="levels" className="ov hide">
        <div className="lw">
          <div className="lh">
            <button id="lBack" type="button">
              ← Back
            </button>
            <h2>Choose level</h2>
          </div>
          <div id="lGrid" />
        </div>
      </div>

      <div id="lb" />

      <div id="hud" className="hide">
        <div className="hl">
          <b id="hLv" />
          <span id="hTime" />
          <span id="hHits" />
        </div>
        <div className="hr">
          <button id="hTod" className="hide" type="button">
            Day
          </button>
          <button id="hMan" type="button">
            Auto
          </button>
          <button id="hCam" type="button">
            Camera
          </button>
          <button id="hPause" aria-label="Pause" type="button">
            ❚❚
          </button>
        </div>
        <div id="mirror" className="hide">
          <span>Rear camera</span>
        </div>
        <div id="msg" />
        <div id="drift" className="hide">
          <small>DRIFT</small>
          <b id="driftV">0</b>
          <span id="driftA">0°</span>
        </div>
        <div id="bar" className="hide">
          <i id="barI" />
        </div>
        <div id="miniW" className="hide" />
        <div id="spd">
          <b id="hSpd">0</b>
          <small>km/h</small>
          <span id="hGear">D</span>
          <i id="rpmB">
            <u id="rpmF" />
          </i>
        </div>
      </div>

      <div id="touch" className="hide">
        <div id="wheel" aria-label="Steering">
          <svg viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#14181e"
              strokeWidth="11"
            />
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#454f5e"
              strokeWidth="2"
            />
            <path
              d="M9 52h27M64 52h27M50 66v26"
              stroke="#14181e"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle
              cx="50"
              cy="51"
              r="15"
              fill="#14181e"
              stroke="#ffd23f"
              strokeWidth="2"
            />
            <text
              x="50"
              y="56"
              textAnchor="middle"
              fontSize="12"
              fontFamily="Russo One,sans-serif"
              fill="#ffd23f"
            >
              PU
            </text>
            <rect x="46" y="3" width="8" height="12" rx="2" fill="#ffd23f" />
          </svg>
        </div>
        <div className="ped">
          <div id="tShift" className="hide" style={{ display: 'grid', gap: 8 }}>
            <button
              id="tUp"
              aria-label="Gear up"
              type="button"
              style={{
                width: 56,
                height: 48,
                background: 'var(--pan)',
              }}
            >
              ▲
            </button>
            <button
              id="tDn"
              aria-label="Gear down"
              type="button"
              style={{
                width: 56,
                height: 48,
                background: 'var(--pan)',
              }}
            >
              ▼
            </button>
          </div>
          <button id="tGear" aria-label="Change gear" type="button">
            D
          </button>
          <button
            id="tHb"
            type="button"
            style={{
              width: 70,
              height: 70,
              background: '#2c2340',
              borderColor: '#55407a',
            }}
          >
            Drift
          </button>
          <button id="tBrake" type="button">
            Brake
          </button>
          <button id="tGas" type="button">
            Gas
          </button>
        </div>
      </div>

      <div id="result" className="ov hide">
        <div className="card">
          <h2 id="rT" />
          <div className="stars" id="rS" />
          <p id="rD" />
          <div className="mrow">
            <button id="rMenu" type="button">
              Menu
            </button>
            <button id="rRetry" type="button">
              Retry
            </button>
            <button className="pri" id="rNext" type="button">
              Next level
            </button>
          </div>
        </div>
      </div>

      <div id="pause" className="ov hide">
        <div className="card">
          <h2>Paused</h2>
          <div className="mrow">
            <button className="pri" id="pRes" type="button">
              Resume
            </button>
            <button id="pRetry" type="button">
              Restart
            </button>
          </div>
          <div className="mrow">
            <button id="pQ" type="button">
              Graphics
            </button>
            <button id="pSnd" type="button">
              Awaaz
            </button>
            <button id="pMenu" type="button">
              Menu
            </button>
          </div>
        </div>
      </div>

      <div id="rot" className="hide">
        Turn your phone sideways (landscape) for the best experience
      </div>
    </>
  );
}
