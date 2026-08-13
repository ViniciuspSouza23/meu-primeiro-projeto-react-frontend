import { useEffect, useRef, useState, useCallback } from "react";

const GREEN = "#39ff9d";
const BG_DEEP = "#060b10";
const BG_PANEL = "#0e1620";
const MALWARE_COLOR = "#ff4d5e";
const PACKET_COLOR = "#4dd2ff";
const TEXT_MUTED = "#7b8a94";

const GAME_W = 480;
const GAME_H = 620;
const PLAYER_SIZE = 40;
const MARGIN_TOP = 30;

function useKeys() {
  const keys = useRef({ left: false, right: false, up: false, down: false });
  useEffect(() => {
    const down = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.current.right = true;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.current.up = true;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keys.current.down = true;
    };
    const up = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.current.right = false;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.current.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keys.current.down = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  return keys;
}

function drawShield(ctx, x, y, s, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = glow ? GREEN : "transparent";
  ctx.shadowBlur = glow ? 14 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -s / 2);
  ctx.lineTo(s / 2, -s / 4);
  ctx.lineTo(s / 2, s / 6);
  ctx.quadraticCurveTo(s / 2, s / 2, 0, s / 2);
  ctx.quadraticCurveTo(-s / 2, s / 2, -s / 2, s / 6);
  ctx.lineTo(-s / 2, -s / 4);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "rgba(57,255,157,0.08)";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, 0);
  ctx.lineTo(-s * 0.03, s * 0.12);
  ctx.lineTo(s * 0.16, -s * 0.14);
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawMalware(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const spikes = 8;
  ctx.fillStyle = MALWARE_COLOR;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? s * 0.5 : s * 0.28;
    const a = (Math.PI / spikes) * i + performance.now() / 400;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3a0006";
  ctx.beginPath();
  ctx.arc(-s * 0.12, -s * 0.05, 2.5, 0, Math.PI * 2);
  ctx.arc(s * 0.12, -s * 0.05, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPacket(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PACKET_COLOR;
  ctx.fillStyle = "rgba(77,210,255,0.12)";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = PACKET_COLOR;
  ctx.shadowBlur = 8;
  const r = s * 0.5;
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.6);
  ctx.lineTo(r, -r * 0.6);
  ctx.lineTo(r, r * 0.6);
  ctx.lineTo(-r, r * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PACKET_COLOR;
  ctx.font = `${s * 0.42}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("101", 0, 1);
  ctx.restore();
}

export default function FirewallDash() {
  const canvasRef = useRef(null);
  const keys = useKeys();
  const [status, setStatus] = useState("start");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);

  const stateRef = useRef(null);

  const resetGame = useCallback(() => {
    stateRef.current = {
      playerX: GAME_W / 2,
      playerY: GAME_H - 80,
      items: [],
      spawnTimer: 0,
      speed: 2.6,
      elapsed: 0,
      score: 0,
      lives: 3,
    };
    setScore(0);
    setLives(3);
  }, []);

  const startGame = () => {
    resetGame();
    setStatus("playing");
  };

  useEffect(() => {
    if (status !== "playing") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    let running = true;

    const loop = () => {
      if (!running) return;
      const st = stateRef.current;
      const dt = 1;

      if (keys.current.left) st.playerX -= 5.4;
      if (keys.current.right) st.playerX += 5.4;
      if (keys.current.up) st.playerY -= 5.4;
      if (keys.current.down) st.playerY += 5.4;
      st.playerX = Math.max(PLAYER_SIZE / 2, Math.min(GAME_W - PLAYER_SIZE / 2, st.playerX));
      st.playerY = Math.max(MARGIN_TOP + PLAYER_SIZE / 2, Math.min(GAME_H - PLAYER_SIZE / 2, st.playerY));

      st.elapsed += dt;
      st.speed = 2.6 + st.elapsed / 900;
      st.spawnTimer -= dt;
      if (st.spawnTimer <= 0) {
        const isPacket = Math.random() < 0.28;
        st.items.push({
          x: 24 + Math.random() * (GAME_W - 48),
          y: -20,
          type: isPacket ? "packet" : "malware",
          size: isPacket ? 26 : 24 + Math.random() * 10,
        });
        st.spawnTimer = Math.max(18, 38 - st.elapsed / 60);
      }

      for (const it of st.items) it.y += st.speed * (it.type === "packet" ? 0.9 : 1);

      const survivors = [];
      for (const it of st.items) {
        const dx = it.x - st.playerX;
        const dy = it.y - st.playerY;
        const hit =
          Math.abs(dx) < (PLAYER_SIZE / 2 + it.size * 0.5) &&
          Math.abs(dy) < PLAYER_SIZE / 2 + it.size * 0.35;
        if (hit) {
          if (it.type === "packet") {
            st.score += 10;
            setScore(st.score);
          } else {
            st.lives -= 1;
            setLives(st.lives);
          }
          continue;
        }
        if (it.y > GAME_H + 30) {
          if (it.type === "malware") {
            st.score += 1;
            setScore(st.score);
          }
          continue;
        }
        survivors.push(it);
      }
      st.items = survivors;

      if (st.lives <= 0) {
        setBest((b) => Math.max(b, st.score));
        setStatus("over");
        return;
      }

      ctx.clearRect(0, 0, GAME_W, GAME_H);
      const grad = ctx.createLinearGradient(0, 0, 0, GAME_H);
      grad.addColorStop(0, "#060b10");
      grad.addColorStop(1, "#03060a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, GAME_W, GAME_H);

      ctx.strokeStyle = "rgba(57,255,157,0.07)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < GAME_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, GAME_H);
        ctx.stroke();
      }
      for (let gy = 0; gy < GAME_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(GAME_W, gy);
        ctx.stroke();
      }

      for (const it of st.items) {
        if (it.type === "malware") drawMalware(ctx, it.x, it.y, it.size);
        else drawPacket(ctx, it.x, it.y, it.size);
      }

      drawShield(ctx, st.playerX, st.playerY, PLAYER_SIZE, true);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
    };
  }, [status, keys]);

  const touchMove = (dir) => {
    keys.current[dir] = true;
  };
  const touchStop = (dir) => {
    keys.current[dir] = false;
  };

  const dpadBtn = (dir, label) => (
    <button
      onTouchStart={() => touchMove(dir)}
      onTouchEnd={() => touchStop(dir)}
      onMouseDown={() => touchMove(dir)}
      onMouseUp={() => touchStop(dir)}
      onMouseLeave={() => touchStop(dir)}
      style={{
        width: 52,
        height: 52,
        borderRadius: 10,
        border: "1px solid rgba(57,255,157,0.3)",
        background: BG_PANEL,
        color: GREEN,
        fontSize: 20,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        padding: 24,
        background: BG_DEEP,
        minHeight: "100vh",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: "#dfe8ea",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1
          style={{
            margin: 0,
            fontFamily: "monospace",
            fontSize: 28,
            letterSpacing: 1,
            color: GREEN,
          }}
        >
          {"# FirewallDash"}
        </h1>
        <p style={{ margin: "4px 0 0", color: TEXT_MUTED, fontSize: 14 }}>
          Desvie do malware, colete os pacotes{" "}
          <span style={{ color: PACKET_COLOR, fontFamily: "monospace" }}>101</span>
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: 24,
          fontFamily: "monospace",
          fontSize: 15,
          background: BG_PANEL,
          padding: "8px 18px",
          borderRadius: 8,
          border: "1px solid rgba(57,255,157,0.15)",
        }}
      >
        <span>
          score: <b style={{ color: GREEN }}>{score}</b>
        </span>
        <span>
          integridade:{" "}
          <b style={{ color: MALWARE_COLOR }}>
            {"■".repeat(Math.max(lives, 0))}
            {"□".repeat(Math.max(3 - lives, 0))}
          </b>
        </span>
        <span>
          recorde: <b style={{ color: PACKET_COLOR }}>{best}</b>
        </span>
      </div>

      <div
        style={{
          position: "relative",
          width: GAME_W,
          height: GAME_H,
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid rgba(57,255,157,0.25)",
          boxShadow: "0 0 40px rgba(57,255,157,0.08)",
        }}
      >
        <canvas ref={canvasRef} width={GAME_W} height={GAME_H} style={{ display: "block" }} />

        {status !== "playing" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(3,6,10,0.9)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              textAlign: "center",
              padding: 24,
            }}
          >
            {status === "start" && (
              <>
                <div style={{ fontSize: 40 }}>🛡</div>
                <h2 style={{ margin: 0, fontFamily: "monospace", color: GREEN }}>
                  Firewall Dash
                </h2>
                <p style={{ maxWidth: 300, color: TEXT_MUTED, fontSize: 14, lineHeight: 1.5 }}>
                  Mova o escudo com WASD ou as setinhas, em qualquer direção. Malware tira
                  integridade, pacotes{" "}
                  <span style={{ color: PACKET_COLOR }}>101</span> dão pontos.
                </p>
              </>
            )}
            {status === "over" && (
              <>
                <div style={{ fontSize: 40, color: MALWARE_COLOR }}>✕</div>
                <h2 style={{ margin: 0, fontFamily: "monospace", color: MALWARE_COLOR }}>
                  Sistema comprometido
                </h2>
                <p style={{ margin: 0, color: TEXT_MUTED, fontSize: 14 }}>
                  Pontuação final: <b style={{ color: GREEN }}>{score}</b>
                </p>
              </>
            )}
            <button
              onClick={startGame}
              style={{
                marginTop: 6,
                padding: "10px 24px",
                borderRadius: 8,
                border: `1px solid ${GREEN}`,
                background: "rgba(57,255,157,0.1)",
                color: GREEN,
                fontFamily: "monospace",
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              {status === "start" ? "Começar" : "Jogar de novo"}
            </button>
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 52px)",
          gridTemplateRows: "repeat(2, 52px)",
          gap: 8,
        }}
      >
        <div />
        {dpadBtn("up", "↑")}
        <div />
        {dpadBtn("left", "←")}
        {dpadBtn("down", "↓")}
        {dpadBtn("right", "→")}
      </div>
    </div>
  );
}
