import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandOutroConfig } from '../types';

const FONT_FAMILY = "'Vazirmatn', Tahoma, sans-serif";
const BRAND_GREEN = '#00BD74';
const BRAND_GREEN_GLOW = '#00E593';
const BRAND_CYAN = '#38BDF8';
const BRAND_BG = '#071112';

/**
 * Animated PubLab Brand End-Card Motion Graphic:
 * Automatically appended to the end of every rendered reel.
 * Renders the vector PubLab logo (open book + Pub + emerald LAB with flask cutout)
 * followed by animated website & Telegram/Instagram contact pills.
 */
export const PubLabBrandOutro: React.FC<{
  durationInFrames: number;
  config?: BrandOutroConfig;
}> = ({ durationInFrames, config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const website = config?.website || 'publab.startuplab.site';
  const handle = config?.handle || '@publab_publication';
  const tagline = config?.tagline || 'نسخه کامل کتاب را در پاب‌لب بخوانید';

  const safeDur = Math.max(1, durationInFrames);

  // Shell fade in / fade out
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [Math.max(0, safeDur - 9), safeDur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shellOpacity = Math.min(fadeIn, fadeOut);

  // Ambient background breathing orbs
  const breathe = 1 + Math.sin(frame / 16) * 0.07;
  const orb1X = interpolate(frame, [0, safeDur], [30, 62]);
  const orb2X = interpolate(frame, [0, safeDur], [72, 36]);

  // Choreographed springs
  const topLogoSpring = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 15, stiffness: 150 },
  });
  const labSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 13, stiffness: 165 },
  });
  const dividerW = interpolate(frame, [18, 36], [0, 340], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const taglineSpring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const sitePillSpring = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 15, stiffness: 155 },
  });
  const socialPillSpring = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 15, stiffness: 155 },
  });

  // Subtle luminous pulse inside the flask of "A"
  const flaskPulse = 0.25 + Math.abs(Math.sin(frame * 0.14)) * 0.35;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND_BG,
        opacity: shellOpacity,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      {/* Ambient Emerald & Cyan Orbs */}
      <div
        style={{
          position: 'absolute',
          left: `${orb1X}%`,
          top: '32%',
          width: 820,
          height: 820,
          transform: `translate(-50%, -50%) scale(${breathe})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${BRAND_GREEN}30 0%, ${BRAND_GREEN}0B 45%, transparent 72%)`,
          filter: 'blur(44px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${orb2X}%`,
          top: '68%',
          width: 680,
          height: 680,
          transform: `translate(-50%, -50%) scale(${2 - breathe})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${BRAND_CYAN}22 0%, ${BRAND_CYAN}08 45%, transparent 72%)`,
          filter: 'blur(48px)',
        }}
      />

      {/* Subtle architectural dot backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.16,
          backgroundImage: `radial-gradient(${BRAND_GREEN_GLOW}55 1.5px, transparent 1.5px)`,
          backgroundSize: '42px 42px',
        }}
      />

      {/* Main Centered Stage (Safe-zone friendly for Instagram Reels) */}
      <AbsoluteFill
        style={{
          paddingTop: 220,
          paddingBottom: 340,
          paddingRight: 80,
          paddingLeft: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 38,
        }}
      >
        {/* Vector Animated PubLab Brand Mark */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            filter: `drop-shadow(0 18px 44px ${BRAND_GREEN}24)`,
          }}
        >
          {/* Top Row: Open Book + "Pub" */}
          <div
            style={{
              opacity: topLogoSpring,
              transform: `translateY(${interpolate(topLogoSpring, [0, 1], [-26, 0])}px) scale(${interpolate(topLogoSpring, [0, 1], [0.9, 1])})`,
            }}
          >
            <svg width="560" height="175" viewBox="0 0 560 175" fill="none">
              {/* Open Book Icon (left) */}
              <g
                stroke="#F8FAFC"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Outer cover walls */}
                <path d="M 38 44 L 38 148 C 72 142, 108 148, 128 160 C 148 148, 184 142, 218 148 L 218 76 C 218 52, 232 46, 260 46" />
                {/* Inner book pages */}
                <path d="M 56 32 C 84 32, 112 38, 128 54 C 144 38, 172 32, 200 32 L 200 132 C 172 128, 144 134, 128 148 C 112 134, 84 128, 56 132 Z" />
                {/* Center spine crease */}
                <path d="M 128 54 L 128 148" />
                {/* Subtle accent dot at book spine */}
                <circle cx="128" cy="158" r="5" fill={BRAND_GREEN_GLOW} stroke="none" />
              </g>

              {/* Bold "Pub" Wordmark */}
              <text
                x="252"
                y="148"
                fill="#F8FAFC"
                fontFamily="Inter, 'Segoe UI', Arial, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
              >
                Pub
              </text>
            </svg>
          </div>

          {/* Bottom Row: Bold Emerald "LAB" with Erlenmeyer Flask Cutout in "A" */}
          <div
            style={{
              opacity: labSpring,
              transform: `translateY(${interpolate(labSpring, [0, 1], [32, 0])}px) scale(${interpolate(labSpring, [0, 1], [0.88, 1])})`,
              marginTop: -22,
            }}
          >
            <svg width="560" height="205" viewBox="0 0 560 205" fill="none">
              {/* L */}
              <path
                d="M 42 16 H 96 V 146 H 176 V 192 H 42 Z"
                fill={BRAND_GREEN}
              />

              {/* A with Laboratory Flask Negative-Space Cutout */}
              <g>
                {/* Solid A outer triangle */}
                <path
                  d="M 252 16 H 312 L 386 192 H 326 L 308 144 H 256 L 238 192 H 178 Z"
                  fill={BRAND_GREEN}
                />
                {/* Erlenmeyer Flask Cutout (matches brand bg + luminous pulse) */}
                <path
                  d="M 262 66 H 302 V 78 H 294 V 104 L 324 176 C 327 183, 323 192, 315 192 H 249 C 241 192, 237 183, 240 176 L 270 104 V 78 H 262 Z"
                  fill={BRAND_BG}
                />
                {/* Subtle animated glowing emerald essence inside flask */}
                <path
                  d="M 253 158 L 311 158 L 319 178 C 321 183, 318 188, 313 188 H 251 C 246 188, 243 183, 245 178 Z"
                  fill={BRAND_GREEN_GLOW}
                  opacity={flaskPulse}
                />
              </g>

              {/* B */}
              <path
                d="M 404 16 H 484 C 520 16, 542 34, 542 62 C 542 82, 530 96, 512 101 C 534 106, 548 122, 548 146 C 548 175, 524 192, 486 192 H 404 Z M 456 54 V 85 H 478 C 490 85, 496 79, 496 69.5 C 496 60, 490 54, 478 54 Z M 456 118 V 154 H 482 C 496 154, 503 147, 503 136 C 503 125, 496 118, 482 118 Z"
                fill={BRAND_GREEN}
                fillRule="evenodd"
              />
            </svg>
          </div>
        </div>

        {/* Sweeping Gradient Divider */}
        <div
          style={{
            width: dividerW,
            height: 5,
            borderRadius: 999,
            background: `linear-gradient(90deg, transparent, ${BRAND_GREEN_GLOW}, ${BRAND_CYAN}, transparent)`,
          }}
        />

        {/* Persian Call-to-Action Tagline */}
        <div
          style={{
            opacity: taglineSpring,
            transform: `translateY(${interpolate(taglineSpring, [0, 1], [18, 0])}px)`,
            fontSize: 38,
            fontWeight: 800,
            color: '#F8FAFC',
            textAlign: 'center',
            direction: 'rtl',
            textShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
          }}
        >
          {tagline}
        </div>

        {/* Contact Info Cards (Website + Telegram/Instagram) */}
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            marginTop: 6,
          }}
        >
          {/* Website Card */}
          <div
            style={{
              opacity: sitePillSpring,
              transform: `translateY(${interpolate(sitePillSpring, [0, 1], [26, 0])}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '22px 34px',
              borderRadius: 24,
              backgroundColor: 'rgba(19, 32, 38, 0.85)',
              border: `2px solid ${BRAND_GREEN}88`,
              boxShadow: `0 12px 34px ${BRAND_GREEN}1E`,
              direction: 'rtl',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke={BRAND_GREEN_GLOW} strokeWidth="2" />
                <path
                  d="M2 12H22M12 2C14.5 4.8 16 8.3 16 12C16 15.7 14.5 19.2 12 22C9.5 19.2 8 15.7 8 12C8 8.3 9.5 4.8 12 2Z"
                  stroke={BRAND_GREEN_GLOW}
                  strokeWidth="2"
                />
              </svg>
              <span style={{ fontSize: 27, fontWeight: 700, color: '#94A3B8' }}>وب‌سایت</span>
            </div>
            <span
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: '#F8FAFC',
                direction: 'ltr',
                letterSpacing: 0.4,
              }}
            >
              {website}
            </span>
          </div>

          {/* Telegram & Instagram Card */}
          <div
            style={{
              opacity: socialPillSpring,
              transform: `translateY(${interpolate(socialPillSpring, [0, 1], [26, 0])}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '22px 34px',
              borderRadius: 24,
              backgroundColor: 'rgba(19, 32, 38, 0.85)',
              border: `2px solid ${BRAND_CYAN}77`,
              boxShadow: `0 12px 34px ${BRAND_CYAN}1A`,
              direction: 'rtl',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Instagram Icon */}
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  stroke={BRAND_CYAN}
                  strokeWidth="2"
                />
                <circle cx="12" cy="12" r="4" stroke={BRAND_CYAN} strokeWidth="2" />
                <circle cx="17.5" cy="6.5" r="1.2" fill={BRAND_CYAN} />
              </svg>
              {/* Telegram Paper Plane Icon */}
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 4L2.5 11.2L9.5 13.8L18.5 7.5L12.2 15.6L16.8 20L21 4Z"
                  stroke={BRAND_GREEN_GLOW}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <span style={{ fontSize: 25, fontWeight: 700, color: '#94A3B8' }}>
                تلگرام و اینستاگرام
              </span>
            </div>
            <span
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: BRAND_GREEN_GLOW,
                direction: 'ltr',
                letterSpacing: 0.4,
              }}
            >
              {handle}
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
