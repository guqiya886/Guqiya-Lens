if (!globalThis.__guqiyaLensConsoleReady) {
  globalThis.__guqiyaLensConsoleReady = true;

  const DEFAULT_SETTINGS = {
    aspectRatio: "16:9",
    resolution: "1k",
    lingkeImageVersion: "economical",
    imageCount: 1,
    imageGenerationEnabled: true
  };

  const PROMPT_STATE_ORDER = ["idle", "analyzing-1", "analyzing-2", "analyzing-3", "success", "error"];
  const IMAGE_STATE_ORDER = ["idle", "generating", "success", "error"];
  const HISTORY_LIMIT = 10;
  const RATIO_OPTIONS = ["1:1", "4:3", "16:9"];
  const RESOLUTION_OPTIONS = ["1k", "2k", "4k"];
  const STORAGE_KEYS = {
    history: "lens_console_history"
  };
  const PANEL_EDGE_GAP = 14;
  const PANEL_TOP_GAP = 18;
  const PANEL_SNAP_THRESHOLD = 28;
  const PANEL_DRAG_DISABLE_WIDTH = 820;
  const HOVER_TRIGGER_MIN_SIZE = 96;

  const rootHost = document.createElement("div");
  rootHost.id = "guqiya-lens-console-root";
  document.documentElement.append(rootHost);
  const shadow = rootHost.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .gl-root {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 2147483646;
      display: flex;
      align-items: flex-end;
      gap: 14px;
      pointer-events: none;
      font-family: var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      color: #0f172a;
      opacity: 0;
      transform: translateY(14px) scale(0.965);
      transform-origin: right bottom;
      transition:
        opacity 0.18s ease,
        transform 0.2s ease,
        left 0.18s ease,
        top 0.18s ease;
    }

    .gl-root.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .gl-root.is-selecting .gl-console,
    .gl-root.is-selecting .gl-drawer,
    .gl-root.is-selecting .gl-drop-dock {
      opacity: 0;
      pointer-events: none;
      transform: scale(0.96);
    }

    .gl-root.is-dragging {
      transition: none;
      transform: none;
    }

    .gl-root.is-snap-left .gl-console,
    .gl-root.is-snap-right .gl-console {
      border-color: rgba(37, 99, 235, 0.28);
      box-shadow:
        0 40px 84px rgba(15, 23, 42, 0.3),
        0 0 0 1px rgba(37, 99, 235, 0.12),
        inset 0 2px 0 rgba(255, 255, 255, 0.84),
        inset 0 -8px 18px rgba(98, 78, 43, 0.12);
    }

    .gl-console,
    .gl-drawer {
      pointer-events: auto;
    }

    .gl-hover-trigger {
      position: fixed;
      z-index: 2147483647;
      display: none;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 10px;
      padding: 0;
      cursor: pointer;
      background: linear-gradient(180deg, rgba(18, 23, 38, 0.96), rgba(8, 11, 19, 0.98));
      box-shadow:
        0 12px 28px rgba(15, 23, 42, 0.28),
        inset 0 0 0 1px rgba(255,255,255,0.08);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .gl-hover-trigger img {
      width: 18px;
      height: 18px;
      display: block;
      pointer-events: none;
      user-select: none;
      -webkit-user-drag: none;
    }

    .gl-hover-trigger:hover {
      transform: translateY(-1px);
      box-shadow:
        0 14px 32px rgba(15, 23, 42, 0.34),
        inset 0 0 0 1px rgba(96, 165, 250, 0.28);
    }

    .gl-console {
      width: min(420px, calc(100vw - 24px));
      border-radius: 36px;
      padding: 18px 20px 20px;
      background:
        radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0) 24%),
        radial-gradient(circle at 75% 78%, rgba(196, 167, 117, 0.16), rgba(255,255,255,0) 28%),
        linear-gradient(135deg, #f7f1e6 0%, #eee3d0 42%, #f6efe3 100%);
      box-shadow:
        0 34px 70px rgba(15, 23, 42, 0.22),
        inset 0 2px 0 rgba(255, 255, 255, 0.96),
        inset 0 -10px 18px rgba(160, 137, 103, 0.18),
        inset 0 0 0 1px rgba(143, 119, 83, 0.14);
      border: 1px solid rgba(164, 139, 102, 0.18);
      position: relative;
      overflow: hidden;
      transition:
        opacity 0.14s ease,
        box-shadow 0.18s ease,
        border-color 0.18s ease,
        transform 0.18s ease;
    }

    .gl-console::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(160deg, rgba(255,255,255,0.3), rgba(255,255,255,0) 18%),
        radial-gradient(circle at 0 0, rgba(255,255,255,0.18), transparent 20%);
      pointer-events: none;
    }

    .gl-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      position: relative;
      z-index: 1;
      cursor: grab;
      touch-action: none;
    }

    .gl-root.is-dragging .gl-top-row {
      cursor: grabbing;
    }

    .gl-status-cluster {
      display: none;
    }

    .gl-light {
      width: 14px;
      height: 14px;
      border-radius: 999px;
      background: #cbd5e1;
      box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.16);
      transition: background 180ms ease, box-shadow 180ms ease, transform 180ms ease;
      flex: none;
    }

    .gl-light.is-analyzing-1 {
      background: #2563eb;
      box-shadow: 0 0 12px rgba(37, 99, 235, 0.45);
    }

    .gl-light.is-analyzing-2 {
      background: #f97316;
      box-shadow: 0 0 12px rgba(249, 115, 22, 0.45);
    }

    .gl-light.is-analyzing-3 {
      background: #fde047;
      box-shadow: 0 0 12px rgba(253, 224, 71, 0.55);
    }

    .gl-light.is-success {
      background: #22c55e;
      box-shadow: 0 0 14px rgba(34, 197, 94, 0.48);
      transform: scale(1.05);
    }

    .gl-light.is-error {
      background: #ef4444;
      box-shadow: 0 0 14px rgba(239, 68, 68, 0.45);
    }

    .gl-light.is-generating {
      background: linear-gradient(135deg, #2563eb, #22c55e);
      box-shadow: 0 0 14px rgba(59, 130, 246, 0.45);
    }

    .gl-screen {
      position: relative;
      z-index: 1;
      margin: 0 auto;
      width: 100%;
      aspect-ratio: 16 / 11;
      border-radius: 26px;
      background:
        linear-gradient(145deg, #111315, #020304 58%, #1b1d20 100%);
      padding: 12px;
      box-shadow:
        inset 0 0 0 2px rgba(255, 255, 255, 0.03),
        inset 0 0 0 6px rgba(0,0,0,0.36),
        inset 0 -16px 24px rgba(0, 0, 0, 0.48),
        0 8px 18px rgba(15, 23, 42, 0.18);
      cursor: pointer;
      overflow: hidden;
      perspective: 1400px;
    }

    .gl-screen:focus-visible {
      outline: 3px solid rgba(59, 130, 246, 0.7);
      outline-offset: 3px;
    }

    .gl-screen-card {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .gl-screen.is-prompt .gl-screen-card {
      transform: rotateY(180deg);
    }

    .gl-face {
      position: absolute;
      inset: 0;
      border-radius: 16px;
      backface-visibility: hidden;
      overflow: hidden;
      background:
        linear-gradient(180deg, rgba(246,247,249,0.98), rgba(232,236,241,0.99)),
        radial-gradient(circle at top left, rgba(255,255,255,0.6), transparent 28%);
      color: #0f172a;
      display: flex;
      flex-direction: column;
    }

    .gl-face--prompt {
      transform: rotateY(180deg);
      background:
        linear-gradient(180deg, rgba(243,244,246,0.98), rgba(227,232,238,0.99)),
        radial-gradient(circle at top left, rgba(255,255,255,0.65), transparent 30%);
    }

    .gl-face-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 14px 10px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
    }

    .gl-face-head strong {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .gl-pill {
      padding: 5px 9px;
      border-radius: 999px;
      font-size: 10px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: rgba(15, 23, 42, 0.06);
      color: #475569;
    }

    .gl-image-body,
    .gl-prompt-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      padding: 10px;
      gap: 10px;
    }

    .gl-image-preview {
      flex: 1;
      min-height: 0;
      border-radius: 14px;
      background:
        radial-gradient(circle at top left, rgba(255,255,255,0.08), transparent 24%),
        linear-gradient(180deg, #151a1f, #090c0f 55%, #15191e 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      position: relative;
      color: white;
      text-align: center;
      box-shadow:
        inset 0 0 0 1px rgba(255,255,255,0.05),
        inset 0 0 0 6px rgba(7, 10, 13, 0.35),
        inset 0 0 40px rgba(15, 23, 42, 0.36);
    }

    .gl-face--image .gl-image-body {
      padding: 0;
      gap: 0;
    }

    .gl-face--image .gl-image-preview {
      border-radius: 2px;
      box-shadow: none;
    }

    .gl-face--prompt .gl-prompt-body {
      position: relative;
      padding: 0;
      gap: 0;
    }

    .gl-face--prompt .gl-prompt-body textarea {
      flex: none;
      height: calc(100% - 58px);
      min-height: auto;
      margin-bottom: 58px;
      border-radius: 2px;
      transform: none;
      padding-bottom: 14px;
    }

    .gl-image-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-image-empty {
      padding: 20px;
      display: grid;
      gap: 8px;
      justify-items: center;
    }

    .gl-image-empty strong {
      font-size: 14px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-image-empty span {
      max-width: 230px;
      font-size: 12px;
      line-height: 1.45;
      color: rgba(255, 255, 255, 0.78);
    }

    .gl-screen-hud {
      position: absolute;
      inset: 12px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      pointer-events: none;
      z-index: 2;
    }

    .gl-hud-stack {
      display: grid;
      gap: 8px;
      justify-items: start;
    }

    .gl-hud-stack--right {
      justify-items: end;
    }

    .gl-hud-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 26px;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.58);
      color: rgba(248, 250, 252, 0.96);
      box-shadow:
        inset 0 0 0 1px rgba(255,255,255,0.08),
        0 10px 22px rgba(15, 23, 42, 0.16);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .gl-hud-chip span:last-child {
      font-size: 11px;
      letter-spacing: 0.06em;
    }

    .gl-hud-reference {
      width: 54px;
      height: 54px;
      border-radius: 12px;
      background:
        linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04)),
        rgba(15,23,42,0.65);
      overflow: hidden;
      box-shadow:
        inset 0 0 0 1px rgba(255,255,255,0.08),
        0 10px 22px rgba(15, 23, 42, 0.16);
    }

    .gl-hud-reference img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-status-rail {
      position: absolute;
      top: 16px;
      left: 16px;
      width: 8px;
      height: 88px;
      border-radius: 999px;
      background: rgba(255,255,255,0.14);
      overflow: hidden;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
      z-index: 3;
      pointer-events: none;
    }

    .gl-status-rail-fill {
      width: 100%;
      height: 100%;
      background: rgba(148, 163, 184, 0.48);
      transform-origin: bottom center;
      transform: scaleY(0.28);
      transition: background 180ms ease, transform 180ms ease, box-shadow 180ms ease;
    }

    .gl-status-rail-fill.is-analyzing-1 {
      background: #2563eb;
      transform: scaleY(0.4);
      box-shadow: 0 0 16px rgba(37, 99, 235, 0.55);
    }

    .gl-status-rail-fill.is-analyzing-2 {
      background: #f97316;
      transform: scaleY(0.58);
      box-shadow: 0 0 16px rgba(249, 115, 22, 0.55);
    }

    .gl-status-rail-fill.is-analyzing-3 {
      background: #fde047;
      transform: scaleY(0.76);
      box-shadow: 0 0 16px rgba(253, 224, 71, 0.58);
    }

    .gl-status-rail-fill.is-success {
      background: #22c55e;
      transform: scaleY(1);
      box-shadow: 0 0 18px rgba(34, 197, 94, 0.62);
    }

    .gl-status-rail-fill.is-error {
      background: #ef4444;
      transform: scaleY(1);
      box-shadow: 0 0 18px rgba(239, 68, 68, 0.58);
    }

    .gl-status-rail-fill.is-generating {
      background: linear-gradient(180deg, #2563eb, #22c55e);
      transform: scaleY(0.88);
      box-shadow: 0 0 18px rgba(59, 130, 246, 0.58);
    }

    .gl-prompt-body textarea {
      flex: 1;
      width: 100%;
      min-height: 0;
      transform: translateY(-8px);
      resize: none;
      border: 0;
      outline: none;
      border-radius: 14px;
      background: rgba(255,255,255,0.7);
      box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.26);
      padding: 14px;
      font: 500 13px/1.55 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      color: #0f172a;
      scrollbar-width: thin;
      scrollbar-color: rgba(43, 48, 57, 0.72) rgba(214, 218, 224, 0.9);
    }

    .gl-prompt-body textarea::-webkit-scrollbar {
      width: 10px;
    }

    .gl-prompt-body textarea::-webkit-scrollbar-track {
      background: linear-gradient(180deg, rgba(232, 235, 240, 0.98), rgba(214, 219, 227, 0.96));
      border-left: 1px solid rgba(159, 169, 186, 0.3);
      border-radius: 999px;
      box-shadow:
        inset 0 1px 1px rgba(255,255,255,0.7),
        inset 0 -1px 1px rgba(120, 127, 139, 0.12);
    }

    .gl-prompt-body textarea::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #464c57, #252a32 68%);
      border-radius: 999px;
      border: 1px solid rgba(9, 12, 18, 0.16);
      box-shadow:
        inset 0 1px 1px rgba(255,255,255,0.18),
        0 1px 2px rgba(15, 23, 42, 0.16);
    }

    .gl-prompt-body textarea::-webkit-scrollbar-button {
      display: none;
    }

    .gl-prompt-footer {
      position: absolute;
      right: 12px;
      bottom: 10px;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      color: #475569;
    }

    .gl-prompt-footer [data-role="prompt-state-pill"] {
      display: none;
    }

    .gl-prompt-copy {
      border: 0;
      cursor: pointer;
      border-radius: 999px;
      padding: 8px 12px;
      background: #0f172a;
      color: white;
      font: 700 11px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-prompt-ref-mini {
      width: 52px;
      height: 52px;
      border-radius: 12px;
      overflow: hidden;
      background:
        linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(34,197,94,0.12)),
        rgba(15, 23, 42, 0.14);
      box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.2);
    }

    .gl-prompt-ref-mini img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-face--prompt .gl-hud-stack:first-child {
      display: none;
    }

    .gl-face--image .gl-hud-stack:first-child {
      display: none;
    }

    .gl-face--image .gl-hud-stack--right .gl-hud-chip:last-child {
      display: none;
    }

    .gl-face--image .gl-screen-hud {
      inset: 16px 16px auto 16px;
    }

    .gl-face--image .gl-hud-stack--right {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .gl-face--image .gl-hud-stack--right .gl-hud-chip {
      flex: none;
    }

    .gl-face--prompt .gl-screen-hud {
      inset: auto auto 2px 12px;
      justify-content: flex-start;
      align-items: flex-end;
    }

    .gl-face--prompt .gl-hud-stack--right {
      justify-items: start;
    }

    .gl-bottom {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: end;
      gap: 18px;
      margin-top: 22px;
    }

    .gl-dpad {
      position: relative;
      width: 130px;
      height: 130px;
      margin-left: 10px;
      cursor: pointer;
    }

    .gl-dpad::after {
      content: "";
      position: absolute;
      pointer-events: none;
      opacity: 0;
      z-index: 2;
      transition: opacity 90ms ease, transform 110ms ease, box-shadow 110ms ease, background 110ms ease;
    }

    .gl-dpad-arm,
    .gl-dpad-core {
      position: absolute;
      z-index: 1;
      background:
        linear-gradient(180deg, #25282b, #0a0b0d 62%, #202327);
      box-shadow:
        inset 0 2px 2px rgba(255,255,255,0.1),
        inset 0 -2px 2px rgba(0,0,0,0.5),
        0 10px 16px rgba(15, 23, 42, 0.18),
        0 0 0 1px rgba(0,0,0,0.36);
      border: 1px solid rgba(255,255,255,0.04);
      transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
    }

    .gl-dpad-arm--vertical {
      width: 52px;
      height: 118px;
      left: 39px;
      top: 6px;
      border-radius: 18px;
    }

    .gl-dpad-arm--horizontal {
      width: 118px;
      height: 52px;
      left: 6px;
      top: 39px;
      border-radius: 18px;
    }

    .gl-dpad-core {
      width: 42px;
      height: 42px;
      left: 44px;
      top: 44px;
      z-index: 3;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #30343a, #0c0d10 76%);
    }

    .gl-dpad-hit {
      position: absolute;
      border: 0;
      padding: 0;
      margin: 0;
      background: transparent;
      cursor: pointer;
      z-index: 4;
      color: transparent;
      font-size: 0;
      border-radius: 14px;
      transition: background 100ms ease, box-shadow 100ms ease, transform 100ms ease;
    }

    .gl-dpad-hit:hover {
      background: transparent;
    }

    .gl-dpad.is-pressed-up .gl-dpad-hit--up,
    .gl-dpad.is-pressed-right .gl-dpad-hit--right,
    .gl-dpad.is-pressed-down .gl-dpad-hit--down,
    .gl-dpad.is-pressed-left .gl-dpad-hit--left {
      background: transparent;
      box-shadow: none;
    }

    .gl-dpad.is-pressed-up::after {
      opacity: 1;
      left: 39px;
      top: 6px;
      width: 52px;
      height: 38px;
      border-radius: 18px 18px 8px 8px;
      background: linear-gradient(180deg, rgba(8,10,12,0.48), rgba(0,0,0,0.08));
      box-shadow:
        inset 0 4px 6px rgba(0,0,0,0.42),
        inset 0 -1px 1px rgba(255,255,255,0.03);
      transform: translateY(2px);
    }

    .gl-dpad.is-pressed-down::after {
      opacity: 1;
      left: 39px;
      top: 86px;
      width: 52px;
      height: 38px;
      border-radius: 8px 8px 18px 18px;
      background: linear-gradient(180deg, rgba(8,10,12,0.36), rgba(0,0,0,0.14));
      box-shadow:
        inset 0 4px 6px rgba(0,0,0,0.42),
        inset 0 -1px 1px rgba(255,255,255,0.03);
      transform: translateY(2px);
    }

    .gl-dpad.is-pressed-left::after {
      opacity: 1;
      left: 6px;
      top: 39px;
      width: 38px;
      height: 52px;
      border-radius: 18px 8px 8px 18px;
      background: linear-gradient(180deg, rgba(8,10,12,0.4), rgba(0,0,0,0.12));
      box-shadow:
        inset 3px 0 6px rgba(0,0,0,0.42),
        inset -1px 0 1px rgba(255,255,255,0.03);
      transform: translateX(2px);
    }

    .gl-dpad.is-pressed-right::after {
      opacity: 1;
      left: 86px;
      top: 39px;
      width: 38px;
      height: 52px;
      border-radius: 8px 18px 18px 8px;
      background: linear-gradient(180deg, rgba(8,10,12,0.4), rgba(0,0,0,0.12));
      box-shadow:
        inset 3px 0 6px rgba(0,0,0,0.42),
        inset -1px 0 1px rgba(255,255,255,0.03);
      transform: translateX(2px);
    }

    .gl-dpad.is-pressed-up .gl-dpad-core {
      transform: translateY(1px) scale(0.988);
      box-shadow:
        inset 0 3px 5px rgba(0,0,0,0.46),
        0 5px 8px rgba(15,23,42,0.1),
        0 0 0 1px rgba(0,0,0,0.2);
    }

    .gl-dpad.is-pressed-down .gl-dpad-core {
      transform: translateY(1px) scale(0.988);
      box-shadow:
        inset 0 3px 5px rgba(0,0,0,0.46),
        0 5px 8px rgba(15,23,42,0.1),
        0 0 0 1px rgba(0,0,0,0.2);
    }

    .gl-dpad.is-pressed-left .gl-dpad-core {
      transform: translateX(1px) scale(0.988);
      box-shadow:
        inset 2px 0 5px rgba(0,0,0,0.46),
        0 5px 8px rgba(15,23,42,0.1),
        0 0 0 1px rgba(0,0,0,0.2);
    }

    .gl-dpad.is-pressed-right .gl-dpad-core {
      transform: translateX(1px) scale(0.988);
      box-shadow:
        inset 2px 0 5px rgba(0,0,0,0.46),
        0 5px 8px rgba(15,23,42,0.1),
        0 0 0 1px rgba(0,0,0,0.2);
    }

    .gl-dpad-hit--up {
      left: 39px;
      top: 6px;
      width: 52px;
      height: 38px;
    }

    .gl-dpad-hit--right {
      left: 86px;
      top: 39px;
      width: 38px;
      height: 52px;
    }

    .gl-dpad-hit--down {
      left: 39px;
      top: 86px;
      width: 52px;
      height: 38px;
    }

    .gl-dpad-hit--left {
      left: 6px;
      top: 39px;
      width: 38px;
      height: 52px;
    }

    .gl-controls {
      display: grid;
      gap: 6px;
      justify-items: end;
    }

    .gl-center-button {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      background:
        radial-gradient(circle at 38% 34%, #4a5058, #12161b 74%);
      box-shadow:
        inset 0 2px 2px rgba(255,255,255,0.22),
        inset 0 -2px 2px rgba(0,0,0,0.5),
        0 8px 12px rgba(15,23,42,0.16),
        0 0 0 1px rgba(0,0,0,0.24);
      color: transparent;
      align-self: start;
      justify-self: center;
      margin-bottom: 54px;
      transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
    }

    .gl-center-button:hover {
      transform: translateY(-1px);
      filter: brightness(1.03);
    }

    .gl-center-button:active {
      transform: translateY(1px) scale(0.985);
      box-shadow:
        inset 0 1px 2px rgba(255,255,255,0.14),
        inset 0 -1px 2px rgba(0,0,0,0.54),
        0 4px 8px rgba(15,23,42,0.14),
        0 0 0 1px rgba(0,0,0,0.24);
    }

    .gl-abxy {
      position: relative;
      width: 164px;
      height: 164px;
    }

    .gl-btn {
      position: absolute;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      color: #eff6ff;
      font: 800 20px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      box-shadow:
        inset 0 3px 5px rgba(255,255,255,0.26),
        inset 0 -2px 3px rgba(0,0,0,0.28),
        0 12px 16px rgba(15,23,42,0.16),
        0 0 0 1px rgba(0,0,0,0.2);
      transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
      text-shadow: 0 1px 0 rgba(0,0,0,0.18);
    }

    .gl-btn:hover {
      transform: translateY(-1px);
      filter: brightness(1.02);
    }

    .gl-btn:active {
      transform: translateY(2px) scale(0.985);
      box-shadow:
        inset 0 2px 4px rgba(0,0,0,0.24),
        0 5px 8px rgba(15,23,42,0.12),
        0 0 0 1px rgba(0,0,0,0.2);
    }

    .gl-btn--x { top: 4px; left: 50px; background: radial-gradient(circle at 35% 35%, #304cbf, #1b2e8f 72%); }
    .gl-btn--y { top: 50px; left: 4px; background: radial-gradient(circle at 35% 35%, #176d4a, #114633 72%); }
    .gl-btn--a { top: 50px; right: 4px; background: radial-gradient(circle at 35% 35%, #d83834, #8e201d 72%); }
    .gl-btn--b { bottom: 4px; left: 50px; background: radial-gradient(circle at 35% 35%, #f1c40f, #d39e06 72%); color: #1f2937; }

    .gl-btn-label {
      position: absolute;
      font: 700 11px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.08em;
      color: #1d4ed8;
      text-transform: uppercase;
    }

    .gl-label-x { top: 72px; right: 54px; }
    .gl-label-y { top: 118px; right: 112px; }
    .gl-label-a { top: 118px; right: 0; }
    .gl-label-b { bottom: -4px; right: 55px; }

    .gl-slat-row {
      display: flex;
      justify-content: center;
      gap: 24px;
      margin-top: 18px;
      position: relative;
      z-index: 1;
    }

    .gl-mode-corner {
      position: absolute;
      left: 20px;
      bottom: 22px;
      color: #3157c9;
      font: 800 11px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      z-index: 1;
      pointer-events: none;
      text-shadow: 0 1px 0 rgba(255,255,255,0.45);
    }

    .gl-slat {
      width: 72px;
      height: 20px;
      border: 0;
      border-radius: 999px;
      transform: rotate(-32deg);
      background: linear-gradient(180deg, #2a2d31, #0d0f12 70%);
      box-shadow:
        inset 0 2px 2px rgba(255,255,255,0.1),
        inset 0 -1px 2px rgba(0,0,0,0.4),
        0 6px 10px rgba(15,23,42,0.16);
      color: #1d4ed8;
      font: 800 9px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.12em;
      text-transform: uppercase;
      cursor: default;
    }

    .gl-slat:last-child {
      transform: rotate(-32deg);
    }

    .gl-speaker {
      position: absolute;
      right: 26px;
      bottom: 32px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      transform: rotate(-42deg);
    }

    .gl-speaker span {
      width: 6px;
      height: 38px;
      border-radius: 999px;
      background: rgba(193, 171, 135, 0.58);
      box-shadow:
        inset 0 1px 1px rgba(255,255,255,0.35),
        inset 0 -1px 1px rgba(122, 96, 58, 0.25);
    }

    .gl-drawer {
      width: min(250px, calc(100vw - 28px));
      min-height: 360px;
      border-radius: 24px;
      background: rgba(248, 250, 252, 0.96);
      border: 1px solid rgba(148, 163, 184, 0.22);
      box-shadow: 0 28px 50px rgba(15, 23, 42, 0.22);
      overflow: hidden;
      transform: translateX(18px);
      opacity: 0;
      pointer-events: none;
      transition: transform 220ms ease, opacity 220ms ease;
    }

    .gl-drop-dock {
      width: min(268px, calc(100vw - 28px));
      border-radius: 24px;
      background:
        radial-gradient(circle at 18% 18%, rgba(45, 212, 255, 0.16), transparent 36%),
        linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06)),
        rgba(9, 16, 31, 0.84);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow:
        0 24px 80px rgba(2, 6, 23, 0.56),
        inset 0 1px 0 rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(28px) saturate(1.45);
      -webkit-backdrop-filter: blur(28px) saturate(1.45);
      color: #eff6ff;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transform: translateY(12px) scale(0.96);
      transition:
        opacity 0.16s ease,
        transform 0.16s ease,
        box-shadow 0.18s ease,
        border-color 0.18s ease;
    }

    .gl-drop-dock.is-visible {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0) scale(1);
    }

    .gl-drop-dock.is-over {
      border-color: rgba(110, 231, 183, 0.55);
      box-shadow:
        0 30px 92px rgba(2, 6, 23, 0.64),
        0 0 0 1px rgba(45, 212, 255, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.22);
    }

    .gl-drop-card {
      display: grid;
      grid-template-columns: 92px 1fr;
      gap: 14px;
      align-items: center;
      min-height: 128px;
      padding: 14px;
    }

    .gl-drop-preview-wrap {
      display: grid;
      place-items: center;
      min-height: 98px;
      padding: 10px;
      border: 1px dashed rgba(226, 236, 255, 0.28);
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.06);
      transition:
        min-height 0.18s ease,
        border-color 0.18s ease,
        background 0.18s ease;
    }

    .gl-drop-dock.is-over .gl-drop-preview-wrap {
      min-height: 120px;
      border-color: rgba(110, 231, 183, 0.55);
      background: rgba(45, 212, 255, 0.08);
    }

    .gl-drop-preview {
      width: 100%;
      aspect-ratio: 1;
      border-radius: 14px;
      background:
        linear-gradient(135deg, rgba(59, 130, 246, 0.45), rgba(34, 197, 94, 0.2)),
        rgba(255,255,255,0.08);
      background-position: center;
      background-repeat: no-repeat;
      background-size: cover;
    }

    .gl-drop-copy {
      display: grid;
      gap: 6px;
    }

    .gl-drop-copy strong {
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-drop-copy p {
      margin: 0;
      font-size: 12px;
      line-height: 1.5;
      color: rgba(226, 232, 240, 0.88);
    }

    .gl-drop-action {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 4px;
      color: #93c5fd;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-selection-overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: none;
      pointer-events: auto;
      cursor: crosshair;
      background: rgba(15, 23, 42, 0.2);
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }

    .gl-selection-overlay.is-visible {
      display: block;
    }

    .gl-selection-hud {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      padding: 10px 14px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.84);
      color: #f8fafc;
      font: 700 12px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.24);
      pointer-events: none;
    }

    .gl-selection-box {
      position: fixed;
      border: 2px solid #38bdf8;
      background: rgba(56, 189, 248, 0.12);
      box-shadow:
        0 0 0 9999px rgba(15, 23, 42, 0.45),
        inset 0 0 0 1px rgba(255, 255, 255, 0.42);
      display: none;
      pointer-events: none;
    }

    .gl-selection-box.is-visible {
      display: block;
    }

    .gl-screen-overlay {
      position: absolute;
      inset: 0;
      z-index: 5;
      opacity: 0;
      pointer-events: none;
      background:
        radial-gradient(circle at top left, rgba(59,130,246,0.18), transparent 34%),
        linear-gradient(180deg, rgba(15,23,42,0.92), rgba(2,6,23,0.95));
      color: #e2e8f0;
      transition: opacity 180ms ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px;
    }

    .gl-screen-overlay.is-open {
      opacity: 1;
      pointer-events: auto;
    }

    .gl-overlay-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .gl-overlay-head strong {
      font-size: 12px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .gl-overlay-close {
      border: 0;
      background: transparent;
      color: #93c5fd;
      cursor: pointer;
      font: 700 11px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .gl-overlay-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 18px;
    }

    .gl-settings-stack {
      display: grid;
      gap: 18px;
    }

    .gl-overlay-label {
      font-size: 10px;
      color: #93c5fd;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }

    .gl-warning-line {
      font-size: 12px;
      line-height: 1.55;
      color: rgba(226,232,240,0.72);
      max-width: 280px;
    }

    .gl-history-stage {
      flex: 1;
      min-height: 0;
      display: grid;
      gap: 14px;
      grid-template-rows: minmax(0, 1fr) auto;
    }

    .gl-history-main {
      min-height: 0;
      border-radius: 16px;
      overflow: hidden;
      background:
        linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03)),
        rgba(15,23,42,0.64);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    .gl-history-main img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-history-main span {
      font-size: 12px;
      color: rgba(226,232,240,0.78);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-history-strip {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 2px;
    }

    .gl-history-strip button {
      flex: none;
      width: 86px;
      height: 58px;
      border-radius: 12px;
      border: 0;
      overflow: hidden;
      padding: 0;
      cursor: pointer;
      background:
        linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03)),
        rgba(15,23,42,0.64);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
    }

    .gl-history-strip button.is-active {
      box-shadow:
        inset 0 0 0 2px rgba(59,130,246,0.8),
        0 0 18px rgba(59,130,246,0.35);
    }

    .gl-history-strip img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-drop-plus {
      display: inline-grid;
      place-items: center;
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: rgba(255,255,255,0.12);
      font-size: 16px;
      line-height: 1;
    }

    .gl-drawer.is-open {
      transform: translateX(0);
      opacity: 1;
      pointer-events: auto;
    }

    .gl-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      border-bottom: 1px solid rgba(148,163,184,0.24);
    }

    .gl-drawer-head strong {
      font-size: 12px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .gl-close-drawer {
      border: 0;
      background: transparent;
      color: #475569;
      cursor: pointer;
      font: 700 12px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-drawer-body {
      padding: 14px 16px 16px;
      display: grid;
      gap: 16px;
      max-height: 500px;
      overflow: auto;
    }

    .gl-field {
      display: grid;
      gap: 8px;
    }

    .gl-field strong {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
    }

    .gl-choice-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .gl-choice {
      border: 0;
      cursor: pointer;
      border-radius: 999px;
      padding: 8px 12px;
      background: #e2e8f0;
      color: #0f172a;
      font: 700 11px/1 var(--gl-console-font, "Trebuchet MS", "Segoe UI", sans-serif);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .gl-choice.is-active {
      background: #0f172a;
      color: white;
    }

    .gl-history-list {
      display: grid;
      gap: 10px;
    }

    .gl-history-item {
      border: 0;
      border-radius: 16px;
      padding: 10px;
      display: grid;
      gap: 10px;
      background: rgba(15, 23, 42, 0.04);
      cursor: pointer;
      text-align: left;
      color: inherit;
    }

    .gl-history-thumb {
      width: 100%;
      aspect-ratio: 16 / 10;
      border-radius: 12px;
      background: linear-gradient(135deg, #cbd5e1, #e2e8f0);
      overflow: hidden;
    }

    .gl-history-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .gl-history-copy {
      display: grid;
      gap: 4px;
    }

    .gl-history-copy strong {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0f172a;
    }

    .gl-history-copy span {
      font-size: 12px;
      line-height: 1.35;
      color: #475569;
    }

    .gl-history-empty {
      font-size: 12px;
      line-height: 1.5;
      color: #64748b;
      padding: 8px 0 2px;
    }

    .gl-structure-copy {
      white-space: pre-line;
      max-height: 180px;
      overflow: auto;
    }

    @media (max-width: 820px) {
      .gl-root {
        right: 12px;
        left: 12px;
        bottom: 12px;
        justify-content: flex-end;
        transform-origin: center bottom;
      }

      .gl-console {
        width: min(420px, calc(100vw - 24px));
      }

      .gl-drawer {
        position: absolute;
        right: 0;
        bottom: 0;
        min-height: 420px;
      }
    }

    @media (max-width: 520px) {
      .gl-console {
        padding: 18px 16px 18px;
        border-radius: 28px;
      }

      .gl-bottom {
        gap: 8px;
        grid-template-columns: 1fr auto 1fr;
      }

      .gl-dpad {
        width: 106px;
        height: 106px;
      }

      .gl-dpad-arm--vertical {
        width: 42px;
        height: 96px;
        left: 32px;
        top: 5px;
      }

      .gl-dpad-arm--horizontal {
        width: 96px;
        height: 42px;
        left: 5px;
        top: 32px;
      }

      .gl-dpad-core {
        width: 34px;
        height: 34px;
        left: 36px;
        top: 36px;
      }

      .gl-abxy {
        width: 148px;
        height: 148px;
      }

      .gl-btn {
        width: 56px;
        height: 56px;
      }

      .gl-btn--x { top: 4px; left: 46px; }
      .gl-btn--y { top: 46px; left: 4px; }
      .gl-btn--a { top: 46px; right: 4px; }
      .gl-btn--b { bottom: 4px; left: 46px; }

      .gl-center-button {
        width: 52px;
        height: 52px;
        margin-bottom: 48px;
      }

      .gl-label-x { top: 66px; right: 49px; }
      .gl-label-y { top: 108px; right: 102px; }
      .gl-label-a { top: 108px; right: -2px; }
      .gl-label-b { bottom: -2px; right: 49px; }

      .gl-mode-corner {
        left: 14px;
        bottom: 18px;
        font-size: 10px;
      }

    }
  `;

  const app = document.createElement("div");
  app.className = "gl-root";
  app.innerHTML = `
    <section class="gl-console" aria-label="Guqiya Lens Console Prototype">
      <div class="gl-top-row"></div>

      <div class="gl-screen">
        <div class="gl-status-rail"><div class="gl-status-rail-fill" data-role="screen-light"></div></div>
        <div class="gl-screen-card">
          <section class="gl-face gl-face--image" aria-label="Image mode">
            <div class="gl-image-body">
              <div class="gl-image-preview" data-role="image-preview"></div>
              <div class="gl-screen-hud">
                <div class="gl-hud-stack">
                  <div class="gl-hud-chip"><span>Mode</span><span data-role="image-mode-copy">Image</span></div>
                  <div class="gl-hud-chip"><span>Ref</span><span data-role="reference-copy">None</span></div>
                </div>
                <div class="gl-hud-stack gl-hud-stack--right">
                  <div class="gl-hud-chip"><span>Ratio</span><span data-role="ratio-copy">16:9</span></div>
                  <div class="gl-hud-chip"><span>Res</span><span data-role="resolution-copy">1k</span></div>
                  <div class="gl-hud-chip"><span>History</span><span data-role="history-copy">0</span></div>
                </div>
              </div>
            </div>
          </section>

          <section class="gl-face gl-face--prompt" aria-label="Prompt mode">
            <div class="gl-prompt-body">
              <div class="gl-screen-hud">
                <div class="gl-hud-stack">
                  <div class="gl-hud-chip"><span>Mode</span><span data-role="prompt-mode-copy">Prompt</span></div>
                  <div class="gl-hud-chip"><span>Chars</span><span data-role="prompt-length">0</span></div>
                </div>
                <div class="gl-hud-stack gl-hud-stack--right">
                  <div class="gl-prompt-ref-mini" data-role="reference-chip"></div>
                </div>
              </div>
              <textarea data-role="prompt-input" aria-label="Prompt editor" spellcheck="false"></textarea>
              <div class="gl-prompt-footer">
                <span class="gl-overlay-label" data-role="prompt-state-pill">Idle</span>
                <button class="gl-prompt-copy" data-action="copy-prompt" type="button">Copy</button>
              </div>
            </div>
          </section>
        </div>
        <div class="gl-screen-overlay" data-role="screen-overlay"></div>
      </div>

      <div class="gl-bottom">
        <div class="gl-dpad">
          <div class="gl-dpad-arm gl-dpad-arm--vertical"></div>
          <div class="gl-dpad-arm gl-dpad-arm--horizontal"></div>
          <button class="gl-dpad-hit gl-dpad-hit--up" data-action="toggle-prompt-language" type="button" aria-label="Toggle prompt language"></button>
          <button class="gl-dpad-hit gl-dpad-hit--right" data-action="generate-prompt" type="button" aria-label="Generate prompt"></button>
          <button class="gl-dpad-hit gl-dpad-hit--down" data-action="view-structure" type="button" aria-label="View structure"></button>
          <button class="gl-dpad-hit gl-dpad-hit--left" data-action="toggle-prompt-format" type="button" aria-label="Toggle prompt format"></button>
          <div class="gl-dpad-core"></div>
        </div>

        <button class="gl-center-button" data-action="switch-ui-style" type="button" aria-label="Switch UI style"></button>

        <div class="gl-controls">
          <div class="gl-abxy">
            <button class="gl-btn gl-btn--x" data-action="open-settings" type="button" aria-label="Open settings">X</button>
            <button class="gl-btn gl-btn--y" data-action="open-history" type="button" aria-label="Open history">Y</button>
            <button class="gl-btn gl-btn--a" data-action="generate-image" type="button" aria-label="Generate image">A</button>
            <button class="gl-btn gl-btn--b" data-action="capture-reference" type="button" aria-label="Capture reference">B</button>
            <span class="gl-btn-label gl-label-x">X</span>
            <span class="gl-btn-label gl-label-y">Y</span>
            <span class="gl-btn-label gl-label-a">A</span>
            <span class="gl-btn-label gl-label-b">B</span>
          </div>
        </div>
      </div>

      <div class="gl-slat-row" aria-hidden="true">
        <button class="gl-slat" data-action="open-options" type="button" aria-label="Open options"></button>
        <button class="gl-slat" data-action="open-workbench" type="button" aria-label="Open workbench"></button>
      </div>

      <div class="gl-mode-corner" data-role="mode-corner" aria-hidden="true">GUQIYA LENS</div>

      <div class="gl-speaker" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>
    </section>
    <aside class="gl-drop-dock" data-role="drop-dock" aria-hidden="true">
      <div class="gl-drop-card">
        <div class="gl-drop-preview-wrap">
          <div class="gl-drop-preview" data-role="drop-preview"></div>
        </div>
        <div class="gl-drop-copy">
          <strong>Add Reference</strong>
          <p>Drag a page image here to load it into the console as a prompt reference.</p>
          <div class="gl-drop-action">
            <span class="gl-drop-plus">+</span>
            <span data-role="drop-action-text">Drop image here</span>
          </div>
        </div>
      </div>
    </aside>
  `;

  const hoverTrigger = document.createElement("button");
  hoverTrigger.className = "gl-hover-trigger";
  hoverTrigger.type = "button";
  hoverTrigger.setAttribute("aria-label", "Open Guqiya Lens from image");
  hoverTrigger.title = "Open Guqiya Lens from image";
  hoverTrigger.innerHTML = `<img src="${chrome.runtime.getURL("icons/icon-32.png")}" alt="" draggable="false" />`;

  style.textContent += `
    /* Device shell overrides based on J:\\Google\\guqiya_lens_console.html */
    .gl-console {
      --gl-device-scale: 1.14;
      width: min(370px, calc(100vw - 24px));
      min-height: 480px;
      padding: 8px 8px 18px;
      border-radius: 18px 18px 26px 18px;
      transform: scale(var(--gl-device-scale));
      transform-origin: left top;
      background:
        radial-gradient(circle at 18% 10%, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0) 21%),
        radial-gradient(circle at 84% 96%, rgba(200, 166, 114, 0.18), rgba(255, 255, 255, 0) 24%),
        linear-gradient(180deg, #efe4d1 0%, #e9dcc7 54%, #ebdfcb 100%);
      box-shadow:
        inset 3px 3px 5px rgba(255,255,255,0.85),
        inset -3px -3px 6px rgba(0,0,0,0.16),
        0 30px 50px rgba(0, 0, 0, 0.18);
      border: 1px solid rgba(111, 91, 60, 0.12);
    }

    .gl-console::before {
      background:
        linear-gradient(115deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 22%),
        radial-gradient(circle at 0 0, rgba(255,255,255,0.18), transparent 18%);
    }

    .gl-top-row {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 30px;
      margin: 0;
      z-index: 20;
      cursor: grab;
      background: transparent;
    }

    .gl-screen {
      width: 100%;
      height: 235px;
      margin: 0;
      border-radius: 6px;
      padding: 6px 6px 18px 6px;
      background: #111111;
      box-shadow:
        inset 0 3px 6px rgba(0,0,0,0.85),
        0 1px 1px rgba(255,255,255,0.32);
      perspective: 1400px;
      overflow: hidden;
    }

    .gl-screen::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(115deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.06) 18%, rgba(255,255,255,0) 35%);
      pointer-events: none;
      z-index: 6;
    }

    .gl-screen-card,
    .gl-screen-overlay {
      border-radius: 2px;
    }

    .gl-face {
      border-radius: 2px;
    }

    .gl-status-rail {
      display: none;
    }

    .gl-bottom {
      position: relative;
      display: block;
      height: 165px;
      margin-top: 10px;
    }

    .gl-dpad {
      position: absolute;
      left: 22px;
      top: 24px;
      width: 108px;
      height: 108px;
      margin: 0;
      filter: drop-shadow(2px 5px 4px rgba(0,0,0,0.3));
    }

    .gl-dpad-arm,
    .gl-dpad-core {
      border: none;
      box-shadow: none;
    }

    .gl-dpad-arm {
      border-radius: 3px;
      background: linear-gradient(135deg, #2f2f2f, #151515);
    }

    .gl-dpad-arm--vertical {
      width: 32px;
      height: 108px;
      left: 38px;
      top: 0;
    }

    .gl-dpad-arm--horizontal {
      width: 108px;
      height: 32px;
      left: 0;
      top: 38px;
    }

    .gl-dpad-core {
      width: 32px;
      height: 32px;
      left: 38px;
      top: 38px;
      border-radius: 0;
      background: radial-gradient(circle, #252525 20%, #181818 80%);
      z-index: 2;
    }

    .gl-dpad-core::after {
      content: "";
      position: absolute;
      width: 18px;
      height: 18px;
      top: 7px;
      left: 7px;
      border-radius: 50%;
      background: #0c0c0c;
      box-shadow: inset 0 2px 3px rgba(0,0,0,0.6);
    }

    .gl-center-button {
      position: absolute;
      left: 170px;
      top: 40px;
      width: 18px;
      height: 18px;
      margin: 0;
      border: 1px solid #111;
      background: linear-gradient(135deg, #444, #181818);
      box-shadow:
        0 3px 4px rgba(0,0,0,0.35),
        inset 0 1px 1px rgba(255,255,255,0.2);
      z-index: 2;
    }

    .gl-controls {
      display: block;
    }

    .gl-abxy {
      position: absolute;
      right: 22px;
      top: 20px;
      width: 122px;
      height: 122px;
    }

    .gl-btn {
      width: 42px;
      height: 42px;
      font-size: 0;
      color: transparent;
      box-shadow:
        2.5px 4.5px 5px rgba(0,0,0,0.35),
        inset 0 2px 2px rgba(255,255,255,0.45);
      border: 1px solid rgba(0,0,0,0.24);
    }

    .gl-btn--x { top: 0; left: 40px; background: radial-gradient(circle at 35% 35%, #1d4ed8 0%, #0c2361 85%); }
    .gl-btn--y { top: 40px; left: 0; background: radial-gradient(circle at 35% 35%, #047857 0%, #013628 85%); }
    .gl-btn--a { top: 40px; right: 0; background: radial-gradient(circle at 35% 35%, #b91c1c 0%, #520b0b 85%); }
    .gl-btn--b { bottom: 0; left: 40px; background: radial-gradient(circle at 35% 35%, #eab308 0%, #7c4706 85%); }

    .gl-btn-label {
      position: absolute;
      color: #112d61;
      font-size: 11px;
      font-weight: 900;
      font-family: "Impact", "Arial Black", sans-serif;
      letter-spacing: 0.02em;
      text-shadow: 0.5px 0.5px 0 rgba(255,255,255,0.5);
      transform: translateX(-50%);
      text-align: center;
    }

    .gl-label-x { top: 46px; left: 61px; }
    .gl-label-y { top: 88px; left: 21px; }
    .gl-label-a { top: 88px; left: 101px; }
    .gl-label-b { top: 128px; left: 61px; }

    .gl-slat-row {
      position: absolute;
      left: 130px;
      bottom: 18px;
      width: 132px;
      height: 42px;
      display: block;
      margin: 0;
      z-index: 2;
      --gl-slat-angle: -34deg;
    }

    .gl-slat {
      position: absolute;
      width: 46px;
      height: 14px;
      border-radius: 999px;
      transform: rotate(var(--gl-slat-angle));
      transform-origin: center center;
      background: linear-gradient(135deg, #444, #151515);
      box-shadow:
        2px 3px 3.5px rgba(0,0,0,0.35),
        inset 0 1px 1px rgba(255,255,255,0.2);
      color: transparent;
      font-size: 0;
      margin-top: 0;
    }

    .gl-slat:first-child {
      left: 6px;
      top: 14px;
    }

    .gl-slat:last-child {
      left: 68px;
      top: 14px;
    }

    .gl-mode-corner {
      left: 18px;
      bottom: 26px;
      font: 900 11px/1 "Arial Black", "Trebuchet MS", sans-serif;
      letter-spacing: 0.16em;
      color: #3157c9;
      text-shadow: 0.5px 0.5px 0 rgba(255,255,255,0.45);
    }

    .gl-speaker {
      right: 14px;
      bottom: 16px;
      display: flex;
      gap: 5px;
      transform: rotate(-35deg);
    }

    .gl-speaker span {
      width: 4px;
      height: 24px;
      border-radius: 2px;
      background: #cfbeae;
      box-shadow:
        inset 1px 2px 2px rgba(0,0,0,0.5),
        0.5px 0.5px 1px rgba(255,255,255,0.4);
    }

    @media (max-width: 520px) {
      .gl-console {
        --gl-device-scale: 1;
        width: min(344px, calc(100vw - 18px));
        min-height: 456px;
        padding: 8px 8px 16px;
      }

      .gl-screen {
        height: 220px;
      }

      .gl-bottom {
        height: 154px;
      }

      .gl-dpad {
        left: 18px;
        top: 28px;
        width: 98px;
        height: 98px;
      }

      .gl-dpad-arm--vertical {
        width: 28px;
        height: 98px;
        left: 35px;
      }

      .gl-dpad-arm--horizontal {
        width: 98px;
        height: 28px;
        top: 35px;
      }

      .gl-dpad-core {
        width: 28px;
        height: 28px;
        left: 35px;
        top: 35px;
      }

      .gl-dpad-core::after {
        width: 16px;
        height: 16px;
        top: 6px;
        left: 6px;
      }

      .gl-dpad-hit--up {
        left: 35px;
        top: 0;
        width: 28px;
        height: 35px;
      }

      .gl-dpad-hit--right {
        left: 63px;
        top: 35px;
        width: 35px;
        height: 28px;
      }

      .gl-dpad-hit--down {
        left: 35px;
        top: 63px;
        width: 28px;
        height: 35px;
      }

      .gl-dpad-hit--left {
        left: 0;
        top: 35px;
        width: 35px;
        height: 28px;
      }

      .gl-dpad.is-pressed-up::after {
        left: 35px;
        top: 0;
        width: 28px;
        height: 35px;
      }

      .gl-dpad.is-pressed-right::after {
        left: 63px;
        top: 35px;
        width: 35px;
        height: 28px;
      }

      .gl-dpad.is-pressed-down::after {
        left: 35px;
        top: 63px;
        width: 28px;
        height: 35px;
      }

      .gl-dpad.is-pressed-left::after {
        left: 0;
        top: 35px;
        width: 35px;
        height: 28px;
      }

      .gl-center-button {
        left: 154px;
        top: 38px;
      }

      .gl-abxy {
        right: 18px;
        width: 112px;
        height: 112px;
      }

      .gl-btn {
        width: 38px;
        height: 38px;
      }

      .gl-btn--x { left: 37px; }
      .gl-btn--y { top: 37px; }
      .gl-btn--a { top: 37px; }
      .gl-btn--b { left: 37px; }

      .gl-label-x { top: 42px; left: 55px; }
      .gl-label-y { top: 80px; left: 18px; }
      .gl-label-a { top: 80px; left: 92px; }
      .gl-label-b { top: 118px; left: 55px; }

      .gl-slat-row {
        left: 118px;
        bottom: 17px;
        width: 120px;
        height: 38px;
      }

      .gl-slat {
        width: 42px;
        height: 13px;
        font-size: 8px;
      }

      .gl-slat:first-child {
        left: 6px;
        top: 12px;
      }

      .gl-slat:last-child {
        left: 62px;
        top: 12px;
      }

      .gl-mode-corner {
        left: 14px;
        bottom: 24px;
        font-size: 10px;
      }

      .gl-speaker {
        right: 12px;
      }
    }
  `;

  const selectionLayer = document.createElement("div");
  selectionLayer.innerHTML = `
    <div class="gl-selection-overlay" data-role="selection-overlay" aria-hidden="true">
      <div class="gl-selection-hud">Drag to select a screen region - Esc to cancel</div>
      <div class="gl-selection-box" data-role="selection-box"></div>
    </div>
  `;

  shadow.append(style, hoverTrigger);

  const els = {
    root: app,
    hoverTrigger,
    console: app.querySelector(".gl-console"),
    topRow: app.querySelector(".gl-top-row"),
    dpad: app.querySelector(".gl-dpad"),
    screen: app.querySelector(".gl-screen"),
    screenOverlay: app.querySelector('[data-role="screen-overlay"]'),
    dropDock: app.querySelector('[data-role="drop-dock"]'),
    dropPreview: app.querySelector('[data-role="drop-preview"]'),
    dropActionText: app.querySelector('[data-role="drop-action-text"]'),
    selectionOverlay: selectionLayer.querySelector('[data-role="selection-overlay"]'),
    selectionBox: selectionLayer.querySelector('[data-role="selection-box"]'),
    promptInput: app.querySelector('[data-role="prompt-input"]'),
    imagePreview: app.querySelector('[data-role="image-preview"]'),
    promptLength: app.querySelector('[data-role="prompt-length"]'),
    modeCorner: app.querySelector('[data-role="mode-corner"]'),
    imageModeCopy: app.querySelector('[data-role="image-mode-copy"]'),
    promptModeCopy: app.querySelector('[data-role="prompt-mode-copy"]'),
    screenLight: app.querySelector('[data-role="screen-light"]'),
    promptStatePill: app.querySelector('[data-role="prompt-state-pill"]'),
    ratioCopy: app.querySelector('[data-role="ratio-copy"]'),
    resolutionCopy: app.querySelector('[data-role="resolution-copy"]'),
    referenceCopy: app.querySelector('[data-role="reference-copy"]'),
    historyCopy: app.querySelector('[data-role="history-copy"]'),
    referenceChip: app.querySelector('[data-role="reference-chip"]')
  };

  const initialState = {
    screenMode: "image",
    panelVisible: false,
    promptText: "",
    promptLanguage: "zh",
    promptFormat: "full",
    promptBundle: null,
    referenceCapture: null,
    generatedImages: [],
    historyItems: [],
    settings: { ...DEFAULT_SETTINGS },
    rawSettings: {},
    selectionMode: false,
    promptState: "idle",
    imageState: "idle",
    activeDrawer: "none",
    statusMessage: "Press B to capture a reference.",
    promptMessage: "Capture a reference to build a prompt.",
    copiedAt: 0
  };

  let state = initialState;
  let hoverImageTarget = null;
  let dpadPressDirection = "";
  let activePromptRun = 0;
  let activeImageRun = 0;
  let audioContext = null;
  let historyCursor = 0;
  const dragDock = {
    imageUrl: "",
    previewUrl: "",
    hideTimer: null
  };
  const selectionState = {
    active: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0
  };
  const panelDrag = {
    active: false,
    pointerId: null,
    startPointerX: 0,
    startPointerY: 0,
    startPanelX: 0,
    startPanelY: 0,
    x: null,
    y: null,
    side: "right"
  };

  const reducer = (current, action) => {
    switch (action.type) {
      case "HYDRATE":
        return {
          ...current,
          settings: sanitizeSettings(action.payload.settings),
          rawSettings: action.payload.rawSettings || action.payload.settings || {},
          historyItems: Array.isArray(action.payload.history) ? action.payload.history : []
        };
      case "TOGGLE_PANEL":
        return {
          ...current,
          panelVisible: !current.panelVisible,
          activeDrawer: !current.panelVisible ? current.activeDrawer : "none"
        };
      case "TOGGLE_SCREEN_MODE":
        return {
          ...current,
          screenMode: current.screenMode === "image" ? "prompt" : "image"
        };
      case "SET_SCREEN_MODE":
        return {
          ...current,
          screenMode: action.payload.mode === "prompt" ? "prompt" : "image"
        };
      case "OPEN_DRAWER":
        return {
          ...current,
          activeDrawer: action.payload.drawer
        };
      case "CLOSE_DRAWER":
        return {
          ...current,
          activeDrawer: "none"
        };
      case "SET_PROMPT_TEXT":
        return {
          ...current,
          promptText: action.payload.text,
          promptBundle: updatePromptBundle(current.promptBundle, current.promptLanguage, current.promptFormat, action.payload.text)
        };
      case "TOGGLE_PROMPT_LANGUAGE": {
        const promptLanguage = current.promptLanguage === "zh" ? "en" : "zh";
        return {
          ...current,
          promptLanguage,
          promptText: selectPromptText(current.promptBundle, promptLanguage, current.promptFormat, current.promptText)
        };
      }
      case "TOGGLE_PROMPT_FORMAT": {
        const promptFormat = current.promptFormat === "full" ? "structured" : "full";
        return {
          ...current,
          promptFormat,
          promptText: selectPromptText(current.promptBundle, current.promptLanguage, promptFormat, current.promptText)
        };
      }
      case "ENTER_SELECTION_MODE":
        return {
          ...current,
          selectionMode: true,
          activeDrawer: "none",
          statusMessage: "Drag on the page to select a reference region."
        };
      case "EXIT_SELECTION_MODE":
        return {
          ...current,
          selectionMode: false,
          statusMessage: action.payload?.message || current.statusMessage
        };
      case "SET_REFERENCE_CAPTURE":
        return {
          ...current,
          referenceCapture: action.payload.referenceCapture,
          generatedImages: [],
          statusMessage: "Reference captured."
        };
      case "START_PROMPT_ANALYSIS":
        return {
          ...current,
          selectionMode: false,
          screenMode: "prompt",
          promptState: "analyzing-1",
          imageState: "idle",
          statusMessage: "Capturing the selected region and building a prompt...",
          promptMessage: "Stage 1: reading the captured frame."
        };
      case "ADVANCE_PROMPT_ANALYSIS":
        return {
          ...current,
          promptState: action.payload.state,
          promptMessage: action.payload.message,
          statusMessage: action.payload.statusMessage
        };
      case "RESOLVE_PROMPT_ANALYSIS":
        return {
          ...current,
          promptState: "success",
          promptText: selectPromptText(action.payload.promptBundle, current.promptLanguage, current.promptFormat, action.payload.promptText),
          promptBundle: action.payload.promptBundle,
          referenceCapture: action.payload.referenceCapture,
          statusMessage: "Prompt ready. Press A to generate a mock image.",
          promptMessage: "Prompt generated from the current screenshot."
        };
      case "FAIL_PROMPT_ANALYSIS":
        return {
          ...current,
          promptState: "error",
          statusMessage: action.payload.message,
          promptMessage: action.payload.message
        };
      case "START_IMAGE_GENERATION":
        return {
          ...current,
          screenMode: "image",
          imageState: "generating",
          statusMessage: "Rendering a mock image card...",
          promptState: current.promptState === "error" ? "idle" : current.promptState
        };
      case "RESOLVE_IMAGE_GENERATION":
        return {
          ...current,
          imageState: "success",
          generatedImages: action.payload.images,
          statusMessage: "Mock image generated successfully."
        };
      case "FAIL_IMAGE_GENERATION":
        return {
          ...current,
          imageState: "error",
          statusMessage: action.payload.message
        };
      case "SET_HISTORY":
        return {
          ...current,
          historyItems: action.payload.history
        };
      case "UPDATE_SETTINGS":
        return {
          ...current,
          settings: sanitizeSettings({
            ...current.settings,
            ...action.payload.settings
          }),
          rawSettings: {
            ...current.rawSettings,
            ...action.payload.rawSettings
          },
          statusMessage: "Settings updated."
        };
      case "RESTORE_HISTORY_ITEM":
        return {
          ...current,
          promptText: selectPromptText(
            action.payload.item.promptBundle || null,
            current.promptLanguage,
            current.promptFormat,
            action.payload.item.promptText || ""
          ),
          promptBundle: action.payload.item.promptBundle || null,
          referenceCapture: action.payload.item.referenceCapture || null,
          generatedImages: Array.isArray(action.payload.item.generatedImages) ? action.payload.item.generatedImages : [],
          settings: sanitizeSettings(action.payload.item.settings || current.settings),
          screenMode:
            Array.isArray(action.payload.item.generatedImages) && action.payload.item.generatedImages.length > 0
              ? "image"
              : "prompt",
          promptState: "success",
          imageState:
            Array.isArray(action.payload.item.generatedImages) && action.payload.item.generatedImages.length > 0
              ? "success"
              : "idle",
          activeDrawer: "none",
          statusMessage: "History restored into the console."
        };
      case "SET_STATUS":
        return {
          ...current,
          statusMessage: action.payload.message
        };
      case "LOAD_DROPPED_REFERENCE":
        return {
          ...current,
          screenMode: "prompt",
          promptState: "success",
          referenceCapture: action.payload.referenceCapture,
          promptText: action.payload.promptText || current.promptText,
          promptBundle: action.payload.promptBundle || current.promptBundle,
          activeDrawer: "none",
          statusMessage: "Reference image loaded from drag and drop."
        };
      default:
        return current;
    }
  };

  function dispatch(action) {
    state = reducer(state, action);
    render();
  }

  function syncPanelMount() {
    const panelMounted = app.isConnected;
    const selectionMounted = selectionLayer.isConnected;

    if (state.panelVisible || state.selectionMode) {
      if (!panelMounted) {
        shadow.append(app);
      }
      if (!selectionMounted) {
        shadow.append(selectionLayer);
      }
      return;
    }

    if (selectionMounted) {
      selectionLayer.remove();
    }
    if (panelMounted) {
      app.remove();
    }
  }

  render();
  hydrate();
  ensurePanelPosition();
  window.addEventListener("resize", handleWindowResize);
  document.addEventListener("pointermove", handleHoverPointerMove, true);
  document.addEventListener("scroll", updateHoverTriggerPosition, true);
  document.addEventListener("dragstart", handleDocumentDragStart, true);
  document.addEventListener("dragend", handleDocumentDragEnd, true);

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "toggle-console-panel" || message?.type === "toggle-guqiya-panel") {
      dispatch({ type: "TOGGLE_PANEL" });
      sendResponse({ ok: true, data: { visible: state.panelVisible } });
      return true;
    }

    if (message?.type === "console-play-sound") {
      playTone(message.payload?.tone || "success");
      sendResponse({ ok: true, data: { played: true } });
      return true;
    }

    if (message?.type === "open-guqiya-for-url") {
      openConsoleForImageUrl(message.payload || {})
        .then((data) => sendResponse({ ok: true, data }))
        .catch((error) => {
          sendResponse({ ok: false, error: error.message || "Unable to open Guqiya Lens." });
        });
      return true;
    }

    return false;
  });

  shadow.addEventListener("click", (event) => {
    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;

    const action = actionTarget.getAttribute("data-action");
    if (action === "toggle-screen-mode") {
      if (event.target === els.promptInput) return;
      dispatch({ type: "TOGGLE_SCREEN_MODE" });
      return;
    }

    if (action === "switch-ui-style") {
      dispatch({
        type: "SET_STATUS",
        payload: { message: "Retro system active. Modern system is not built yet." }
      });
      return;
    }

    if (action === "copy-prompt") {
      copyPrompt();
      return;
    }

    if (action === "generate-prompt") {
      runPromptGenerationFromCurrentReference();
      return;
    }

    if (action === "toggle-prompt-language") {
      dispatch({ type: "TOGGLE_PROMPT_LANGUAGE" });
      return;
    }

    if (action === "toggle-prompt-format") {
      dispatch({ type: "TOGGLE_PROMPT_FORMAT" });
      return;
    }

    if (action === "view-structure") {
      dispatch({
        type: state.activeDrawer === "structure" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "structure" }
      });
      return;
    }

    if (action === "capture-reference") {
      enterSelectionMode();
      return;
    }

    if (action === "generate-image") {
      runImageGeneration();
      return;
    }

    if (action === "open-settings") {
      dispatch({
        type: state.activeDrawer === "settings" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "settings" }
      });
      return;
    }

    if (action === "open-history") {
      historyCursor = 0;
      dispatch({
        type: state.activeDrawer === "history" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "history" }
      });
      return;
    }

    if (action === "open-options") {
      sendMessage({ type: "open-options" }).catch((error) => {
        dispatch({ type: "SET_STATUS", payload: { message: error.message || "Failed to open options." } });
      });
      return;
    }

    if (action === "open-workbench") {
      sendMessage({
        type: "open-workbench",
        payload: buildWorkbenchPayload()
      }).catch((error) => {
        dispatch({ type: "SET_STATUS", payload: { message: error.message || "Failed to open workbench." } });
      });
      return;
    }

    if (action === "close-drawer") {
      dispatch({ type: "CLOSE_DRAWER" });
      return;
    }

    if (action === "set-ratio") {
      updateSettings({ aspectRatio: actionTarget.getAttribute("data-value") });
      return;
    }

    if (action === "set-resolution") {
      updateSettings({ resolution: actionTarget.getAttribute("data-value") });
      return;
    }

    if (action === "restore-history") {
      const historyId = actionTarget.getAttribute("data-history-id");
      const item = state.historyItems.find((entry) => entry.id === historyId);
      if (item) {
        dispatch({ type: "RESTORE_HISTORY_ITEM", payload: { item } });
      }
      return;
    }

    if (action === "history-focus") {
      const historyId = actionTarget.getAttribute("data-history-id");
      const index = state.historyItems.findIndex((entry) => entry.id === historyId);
      if (index >= 0) {
        historyCursor = index;
        renderScreenOverlay();
      }
    }
  });

  els.promptInput.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  els.hoverTrigger.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!hoverImageTarget) return;
    const referenceCapture = buildReferenceCaptureFromElement(hoverImageTarget);
    if (!referenceCapture?.dataUrl) return;
    await openConsoleForReference(referenceCapture);
  });

  els.promptInput.addEventListener("input", () => {
    dispatch({ type: "SET_PROMPT_TEXT", payload: { text: els.promptInput.value } });
  });

  els.screen.addEventListener("click", handleScreenToggleZoneClick);
  els.dpad.addEventListener("click", handleDpadClick);
  els.dpad.addEventListener("pointerdown", handleDpadPointerDown);
  els.topRow.addEventListener("pointerdown", startPanelDrag);
  els.dropDock.addEventListener("dragover", handleDockDragOver);
  els.dropDock.addEventListener("dragleave", handleDockDragLeave);
  els.dropDock.addEventListener("drop", handleDockDrop);
  els.selectionOverlay.addEventListener("pointerdown", handleSelectionPointerDown);
  window.addEventListener("keydown", handleSelectionKeydown, true);
  window.addEventListener("keydown", handleConsoleKeydown, true);

  function render() {
    syncPanelMount();
    els.root.classList.toggle("is-visible", state.panelVisible);
    els.root.classList.toggle("is-selecting", state.selectionMode);
    els.screen.classList.toggle("is-prompt", state.screenMode === "prompt");
    els.selectionOverlay.classList.toggle("is-visible", state.selectionMode);
    els.selectionOverlay.setAttribute("aria-hidden", state.selectionMode ? "false" : "true");
    els.promptInput.value = state.promptText;
    els.promptLength.textContent = `${state.promptText.length} chars`;
    els.ratioCopy.textContent = state.settings.aspectRatio;
    els.resolutionCopy.textContent = state.settings.resolution;
    els.referenceCopy.textContent = state.referenceCapture ? "Captured" : "None";
    els.historyCopy.textContent = String(state.historyItems.length);
    els.imageModeCopy.textContent = "Image";
    els.promptModeCopy.textContent = `${state.promptLanguage.toUpperCase()} ${state.promptFormat === "full" ? "Full" : "Structured"}`;
    els.modeCorner.textContent = "GUQIYA LENS";
    els.promptStatePill.textContent = labelForPromptState(state.promptState);
    renderStatusLight();
    renderImagePreview();
    renderReferenceChip();
    renderScreenOverlay();
    if (state.panelVisible || state.selectionMode) {
      hideHoverTrigger();
      ensurePanelPosition();
    } else {
      clearDpadPressedDirection();
    }
    if (!state.selectionMode) {
      resetSelectionBox();
    }
  }

  function renderStatusLight() {
    const screenLight = els.screenLight;
    screenLight.className = "gl-status-rail-fill";

    if (PROMPT_STATE_ORDER.includes(state.promptState) && state.promptState !== "idle") {
      if (state.promptState === "success") {
        screenLight.classList.add("is-success");
      } else if (state.promptState === "error") {
        screenLight.classList.add("is-error");
      } else {
        screenLight.classList.add(`is-${state.promptState}`);
      }
      return;
    }

    if (IMAGE_STATE_ORDER.includes(state.imageState) && state.imageState !== "idle") {
      if (state.imageState === "generating") {
        screenLight.classList.add("is-generating");
      } else if (state.imageState === "success") {
        screenLight.classList.add("is-success");
      } else if (state.imageState === "error") {
        screenLight.classList.add("is-error");
      }
    }
  }

  function renderImagePreview() {
    const currentImage = state.generatedImages[0]?.dataUrl || "";
    if (currentImage) {
      els.imagePreview.innerHTML = `<img src="${escapeAttribute(currentImage)}" alt="Generated mock image" />`;
      return;
    }

    els.imagePreview.innerHTML = `
      <div class="gl-image-empty">
        <strong>No image yet</strong>
        <span>Capture a reference with B, refine the prompt, then press A to generate a mock image.</span>
      </div>
    `;
  }

  function renderReferenceChip() {
    if (!state.referenceCapture?.dataUrl) {
      els.referenceChip.innerHTML = "";
      return;
    }

    els.referenceChip.innerHTML = `<img src="${escapeAttribute(state.referenceCapture.dataUrl)}" alt="Captured reference" />`;
  }

  function renderScreenOverlay() {
    if (state.activeDrawer === "none") {
      els.screenOverlay.className = "gl-screen-overlay";
      els.screenOverlay.innerHTML = "";
      return;
    }

    els.screenOverlay.className = "gl-screen-overlay is-open";
    if (state.activeDrawer === "settings") {
      els.screenOverlay.innerHTML = renderSettingsDrawer();
      return;
    }
    if (state.activeDrawer === "history") {
      els.screenOverlay.innerHTML = renderHistoryDrawer();
      return;
    }
    els.screenOverlay.innerHTML = renderStructureDrawer();
  }

  function renderSettingsDrawer() {
    return `
      <div class="gl-overlay-head">
        <strong>System / X</strong>
        <button class="gl-overlay-close" data-action="close-drawer" type="button">Close</button>
      </div>
      <div class="gl-overlay-body">
        <div class="gl-settings-stack">
          <div class="gl-field">
            <strong class="gl-overlay-label">Aspect Ratio</strong>
            <div class="gl-choice-row">
              ${RATIO_OPTIONS.map((ratio) => {
                const active = ratio === state.settings.aspectRatio ? " is-active" : "";
                return `<button class="gl-choice${active}" data-action="set-ratio" data-value="${ratio}" type="button">${ratio}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="gl-field">
            <strong class="gl-overlay-label">Resolution</strong>
            <div class="gl-choice-row">
              ${RESOLUTION_OPTIONS.map((resolution) => {
                const active = resolution === state.settings.resolution ? " is-active" : "";
                return `<button class="gl-choice${active}" data-action="set-resolution" data-value="${resolution}" type="button">${resolution}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="gl-warning-line">Device mode favors a single-surface flow. Higher resolutions increase prototype render cost.</div>
        </div>
      </div>
    `;
  }

  function renderHistoryDrawer() {
    const safeIndex = Math.min(historyCursor, Math.max(state.historyItems.length - 1, 0));
    historyCursor = safeIndex;
    const focused = state.historyItems[safeIndex] || null;
    const mainImage = focused?.generatedImages?.[0]?.dataUrl || focused?.referenceCapture?.dataUrl || "";

    return `
      <div class="gl-overlay-head">
        <strong>History / Y</strong>
        <button class="gl-overlay-close" data-action="close-drawer" type="button">Close</button>
      </div>
      <div class="gl-overlay-body">
        <div class="gl-history-stage">
          <div class="gl-history-main">
            ${
              mainImage
                ? `<img src="${escapeAttribute(mainImage)}" alt="History focus" />`
                : `<span>No saved image yet</span>`
            }
          </div>
          <div class="gl-history-strip">
            ${state.historyItems
              .map((item, index) => {
                const preview = item.generatedImages?.[0]?.dataUrl || item.referenceCapture?.dataUrl || "";
                const active = index === safeIndex ? " is-active" : "";
                return `
                  <button class="${active ? "is-active " : ""}" data-action="history-focus" data-history-id="${escapeAttribute(item.id)}" type="button">
                    ${preview ? `<img src="${escapeAttribute(preview)}" alt="History item" />` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderStructureDrawer() {
    const analysis = state.promptBundle?.analysis;
    const structured = state.promptBundle?.structured || {};
    const language = state.promptLanguage;
    const structuredText = language === "zh" ? structured.zhFull : structured.enFull;

    if (!analysis && !structuredText) {
      return `
        <div class="gl-overlay-head">
          <strong>Structure / Down</strong>
          <button class="gl-overlay-close" data-action="close-drawer" type="button">Close</button>
        </div>
        <div class="gl-overlay-body">
          <div class="gl-history-empty">Generate a prompt first to inspect its structure.</div>
        </div>
      `;
    }

    return `
      <div class="gl-overlay-head">
        <strong>Structure / Down</strong>
        <button class="gl-overlay-close" data-action="close-drawer" type="button">Close</button>
      </div>
      <div class="gl-overlay-body">
        <div class="gl-field">
          <strong class="gl-overlay-label">Structured Prompt</strong>
          <div class="gl-history-empty gl-structure-copy">${escapeHtml(structuredText || "No structured prompt yet.")}</div>
        </div>
        <div class="gl-field">
          <strong class="gl-overlay-label">Visual Analysis</strong>
          <div class="gl-history-empty gl-structure-copy">${escapeHtml(formatAnalysisSummary(analysis))}</div>
        </div>
      </div>
    `;
  }

  function handleScreenToggleZoneClick(event) {
    if (state.activeDrawer !== "none") return;
    if (event.target.closest("button, input, textarea, select, a")) return;
    if (!isInScreenToggleZone(event)) return;
    dispatch({ type: "TOGGLE_SCREEN_MODE" });
  }

  function handleDpadClick(event) {
    event.preventDefault();
    event.stopPropagation();

    const direction = getDpadDirectionFromEvent(event);
    if (!direction) return;

    if (direction === "up") {
      dispatch({ type: "TOGGLE_PROMPT_LANGUAGE" });
      return;
    }

    if (direction === "right") {
      runPromptGenerationFromCurrentReference();
      return;
    }

    if (direction === "left") {
      dispatch({ type: "TOGGLE_PROMPT_FORMAT" });
      return;
    }

    if (direction === "down") {
      dispatch({
        type: state.activeDrawer === "structure" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "structure" }
      });
    }
  }

  function handleDpadPointerDown(event) {
    const direction = getDpadDirectionFromEvent(event);
    if (!direction) return;

    setDpadPressedDirection(direction);

    const clearPressed = (nextEvent) => {
      if (nextEvent.pointerId !== event.pointerId) return;
      clearDpadPressedDirection();
      window.removeEventListener("pointerup", clearPressed, true);
      window.removeEventListener("pointercancel", clearPressed, true);
    };

    window.addEventListener("pointerup", clearPressed, true);
    window.addEventListener("pointercancel", clearPressed, true);
  }

  function setDpadPressedDirection(direction) {
    dpadPressDirection = direction || "";
    els.dpad.classList.toggle("is-pressed-up", dpadPressDirection === "up");
    els.dpad.classList.toggle("is-pressed-right", dpadPressDirection === "right");
    els.dpad.classList.toggle("is-pressed-down", dpadPressDirection === "down");
    els.dpad.classList.toggle("is-pressed-left", dpadPressDirection === "left");
  }

  function clearDpadPressedDirection() {
    setDpadPressedDirection("");
  }

  function getDpadDirectionFromEvent(event) {
    const rect = els.dpad.getBoundingClientRect();
    if (!rect.width || !rect.height) return "";

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;
    const deadZone = Math.min(rect.width, rect.height) * 0.14;

    if (Math.abs(dx) < deadZone && Math.abs(dy) < deadZone) {
      return "";
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? "right" : "left";
    }

    return dy > 0 ? "down" : "up";
  }

  function isInScreenToggleZone(event) {
    const rect = els.screen.getBoundingClientRect();
    const zoneHeight = Math.min(58, rect.height * 0.24);
    return event.clientY >= rect.bottom - zoneHeight;
  }

  function handleSelectionPointerDown(event) {
    if (!state.selectionMode) return;
    if (event.button !== 0) return;
    selectionState.active = true;
    selectionState.startX = event.clientX;
    selectionState.startY = event.clientY;
    selectionState.currentX = event.clientX;
    selectionState.currentY = event.clientY;
    els.selectionOverlay.setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", handleSelectionPointerMove, true);
    window.addEventListener("pointerup", handleSelectionPointerUp, true);
    window.addEventListener("pointercancel", handleSelectionPointerCancel, true);
    updateSelectionBox();
    event.preventDefault();
  }

  function handleSelectionPointerMove(event) {
    if (!state.selectionMode || !selectionState.active) return;
    selectionState.currentX = event.clientX;
    selectionState.currentY = event.clientY;
    updateSelectionBox();
    event.preventDefault();
  }

  async function handleSelectionPointerUp(event) {
    if (!state.selectionMode || !selectionState.active) return;
    selectionState.currentX = event.clientX;
    selectionState.currentY = event.clientY;
    selectionState.active = false;
    els.selectionOverlay.releasePointerCapture?.(event.pointerId);
    detachSelectionPointerListeners();

    const rect = normalizeSelectionRect(
      selectionState.startX,
      selectionState.startY,
      selectionState.currentX,
      selectionState.currentY
    );

    if (!rect || rect.width < 24 || rect.height < 24) {
      exitSelectionMode("Selection canceled. Drag a larger region.");
      return;
    }

    await runPromptAnalysis(rect);
  }

  function handleSelectionPointerCancel(event) {
    if (!state.selectionMode || !selectionState.active) return;
    selectionState.active = false;
    els.selectionOverlay.releasePointerCapture?.(event.pointerId);
    detachSelectionPointerListeners();
    exitSelectionMode("Selection canceled.");
  }

  function handleSelectionKeydown(event) {
    if (!state.selectionMode) return;
    if (event.key !== "Escape") return;
    event.preventDefault();
    exitSelectionMode("Selection canceled.");
  }

  function handleConsoleKeydown(event) {
    if (!state.panelVisible || state.selectionMode) return;
    if (isEditableTarget(event.target)) return;

    const key = event.key.toLowerCase();

    if (key === "escape") {
      if (state.activeDrawer !== "none") {
        event.preventDefault();
        dispatch({ type: "CLOSE_DRAWER" });
      }
      return;
    }

    if (["arrowup", "arrowright", "arrowdown", "arrowleft"].includes(key)) {
      event.preventDefault();
      if (key === "arrowup") {
        dispatch({ type: "TOGGLE_PROMPT_LANGUAGE" });
      } else if (key === "arrowright") {
        runPromptGenerationFromCurrentReference();
      } else if (key === "arrowdown") {
        dispatch({
          type: state.activeDrawer === "structure" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
          payload: { drawer: "structure" }
        });
      } else if (key === "arrowleft") {
        dispatch({ type: "TOGGLE_PROMPT_FORMAT" });
      }
      return;
    }

    if (!["a", "b", "x", "y"].includes(key)) return;
    event.preventDefault();

    if (key === "a") {
      runImageGeneration();
    } else if (key === "b") {
      enterSelectionMode();
    } else if (key === "x") {
      dispatch({
        type: state.activeDrawer === "settings" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "settings" }
      });
    } else if (key === "y") {
      historyCursor = 0;
      dispatch({
        type: state.activeDrawer === "history" ? "CLOSE_DRAWER" : "OPEN_DRAWER",
        payload: { drawer: "history" }
      });
    }
  }

  function updateSelectionBox() {
    const rect = normalizeSelectionRect(
      selectionState.startX,
      selectionState.startY,
      selectionState.currentX,
      selectionState.currentY
    );

    if (!rect) {
      resetSelectionBox();
      return;
    }

    els.selectionBox.classList.add("is-visible");
    els.selectionBox.style.left = `${rect.left}px`;
    els.selectionBox.style.top = `${rect.top}px`;
    els.selectionBox.style.width = `${rect.width}px`;
    els.selectionBox.style.height = `${rect.height}px`;
  }

  function resetSelectionBox() {
    els.selectionBox.classList.remove("is-visible");
    els.selectionBox.style.left = "";
    els.selectionBox.style.top = "";
    els.selectionBox.style.width = "";
    els.selectionBox.style.height = "";
  }

  function detachSelectionPointerListeners() {
    window.removeEventListener("pointermove", handleSelectionPointerMove, true);
    window.removeEventListener("pointerup", handleSelectionPointerUp, true);
    window.removeEventListener("pointercancel", handleSelectionPointerCancel, true);
  }

  function handleHoverPointerMove(event) {
    if (state.panelVisible || state.selectionMode) {
      hideHoverTrigger();
      return;
    }

    if (!(event.target instanceof Element)) {
      hideHoverTrigger();
      return;
    }

    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    if (path.includes(rootHost)) {
      return;
    }

    const nextTarget = findHoverImageTarget(event.target);
    if (!nextTarget) {
      if (!els.hoverTrigger.matches(":hover")) {
        hideHoverTrigger();
      }
      return;
    }

    hoverImageTarget = nextTarget;
    updateHoverTriggerPosition();
  }

  function handleDocumentDragStart(event) {
    const imageUrl = findImageUrlForDrag(event);
    if (!imageUrl) return;

    dragDock.imageUrl = imageUrl;
    dragDock.previewUrl = imageUrl;
    showDropDock(imageUrl);
  }

  function handleDocumentDragEnd() {
    scheduleHideDropDock();
  }

  function showDropDock(previewUrl) {
    clearTimeout(dragDock.hideTimer);
    els.dropPreview.style.backgroundImage = `url("${escapeCssUrl(previewUrl)}")`;
    els.dropActionText.textContent = "Drop image here";
    els.dropDock.classList.add("is-visible");
    els.dropDock.classList.remove("is-over");
  }

  function scheduleHideDropDock(delay = 650) {
    clearTimeout(dragDock.hideTimer);
    dragDock.hideTimer = setTimeout(() => {
      els.dropDock.classList.remove("is-visible", "is-over");
      els.dropPreview.style.backgroundImage = "";
      els.dropActionText.textContent = "Drop image here";
      dragDock.imageUrl = "";
      dragDock.previewUrl = "";
    }, delay);
  }

  function handleDockDragOver(event) {
    event.preventDefault();
    if (!dragDock.imageUrl) return;
    els.dropDock.classList.add("is-over");
    els.dropActionText.textContent = "Release to load";
  }

  function handleDockDragLeave(event) {
    if (event.relatedTarget instanceof Node && els.dropDock.contains(event.relatedTarget)) return;
    els.dropDock.classList.remove("is-over");
    els.dropActionText.textContent = "Drop image here";
  }

  async function handleDockDrop(event) {
    event.preventDefault();
    els.dropDock.classList.remove("is-over");

    const imageUrl = dragDock.imageUrl || findImageUrlForDrag(event);
    if (!imageUrl) {
      scheduleHideDropDock();
      return;
    }

    const referenceCapture = {
      dataUrl: imageUrl,
      label: "Dragged page image",
      capturedAt: Date.now()
    };

    const promptText = [
      "Reference-led concept based on the dragged page image,",
      "preserve the main subject silhouette and composition cues,",
      `format the final image for ${state.settings.aspectRatio} at ${state.settings.resolution},`,
      "with polished color contrast and crisp focal hierarchy."
    ].join(" ");

    dispatch({
      type: "LOAD_DROPPED_REFERENCE",
      payload: { referenceCapture, promptText }
    });
    await pushHistory({
      title: "Dragged Reference",
      summary: "Reference image loaded from the page.",
      promptText,
      referenceCapture,
      generatedImages: [],
      settings: state.settings
    });
    scheduleHideDropDock(180);
  }

  async function hydrate() {
    const [settingsResult, historyResult] = await Promise.all([
      sendMessage({ type: "get-settings" }),
      loadConsoleHistory()
    ]);

    dispatch({
      type: "HYDRATE",
      payload: {
        settings: normalizeConsoleSettings(settingsResult || DEFAULT_SETTINGS),
        rawSettings: settingsResult || {},
        history: historyResult || []
      }
    });
    ensurePanelPosition();
  }

  async function updateSettings(partialSettings) {
    const next = sanitizeSettings({ ...state.settings, ...partialSettings });
    const rawSettings = {
      ...(state.rawSettings || {}),
      aspectRatio: next.aspectRatio,
      imageResolution: next.resolution,
      lingkeImageVersion: next.lingkeImageVersion
    };
    dispatch({ type: "UPDATE_SETTINGS", payload: { settings: next, rawSettings } });
    const saved = await sendMessage({ type: "save-settings", payload: rawSettings });
    dispatch({
      type: "UPDATE_SETTINGS",
      payload: {
        settings: normalizeConsoleSettings(saved || rawSettings),
        rawSettings: saved || rawSettings
      }
    });
  }

  function enterSelectionMode() {
    dispatch({ type: "ENTER_SELECTION_MODE" });
  }

  function exitSelectionMode(message = state.statusMessage) {
    dispatch({ type: "EXIT_SELECTION_MODE", payload: { message } });
    selectionState.active = false;
    detachSelectionPointerListeners();
    resetSelectionBox();
  }

  async function runPromptAnalysis(selectedRect = null) {
    const runId = ++activePromptRun;
    dispatch({ type: "START_PROMPT_ANALYSIS" });

    try {
      const capture = await sendMessage({ type: "capture-visible-tab" });
      if (runId !== activePromptRun) return;

      const dataUrl = selectedRect
        ? await cropCapturedViewport(capture.dataUrl, selectedRect)
        : capture.dataUrl;

      const referenceCapture = {
        dataUrl,
        label: selectedRect ? "Selected screen region" : "Visible tab screenshot",
        capturedAt: capture.capturedAt || Date.now()
      };
      dispatch({ type: "SET_REFERENCE_CAPTURE", payload: { referenceCapture } });

      await wait(260);
      if (runId !== activePromptRun) return;
      dispatch({
        type: "ADVANCE_PROMPT_ANALYSIS",
        payload: {
          state: "analyzing-2",
          message: "Stage 2: detecting composition, lighting and action.",
          statusMessage: "Extracting prompt structure from the screenshot..."
        }
      });

      await wait(280);
      if (runId !== activePromptRun) return;
      dispatch({
        type: "ADVANCE_PROMPT_ANALYSIS",
        payload: {
          state: "analyzing-3",
          message: "Stage 3: shaping a final prompt draft.",
          statusMessage: "Formatting a reusable prompt..."
        }
      });

      await wait(320);
      if (runId !== activePromptRun) return;

      const analysis = await sendMessage({
        type: "analyze-image",
        payload: {
          imageDataUrl: referenceCapture.dataUrl,
          pageUrl: location.href,
          alt: referenceCapture.label,
          source: "console"
        }
      });
      const promptText = extractPromptText(analysis);
      const promptBundle = buildPromptBundle(analysis);
      dispatch({
        type: "RESOLVE_PROMPT_ANALYSIS",
        payload: { promptText, promptBundle, referenceCapture }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "success" } });
      await pushHistory({
        title: "Prompt Capture",
        summary: summarizePrompt(promptText),
        promptText,
        promptBundle,
        referenceCapture,
        generatedImages: [],
        settings: state.settings
      });
    } catch (error) {
      if (runId !== activePromptRun) return;
      dispatch({
        type: "FAIL_PROMPT_ANALYSIS",
        payload: { message: error.message || "Prompt capture failed." }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "error" } }).catch(() => null);
    }
  }

  async function openConsoleForImageUrl(payload) {
    const imageUrl = normalizeDragImageUrl(payload.imageUrl || "");
    if (!imageUrl) {
      dispatch({ type: "TOGGLE_PANEL" });
      return { opened: state.panelVisible };
    }

    const imageElement = findImageElementByUrl(imageUrl);
    const referenceCapture = imageElement
      ? buildReferenceCaptureFromElement(imageElement)
      : {
          dataUrl: imageUrl,
          label: payload.title || document.title || "Page image",
          capturedAt: Date.now()
        };

    if (!referenceCapture?.dataUrl) {
      throw new Error("No usable image found on this page.");
    }

    await openConsoleForReference(referenceCapture);
    return { opened: true };
  }

  async function openConsoleForReference(referenceCapture) {
    hideHoverTrigger();
    if (!state.panelVisible) {
      dispatch({ type: "TOGGLE_PANEL" });
    }
    dispatch({ type: "CLOSE_DRAWER" });
    ensurePanelPosition();
    await runPromptAnalysisForReference(referenceCapture);
  }

  async function runPromptAnalysisForReference(referenceCapture) {
    const runId = ++activePromptRun;
    dispatch({ type: "START_PROMPT_ANALYSIS" });
    dispatch({ type: "SET_REFERENCE_CAPTURE", payload: { referenceCapture } });

    try {
      await wait(260);
      if (runId !== activePromptRun) return;
      dispatch({
        type: "ADVANCE_PROMPT_ANALYSIS",
        payload: {
          state: "analyzing-2",
          message: "Stage 2: detecting composition, lighting and action.",
          statusMessage: "Extracting prompt structure from the image..."
        }
      });

      await wait(280);
      if (runId !== activePromptRun) return;
      dispatch({
        type: "ADVANCE_PROMPT_ANALYSIS",
        payload: {
          state: "analyzing-3",
          message: "Stage 3: shaping a final prompt draft.",
          statusMessage: "Formatting a reusable prompt..."
        }
      });

      await wait(320);
      if (runId !== activePromptRun) return;

      const analysis = await sendMessage({
        type: "analyze-image",
        payload: {
          imageDataUrl: referenceCapture.dataUrl,
          pageUrl: location.href,
          alt: referenceCapture.label,
          source: "hover-trigger"
        }
      });
      const promptText = extractPromptText(analysis);
      const promptBundle = buildPromptBundle(analysis);
      dispatch({
        type: "RESOLVE_PROMPT_ANALYSIS",
        payload: { promptText, promptBundle, referenceCapture }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "success" } });
      await pushHistory({
        title: "Prompt Capture",
        summary: summarizePrompt(promptText),
        promptText,
        promptBundle,
        referenceCapture,
        generatedImages: [],
        settings: state.settings
      });
    } catch (error) {
      if (runId !== activePromptRun) return;
      dispatch({
        type: "FAIL_PROMPT_ANALYSIS",
        payload: { message: error.message || "Prompt capture failed." }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "error" } }).catch(() => null);
    }
  }

  async function runImageGeneration() {
    const promptText = state.promptText.trim();
    if (!promptText) {
      dispatch({
        type: "FAIL_IMAGE_GENERATION",
        payload: { message: "Add or capture a prompt before pressing A." }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "error" } }).catch(() => null);
      return;
    }

    const runId = ++activeImageRun;
    dispatch({ type: "START_IMAGE_GENERATION" });

    try {
      await wait(540);
      if (runId !== activeImageRun) return;
      const images = await generateImages({
        promptText,
        settings: state.settings,
        referenceCapture: state.referenceCapture
      });
      dispatch({ type: "RESOLVE_IMAGE_GENERATION", payload: { images } });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "success" } });
      await pushHistory({
        title: "Mock Image",
        summary: summarizePrompt(promptText),
        promptText,
        promptBundle: state.promptBundle,
        referenceCapture: state.referenceCapture,
        generatedImages: images,
        settings: state.settings
      });
    } catch (error) {
      if (runId !== activeImageRun) return;
      dispatch({
        type: "FAIL_IMAGE_GENERATION",
        payload: { message: error.message || "Mock generation failed." }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "error" } }).catch(() => null);
    }
  }

  async function runPromptGenerationFromCurrentReference() {
    if (!state.referenceCapture?.dataUrl) {
      dispatch({
        type: "FAIL_PROMPT_ANALYSIS",
        payload: { message: "Capture or load a reference image first." }
      });
      await sendMessage({ type: "play-ui-sound", payload: { tone: "error" } }).catch(() => null);
      return;
    }

    await runPromptAnalysisForReference(state.referenceCapture);
  }

  async function pushHistory(entry) {
    const nextHistory = [
      {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        ...entry
      },
      ...state.historyItems
    ].slice(0, HISTORY_LIMIT);

    dispatch({ type: "SET_HISTORY", payload: { history: nextHistory } });
    await saveConsoleHistory(nextHistory);
  }

  async function copyPrompt() {
    const promptText = state.promptText.trim();
    if (!promptText) {
      dispatch({ type: "SET_STATUS", payload: { message: "Nothing to copy yet." } });
      return;
    }

    await navigator.clipboard.writeText(promptText);
    dispatch({ type: "SET_STATUS", payload: { message: "Prompt copied to clipboard." } });
  }

  async function analyzeReference(referenceCapture) {
    const tone = referenceCapture?.dataUrl ? "captured" : "imagined";
    const ratio = state.settings.aspectRatio;
    return [
      `Retro handheld screen composition inspired by a ${tone} gameplay frame,`,
      `focus on a hero subject centered for a ${ratio} composition,`,
      `layered lighting, crisp foreground silhouette, glossy display reflections,`,
      `clean prompt language ready for image generation,`,
      `include strong color contrast, tactile hardware mood, and cinematic atmosphere.`
    ].join(" ");
  }

  async function generateImages(input) {
    const result = await sendMessage({
      type: "generate-image",
      payload: {
        prompt: input.promptText,
        referenceImageDataUrl: input.referenceCapture?.dataUrl || "",
        aspectRatio: input.settings.aspectRatio,
        resolution: input.settings.resolution,
        lingkeImageVersion: input.settings.lingkeImageVersion,
        count: input.settings.imageCount || 1,
        openViewer: false
      }
    });
    return normalizeGeneratedImages(result.images || []);
  }

  async function buildMockImageCard({ promptText, settings, referenceCapture }) {
    const { width, height } = getCanvasSize(settings.aspectRatio);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0f172a");
    gradient.addColorStop(0.45, "#1d4ed8");
    gradient.addColorStop(1, "#22c55e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const overlay = ctx.createRadialGradient(width * 0.2, height * 0.15, 10, width * 0.2, height * 0.15, width * 0.8);
    overlay.addColorStop(0, "rgba(255,255,255,0.22)");
    overlay.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, height);

    if (referenceCapture?.dataUrl) {
      try {
        const image = await loadImage(referenceCapture.dataUrl);
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.drawImage(image, width - 220, 36, 184, 112);
        ctx.restore();
      } catch (_error) {
        // Ignore mock thumbnail load failures.
      }
    }

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = '700 28px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText("Guqiya Lens", 34, 50);
    ctx.font = '600 14px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText(`Mock render | ${settings.aspectRatio} | ${settings.resolution}`, 34, 78);

    const boxY = 108;
    const boxHeight = height - 152;
    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    roundRect(ctx, 28, boxY, width - 56, boxHeight, 22);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = '700 18px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText("Prompt Snapshot", 48, boxY + 36);
    ctx.font = '500 15px "Trebuchet MS", "Segoe UI", sans-serif';
    wrapText(ctx, promptText, 48, boxY + 72, width - 96, 22, 9);

    ctx.fillStyle = "rgba(248,250,252,0.82)";
    ctx.font = '500 13px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText(`Generated ${formatTimestamp(Date.now())}`, 48, height - 26);

    return canvas.toDataURL("image/png");
  }

  function getCanvasSize(ratio) {
    switch (ratio) {
      case "1:1":
        return { width: 900, height: 900 };
      case "4:3":
        return { width: 960, height: 720 };
      case "16:9":
      default:
        return { width: 1120, height: 630 };
    }
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(/\s+/).filter(Boolean);
    let line = "";
    let lines = 0;

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      const width = ctx.measureText(testLine).width;
      if (width > maxWidth && line) {
        ctx.fillText(line, x, y + lines * lineHeight);
        line = word;
        lines += 1;
        if (lines >= maxLines) {
          ctx.fillText(`${line}...`, x, y + lines * lineHeight);
          return;
        }
      } else {
        line = testLine;
      }
    }

    if (line) {
      ctx.fillText(line, x, y + lines * lineHeight);
    }
  }

  function sanitizeSettings(settings) {
    const resolution = settings.resolution || settings.imageResolution;
    return {
      aspectRatio: RATIO_OPTIONS.includes(settings.aspectRatio) ? settings.aspectRatio : DEFAULT_SETTINGS.aspectRatio,
      resolution: RESOLUTION_OPTIONS.includes(resolution) ? resolution : DEFAULT_SETTINGS.resolution,
      lingkeImageVersion: ["economical", "official"].includes(settings.lingkeImageVersion)
        ? settings.lingkeImageVersion
        : DEFAULT_SETTINGS.lingkeImageVersion,
      imageCount: clamp(Number(settings.imageCount) || DEFAULT_SETTINGS.imageCount, 1, 4),
      imageGenerationEnabled: Boolean(settings.imageGenerationEnabled ?? DEFAULT_SETTINGS.imageGenerationEnabled)
    };
  }

  function normalizeConsoleSettings(settings) {
    return sanitizeSettings({
      ...settings,
      resolution: settings.imageResolution || settings.resolution
    });
  }

  function buildPromptBundle(analysis) {
    return {
      display: {
        zhFull: analysis?.zhPromptFull || analysis?.displayPrompts?.zhFull || "",
        zhShort: analysis?.zhPromptShort || analysis?.displayPrompts?.zhShort || "",
        enFull: analysis?.enPromptFull || analysis?.displayPrompts?.enFull || "",
        enShort: analysis?.enPromptShort || analysis?.displayPrompts?.enShort || ""
      },
      structured: {
        zhFull: analysis?.structuredPrompt?.zhFull || "",
        zhShort: analysis?.structuredPrompt?.zhShort || "",
        enFull: analysis?.structuredPrompt?.enFull || "",
        enShort: analysis?.structuredPrompt?.enShort || ""
      },
      analysis: analysis?.analysis || null
    };
  }

  function selectPromptText(promptBundle, promptLanguage, promptFormat, fallback = "") {
    if (!promptBundle) return fallback || "";
    const languageKey = promptLanguage === "en" ? "enFull" : "zhFull";
    if (promptFormat === "structured") {
      return promptBundle.structured?.[languageKey] || promptBundle.display?.[languageKey] || fallback || "";
    }
    return promptBundle.display?.[languageKey] || promptBundle.structured?.[languageKey] || fallback || "";
  }

  function updatePromptBundle(promptBundle, promptLanguage, promptFormat, text) {
    if (!promptBundle) return promptBundle;
    const languageKey = promptLanguage === "en" ? "enFull" : "zhFull";
    if (promptFormat === "structured") {
      return {
        ...promptBundle,
        structured: {
          ...promptBundle.structured,
          [languageKey]: text
        }
      };
    }
    return {
      ...promptBundle,
      display: {
        ...promptBundle.display,
        [languageKey]: text
      }
    };
  }

  function extractPromptText(analysis) {
    const prompt =
      analysis?.zhPromptFull ||
      analysis?.displayPrompts?.zhFull ||
      analysis?.enPromptFull ||
      analysis?.displayPrompts?.enFull ||
      analysis?.zhPromptShort ||
      analysis?.displayPrompts?.zhShort ||
      analysis?.enPromptShort ||
      analysis?.displayPrompts?.enShort ||
      "";

    if (!prompt.trim()) {
      throw new Error("Analysis completed without a usable prompt.");
    }

    return prompt.trim();
  }

  function normalizeGeneratedImages(images) {
    return images
      .map((image) => {
        if (image?.dataUrl) {
          return { id: image.id || crypto.randomUUID(), dataUrl: image.dataUrl };
        }

        if (image?.base64Data) {
          return {
            id: image.id || crypto.randomUUID(),
            dataUrl: `data:${image.mimeType || "image/png"};base64,${image.base64Data}`
          };
        }

        return null;
      })
      .filter(Boolean);
  }

  async function loadConsoleHistory() {
    if (!chrome.storage?.local) return [];
    const stored = await chrome.storage.local.get(STORAGE_KEYS.history);
    return Array.isArray(stored[STORAGE_KEYS.history]) ? stored[STORAGE_KEYS.history] : [];
  }

  async function saveConsoleHistory(history) {
    if (!chrome.storage?.local) return;
    await chrome.storage.local.set({ [STORAGE_KEYS.history]: history });
  }

  function buildWorkbenchPayload() {
    return {
      imageDataUrl: state.referenceCapture?.dataUrl || "",
      pageUrl: location.href,
      title: state.referenceCapture?.label || document.title || "Guqiya Lens",
      userPrompt: state.promptText || ""
    };
  }

  function labelForPromptState(promptState) {
    switch (promptState) {
      case "analyzing-1":
        return "Stage 1";
      case "analyzing-2":
        return "Stage 2";
      case "analyzing-3":
        return "Stage 3";
      case "success":
        return "Ready";
      case "error":
        return "Error";
      default:
        return "Idle";
    }
  }

  function labelForImageState(imageState) {
    switch (imageState) {
      case "generating":
        return "Generating";
      case "success":
        return "Success";
      case "error":
        return "Error";
      default:
        return "Idle";
    }
  }

  function summarizePrompt(promptText) {
    const trimmed = promptText.trim();
    return trimmed.length > 68 ? `${trimmed.slice(0, 65)}...` : trimmed;
  }

  function formatAnalysisSummary(analysis) {
    if (!analysis) return "";

    const parts = [
      analysis.subject?.main ? `Subject: ${analysis.subject.main}` : "",
      analysis.subject?.action ? `Action: ${analysis.subject.action}` : "",
      analysis.style?.medium ? `Style: ${analysis.style.medium}` : "",
      analysis.style?.mood ? `Mood: ${analysis.style.mood}` : "",
      analysis.lighting?.effect ? `Lighting: ${analysis.lighting.effect}` : "",
      analysis.camera?.shotType ? `Camera: ${analysis.camera.shotType}` : "",
      analysis.composition?.layout ? `Composition: ${analysis.composition.layout}` : "",
      analysis.environment?.sceneType ? `Environment: ${analysis.environment.sceneType}` : "",
      analysis.rendering?.colorGrade ? `Rendering: ${analysis.rendering.colorGrade}` : ""
    ].filter(Boolean);

    return parts.join("\n");
  }

  function formatTimestamp(timestamp) {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(timestamp);
  }

  function escapeAttribute(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  async function cropCapturedViewport(dataUrl, rect) {
    const image = await loadImage(dataUrl);
    const scaleX = image.naturalWidth / window.innerWidth;
    const scaleY = image.naturalHeight / window.innerHeight;
    const cropLeft = Math.max(0, Math.round(rect.left * scaleX));
    const cropTop = Math.max(0, Math.round(rect.top * scaleY));
    const cropWidth = Math.max(1, Math.round(rect.width * scaleX));
    const cropHeight = Math.max(1, Math.round(rect.height * scaleY));

    const canvas = document.createElement("canvas");
    canvas.width = cropWidth;
    canvas.height = cropHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      image,
      cropLeft,
      cropTop,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    return canvas.toDataURL("image/png");
  }

  function sendMessage(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (!response?.ok) {
          reject(new Error(response?.error || "Unknown extension error."));
          return;
        }

        resolve(response.data);
      });
    });
  }

  function playTone(tone) {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;

    if (!audioContext) {
      audioContext = new AudioContextCtor();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => null);
    }

    const now = audioContext.currentTime;
    const gain = audioContext.createGain();
    gain.connect(audioContext.destination);
    gain.gain.setValueAtTime(0.0001, now);

    const notes =
      tone === "error"
        ? [220, 184]
        : [523.25, 659.25, 783.99];

    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      oscillator.type = tone === "error" ? "sawtooth" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, now + index * 0.08);
      oscillator.connect(gain);
      oscillator.start(now + index * 0.08);
      oscillator.stop(now + index * 0.08 + 0.18);
    });

    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  }

  function handleWindowResize() {
    ensurePanelPosition();
    updateHoverTriggerPosition();
  }

  function startPanelDrag(event) {
    if (window.innerWidth <= PANEL_DRAG_DISABLE_WIDTH) return;
    if (!state.panelVisible) return;
    if (event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("button, input, textarea, select, a, [role='button']")) {
      return;
    }

    const rect = els.root.getBoundingClientRect();
    panelDrag.active = true;
    panelDrag.pointerId = event.pointerId;
    panelDrag.startPointerX = event.clientX;
    panelDrag.startPointerY = event.clientY;
    panelDrag.startPanelX = rect.left;
    panelDrag.startPanelY = rect.top;

    els.root.classList.add("is-dragging");
    els.topRow.setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", handlePanelDragMove, true);
    window.addEventListener("pointerup", finishPanelDrag, true);
    window.addEventListener("pointercancel", finishPanelDrag, true);
    event.preventDefault();
  }

  function handlePanelDragMove(event) {
    if (!panelDrag.active || event.pointerId !== panelDrag.pointerId) return;

    const x = panelDrag.startPanelX + event.clientX - panelDrag.startPointerX;
    const y = panelDrag.startPanelY + event.clientY - panelDrag.startPointerY;
    applyPanelPosition(x, y, { snap: false });
  }

  function finishPanelDrag(event) {
    if (!panelDrag.active || event.pointerId !== panelDrag.pointerId) return;

    panelDrag.active = false;
    els.root.classList.remove("is-dragging");
    els.topRow.releasePointerCapture?.(event.pointerId);
    window.removeEventListener("pointermove", handlePanelDragMove, true);
    window.removeEventListener("pointerup", finishPanelDrag, true);
    window.removeEventListener("pointercancel", finishPanelDrag, true);
    snapPanelToNearestEdge();
  }

  function ensurePanelPosition() {
    if (!app.isConnected) {
      return;
    }

    if (window.innerWidth <= PANEL_DRAG_DISABLE_WIDTH) {
      resetPanelInlinePosition();
      return;
    }

    if (Number.isFinite(panelDrag.x) && Number.isFinite(panelDrag.y)) {
      applyPanelPosition(panelDrag.x, panelDrag.y, { snap: false });
      keepPanelInViewport();
      return;
    }

    const rect = getDraggablePanelRect();
    const x = Math.max(PANEL_EDGE_GAP, window.innerWidth - rect.width - PANEL_EDGE_GAP);
    const y = PANEL_TOP_GAP;
    applyPanelPosition(x, y, { snap: true, side: "right" });
  }

  function keepPanelInViewport() {
    if (!app.isConnected) {
      return;
    }

    if (window.innerWidth <= PANEL_DRAG_DISABLE_WIDTH) {
      resetPanelInlinePosition();
      return;
    }

    const rect = getDraggablePanelRect();
    let x = Number.isFinite(panelDrag.x) ? panelDrag.x : rect.left;
    const y = Number.isFinite(panelDrag.y) ? panelDrag.y : rect.top;

    if (panelDrag.side === "left") {
      x = PANEL_EDGE_GAP;
    } else if (panelDrag.side === "right") {
      x = window.innerWidth - rect.width - PANEL_EDGE_GAP;
    }

    applyPanelPosition(x, y, { snap: false });
  }

  function snapPanelToNearestEdge() {
    if (!app.isConnected) {
      return;
    }

    const rect = getDraggablePanelRect();
    const distanceToLeft = rect.left;
    const distanceToRight = window.innerWidth - rect.right;
    let nextX = rect.left;
    let side = "";

    if (distanceToLeft <= PANEL_SNAP_THRESHOLD) {
      nextX = PANEL_EDGE_GAP;
      side = "left";
    } else if (distanceToRight <= PANEL_SNAP_THRESHOLD) {
      nextX = window.innerWidth - rect.width - PANEL_EDGE_GAP;
      side = "right";
    }

    applyPanelPosition(nextX, rect.top, { snap: true, side });
  }

  function applyPanelPosition(x, y, { snap = false, side = "" } = {}) {
    if (!app.isConnected) {
      return;
    }

    if (window.innerWidth <= PANEL_DRAG_DISABLE_WIDTH) {
      resetPanelInlinePosition();
      return;
    }

    const rect = getDraggablePanelRect();
    const maxX = Math.max(PANEL_EDGE_GAP, window.innerWidth - rect.width - PANEL_EDGE_GAP);
    const maxY = Math.max(
      PANEL_EDGE_GAP,
      window.innerHeight - Math.min(rect.height, window.innerHeight - PANEL_EDGE_GAP * 2) - PANEL_EDGE_GAP
    );
    const nextX = clamp(Number(x) || PANEL_EDGE_GAP, PANEL_EDGE_GAP, maxX);
    const nextY = clamp(Number(y) || PANEL_TOP_GAP, PANEL_EDGE_GAP, Math.max(PANEL_EDGE_GAP, maxY));

    els.root.style.left = `${nextX}px`;
    els.root.style.top = `${nextY}px`;
    els.root.style.right = "auto";
    els.root.style.bottom = "auto";
    panelDrag.x = nextX;
    panelDrag.y = nextY;
    panelDrag.side = side || "";
    els.root.classList.toggle("is-snap-left", snap && side === "left");
    els.root.classList.toggle("is-snap-right", snap && side === "right");
  }

  function getDraggablePanelRect() {
    if (!app.isConnected) {
      return {
        left: PANEL_EDGE_GAP,
        top: PANEL_TOP_GAP,
        right: PANEL_EDGE_GAP,
        bottom: PANEL_TOP_GAP,
        width: 0,
        height: 0
      };
    }

    return els.console.getBoundingClientRect();
  }

  function resetPanelInlinePosition() {
    if (!app.isConnected) {
      return;
    }

    els.root.style.left = "";
    els.root.style.top = "";
    els.root.style.right = "";
    els.root.style.bottom = "";
    els.root.classList.remove("is-dragging", "is-snap-left", "is-snap-right");
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function normalizeSelectionRect(startX, startY, currentX, currentY) {
    if (![startX, startY, currentX, currentY].every(Number.isFinite)) return null;
    const left = Math.min(startX, currentX);
    const top = Math.min(startY, currentY);
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);
    return { left, top, width, height };
  }

  function isEditableTarget(target) {
    if (!(target instanceof Element)) return false;
    const tagName = target.tagName.toLowerCase();
    return target.isContentEditable || ["input", "textarea", "select"].includes(tagName);
  }

  function findHoverImageTarget(target) {
    const image = target.closest("img");
    if (isEligibleHoverImage(image)) {
      return image;
    }
    return null;
  }

  function isEligibleHoverImage(image) {
    if (!(image instanceof HTMLImageElement)) return false;
    const rect = image.getBoundingClientRect();
    const src = normalizeDragImageUrl(image.currentSrc || image.getAttribute("src") || "");
    return Boolean(
      src &&
      rect.width >= HOVER_TRIGGER_MIN_SIZE &&
      rect.height >= HOVER_TRIGGER_MIN_SIZE &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth
    );
  }

  function updateHoverTriggerPosition() {
    if (state.panelVisible || state.selectionMode) {
      hideHoverTrigger();
      return;
    }

    if (!isEligibleHoverImage(hoverImageTarget)) {
      hideHoverTrigger();
      return;
    }

    const rect = hoverImageTarget.getBoundingClientRect();
    els.hoverTrigger.style.display = "flex";
    els.hoverTrigger.style.left = `${Math.max(10, Math.min(rect.left + 8, window.innerWidth - 44))}px`;
    els.hoverTrigger.style.top = `${Math.max(10, Math.min(rect.top + 8, window.innerHeight - 44))}px`;
  }

  function hideHoverTrigger() {
    hoverImageTarget = null;
    els.hoverTrigger.style.display = "none";
    els.hoverTrigger.style.left = "";
    els.hoverTrigger.style.top = "";
  }

  function buildReferenceCaptureFromElement(image) {
    if (!isEligibleHoverImage(image)) return null;
    return {
      dataUrl: normalizeDragImageUrl(image.currentSrc || image.getAttribute("src") || ""),
      label: image.alt?.trim() || document.title || "Page image",
      capturedAt: Date.now()
    };
  }

  function findImageElementByUrl(url) {
    const target = normalizeComparableImageUrl(url);
    if (!target) return null;

    return [...document.images].find((image) => {
      const candidates = [
        image.currentSrc,
        image.getAttribute("src"),
        image.src
      ]
        .map(normalizeComparableImageUrl)
        .filter(Boolean);

      return candidates.some((candidate) => candidate === target || stripUrlQuery(candidate) === stripUrlQuery(target));
    }) || null;
  }

  function normalizeComparableImageUrl(url) {
    const value = String(url || "").trim();
    if (!value) return "";
    if (value.startsWith("data:image/")) return value;
    try {
      const parsed = new URL(value, location.href);
      parsed.hash = "";
      return parsed.href;
    } catch (_error) {
      return value;
    }
  }

  function stripUrlQuery(url) {
    try {
      const parsed = new URL(url, location.href);
      parsed.search = "";
      parsed.hash = "";
      return parsed.href;
    } catch (_error) {
      return String(url || "").split("?")[0].split("#")[0];
    }
  }

  function findImageUrlForDrag(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return "";

    const image = target.closest("img");
    if (image) {
      return normalizeDragImageUrl(image.currentSrc || image.getAttribute("src") || "");
    }

    return "";
  }

  function normalizeDragImageUrl(url) {
    const value = String(url || "").trim();
    if (!value) return "";
    if (value.startsWith("data:image/")) return value;
    if (/^https?:/i.test(value)) return value;
    return "";
  }

  function escapeCssUrl(value) {
    return String(value || "").replace(/"/g, '\\"');
  }
}
