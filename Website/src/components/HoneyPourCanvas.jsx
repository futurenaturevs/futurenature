import { useEffect, useRef } from 'react';
import honeyPourVideo from '../assets/honey-pour.mp4';

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vScreenUv;

  void main() {
    vScreenUv = vec2(aPosition.x * 0.5 + 0.5, 0.5 - aPosition.y * 0.5);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying vec2 vScreenUv;

  uniform sampler2D uVideo;
  uniform vec2 uViewportSize;
  uniform vec4 uVideoRect;   // x: left px, y: top px, z: width px, w: height px
  uniform vec3 uBgColor;
  uniform float uGamma;
  uniform vec3 uTint;
  uniform float uDesat;

  void main() {
    vec2 px = vScreenUv * uViewportSize;

    // Map viewport pixel coordinate to un-clamped video UV (top-left origin)
    vec2 rawUv = (px - uVideoRect.xy) / uVideoRect.zw;

    // Edge extension via clamping, cropping bottom green artifact strip (~2.5%)
    vec2 sampleUv = vec2(clamp(rawUv.x, 0.0, 1.0), clamp(rawUv.y, 0.0, 0.975));
    vec3 color = texture2D(uVideo, sampleUv).rgb;

    // Honey mask: saturation in [0.2, 0.52] multiplied by warmth (R - B) in [0.0, 0.12]
    float maxC = max(color.r, max(color.g, color.b));
    float minC = min(color.r, min(color.g, color.b));
    float sat = (maxC - minC) / max(maxC, 0.0001);
    float warmth = color.r - color.b;

    float satMask = smoothstep(0.2, 0.52, sat);
    float warmMask = smoothstep(0.0, 0.12, warmth);
    float honeyMask = satMask * warmMask;

    // Apply live variety recolouring only to masked honey pixels
    vec3 graded = pow(max(color, vec3(0.0)), vec3(uGamma));
    graded *= uTint;

    float luma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
    graded = mix(graded, vec3(luma), uDesat);
    graded = clamp(graded, 0.0, 1.0);

    color = mix(color, graded, honeyMask);

    // Below the video, blend extended floor smoothly into sampled page background
    if (rawUv.y > 0.975) {
      float blendFactor = clamp((rawUv.y - 0.975) / 0.22, 0.0, 1.0);
      blendFactor = smoothstep(0.0, 1.0, blendFactor);
      color = mix(color, uBgColor, blendFactor);
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${info}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return program;
}

export default function HoneyPourCanvas({
  variety,
  onBgColorSample,
  shouldPlay = true,
}) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const shouldPlayRef = useRef(shouldPlay);
  const startedRef = useRef(false);
  const targetRef = useRef({
    gamma: variety.gamma,
    tint: [...variety.tint],
    desat: variety.desat,
  });

  useEffect(() => {
    shouldPlayRef.current = shouldPlay;
    const video = videoRef.current;
    if (shouldPlay && video && video.readyState >= 3 && !startedRef.current) {
      startedRef.current = true;
      video.play().catch(() => {
        // Ignore autoplay rejection; first frame still renders
      });
    }
  }, [shouldPlay]);

  useEffect(() => {
    targetRef.current = {
      gamma: variety.gamma,
      tint: [...variety.tint],
      desat: variety.desat,
    };
  }, [variety]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    gl.useProgram(program);

    // Full-screen quad
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    // Texture setup
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Seed with warm cream fallback pixel until video frame arrives
    const fallbackPixel = new Uint8Array([242, 232, 216, 255]);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      fallbackPixel
    );

    const uVideo = gl.getUniformLocation(program, 'uVideo');
    const uViewportSize = gl.getUniformLocation(program, 'uViewportSize');
    const uVideoRect = gl.getUniformLocation(program, 'uVideoRect');
    const uBgColor = gl.getUniformLocation(program, 'uBgColor');
    const uGamma = gl.getUniformLocation(program, 'uGamma');
    const uTint = gl.getUniformLocation(program, 'uTint');
    const uDesat = gl.getUniformLocation(program, 'uDesat');

    gl.uniform1i(uVideo, 0);

    // Current eased colour state
    const current = {
      gamma: targetRef.current.gamma,
      tint: [...targetRef.current.tint],
      desat: targetRef.current.desat,
    };

    // Sampled background color (0..1)
    const bgColor = [242 / 255, 232 / 255, 216 / 255];
    let hasSampledBg = false;
    let hasVideoFrame = false;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 64;
    sampleCanvas.height = 36;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    function trySampleBackground() {
      if (hasSampledBg || !sampleCtx || video.readyState < 2) return;
      try {
        sampleCtx.drawImage(video, 0, 0, sampleCanvas.width, sampleCanvas.height);
        const sx = Math.min(
          sampleCanvas.width - 1,
          Math.floor(sampleCanvas.width * 0.93)
        );
        const sy = Math.min(
          sampleCanvas.height - 1,
          Math.floor(sampleCanvas.height * 0.3)
        );
        const pixel = sampleCtx.getImageData(sx, sy, 1, 1).data;
        if (pixel[3] > 0) {
          bgColor[0] = pixel[0] / 255;
          bgColor[1] = pixel[1] / 255;
          bgColor[2] = pixel[2] / 255;
          const cssColor = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
          document.documentElement.style.setProperty('--bg-color', cssColor);
          if (onBgColorSample) onBgColorSample(cssColor);
          hasSampledBg = true;
        }
      } catch {
        // Fallback cream color remains active if canvas read fails
      }
    }

    function computeVideoRect(viewW, viewH) {
      const vidW = video.videoWidth || 1920;
      const vidH = video.videoHeight || 1080;
      const isPortrait = viewW / viewH < 11 / 10;

      if (isPortrait) {
        const scale = Math.max(viewW / vidW, (0.56 * viewH) / vidH);
        const drawW = vidW * scale;
        const drawH = vidH * scale;
        const x = (viewW - drawW) * 0.5;
        const y = 0;
        return [x, y, drawW, drawH];
      }

      const scale = Math.min(viewW / vidW, (0.94 * viewH) / vidH);
      const drawW = vidW * scale;
      const drawH = vidH * scale;
      const centerX = viewW * 0.275;
      const x = centerX - drawW * 0.5;
      const y = (viewH - drawH) * 0.58;
      return [x, y, drawW, drawH];
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = window.innerWidth;
      const cssH = window.innerHeight;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener('resize', resize);

    // Start video once allowed and ready to play through; hold on last frame
    const handleCanPlayThrough = () => {
      if (!shouldPlayRef.current || startedRef.current) return;
      startedRef.current = true;
      video.play().catch(() => {
        // Ignore autoplay rejection; first frame still renders
      });
    };

    const handleEnded = () => {
      video.pause();
    };

    const handleLoadedData = () => {
      hasVideoFrame = true;
      trySampleBackground();
    };

    video.addEventListener('canplaythrough', handleCanPlayThrough);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('ended', handleEnded);

    // In case cached video is already ready
    if (video.readyState >= 2) {
      hasVideoFrame = true;
      trySampleBackground();
    }
    if (video.readyState >= 4) {
      handleCanPlayThrough();
    }

    let rafId = 0;
    let lastTime = performance.now();

    function render(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Ease colour parameters at ~3.2 per second
      const ease = 1 - Math.exp(-3.2 * dt);
      const target = targetRef.current;

      current.gamma += (target.gamma - current.gamma) * ease;
      current.tint[0] += (target.tint[0] - current.tint[0]) * ease;
      current.tint[1] += (target.tint[1] - current.tint[1]) * ease;
      current.tint[2] += (target.tint[2] - current.tint[2]) * ease;
      current.desat += (target.desat - current.desat) * ease;

      if (video.readyState >= 2) {
        hasVideoFrame = true;
        if (!hasSampledBg) {
          trySampleBackground();
        }
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          video
        );
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = canvas.width;
      const viewH = canvas.height;
      const [rx, ry, rw, rh] = computeVideoRect(
        window.innerWidth,
        window.innerHeight
      );

      gl.useProgram(program);
      gl.uniform2f(uViewportSize, viewW, viewH);
      gl.uniform4f(uVideoRect, rx * dpr, ry * dpr, rw * dpr, rh * dpr);
      gl.uniform3f(uBgColor, bgColor[0], bgColor[1], bgColor[2]);
      gl.uniform1f(uGamma, hasVideoFrame ? current.gamma : 1.0);
      gl.uniform3f(
        uTint,
        hasVideoFrame ? current.tint[0] : 1.0,
        hasVideoFrame ? current.tint[1] : 1.0,
        hasVideoFrame ? current.tint[2] : 1.0
      );
      gl.uniform1f(uDesat, hasVideoFrame ? current.desat : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    // Replay video from the start whenever the hero scrolls back into view
    let wasOutOfView = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting) {
          wasOutOfView = true;
        } else if (wasOutOfView && shouldPlayRef.current && video.readyState >= 2) {
          wasOutOfView = false;
          try {
            video.currentTime = 0;
          } catch {
            // Ignore seek failure if media isn't seekable yet
          }
          video.play().catch(() => {
            // Ignore autoplay rejection
          });
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      video.removeEventListener('canplaythrough', handleCanPlayThrough);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('ended', handleEnded);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [onBgColorSample]);

  return (
    <>
      <video
        ref={videoRef}
        src={honeyPourVideo}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="honey-video-source"
      />
      <canvas ref={canvasRef} className="honey-webgl-canvas" />
    </>
  );
}
