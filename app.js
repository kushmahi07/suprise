/**
 * Interactive 3D Birthday Countdown & Reveal Experience
 * Core Application Logic & State Orchestrator
 */

// Target dates for each chapter (Local Time)
const TARGET_DATES = {
  1: new Date('2026-06-23T00:00:00'),
  2: new Date('2026-06-24T00:00:00'),
  3: new Date('2026-06-25T00:00:00'),
  4: new Date('2026-06-26T00:00:00'),
  5: new Date('2026-06-27T00:00:00'),
  6: new Date('2026-06-28T00:00:00')
};

// Global App State
const AppState = {
  currentDay: 1,         // The day view currently selected/displayed (1-6)
  simulatedDate: null,   // Date override for testing. null = use actual system date
  timerInterval: null,   // Interval ID for locked screen countdown
  eveInterval: null,     // Interval ID for Day 5 midnight countdown
  audioContext: null,
  audioSynth: null,
  audioPlaying: false,
  timelineInitialized: false
};

// --- Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  initDateSimulation();
  initTimeline();
  initRouting();
  initGlobalParticles();
  
  // Fade out loader after slight delay
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('fade-out');
  }, 1200);

  // Setup Global Listeners
  document.getElementById('audio-toggle').addEventListener('click', toggleAudio);
  
  // Setup Collage Dashboard Click listeners (Day 6 Finale)
  document.querySelectorAll('.collage-dashboard .collage-item').forEach(item => {
    item.addEventListener('click', () => {
      const targetDay = parseInt(item.getAttribute('data-goto-day'), 10);
      if (isDayUnlocked(targetDay)) {
        switchToDay(targetDay);
      }
    });
  });
});

// --- Date Gating Logic ---
function getCurrentDate() {
  if (AppState.simulatedDate) {
    return AppState.simulatedDate;
  }
  return new Date();
}

function isDayUnlocked(dayNumber) {
  // Days 1–3 are always available. Days 4–6 stay locked until midnight (12 AM)
  // of their target date, then open automatically.
  if (dayNumber <= 3) return true;
  return getCurrentDate() >= TARGET_DATES[dayNumber];
}

// Get the maximum day number that is currently unlocked
function getMaxUnlockedDay() {
  let maxDay = 1;
  for (let d = 1; d <= 6; d++) {
    if (isDayUnlocked(d)) {
      maxDay = d;
    }
  }
  return maxDay;
}

// --- Navigation / Timeline Orchestrator ---
function initTimeline() {
  const nodes = document.querySelectorAll('.timeline-node');
  
  nodes.forEach(node => {
    node.addEventListener('click', () => {
      const day = parseInt(node.getAttribute('data-day'), 10);
      switchToDay(day);
    });
  });
  
  updateTimelineUI();
  AppState.timelineInitialized = true;
}

function updateTimelineUI() {
  const nodes = document.querySelectorAll('.timeline-node');
  const maxUnlocked = getMaxUnlockedDay();
  const currentDay = AppState.currentDay;
  
  nodes.forEach(node => {
    const day = parseInt(node.getAttribute('data-day'), 10);
    
    // Reset classes
    node.className = 'timeline-node';
    
    if (day === currentDay) {
      node.classList.add('active');
    }
    
    if (day < maxUnlocked) {
      node.classList.add('completed');
    } else if (day > maxUnlocked) {
      node.classList.add('locked');
    } else if (day === maxUnlocked && day !== currentDay) {
      // Unlocked but not active
      node.classList.add('unlocked');
    }
  });

  // Update progress bar percentage
  const progressBar = document.getElementById('timeline-progress-bar');
  const isHorizontal = window.innerWidth <= 768;
  
  let percentage = 0;
  if (maxUnlocked > 1) {
    percentage = ((maxUnlocked - 1) / 5) * 100;
  }
  
  if (isHorizontal) {
    progressBar.style.height = '100%';
    progressBar.style.width = `${percentage}%`;
  } else {
    progressBar.style.width = '100%';
    progressBar.style.height = `${percentage}%`;
  }
}

// Handle window resizing to update progress bar orientation
window.addEventListener('resize', () => {
  if (AppState.timelineInitialized) {
    updateTimelineUI();
  }
});

// --- Routing & Transitions ---
function switchToDay(dayNumber) {
  if (AppState.currentDay === dayNumber && !document.getElementById('locked-screen').classList.contains('hidden')) {
    // Already on this day and it's showing, do nothing
  }

  // Clear timers
  clearInterval(AppState.timerInterval);
  clearInterval(AppState.eveInterval);

  // Notify WebGL scene system of exiting active page
  if (window.ThreeSceneManager && typeof window.ThreeSceneManager.onExitScene === 'function') {
    window.ThreeSceneManager.onExitScene(AppState.currentDay);
  }

  AppState.currentDay = dayNumber;
  updateTimelineUI();

  const isUnlocked = isDayUnlocked(dayNumber);
  
  // Hide all screens first
  document.querySelectorAll('.view-section').forEach(section => {
    section.classList.add('hidden');
    section.classList.remove('active-view');
  });

  if (!isUnlocked) {
    // Locked screen route
    const lockedScreen = document.getElementById('locked-screen');
    lockedScreen.classList.remove('hidden');
    lockedScreen.classList.add('active-view');
    
    setupLockedPageCountdown(dayNumber);
    
    // Load padlock 3D scene
    if (window.ThreeSceneManager && typeof window.ThreeSceneManager.onEnterLockedScene === 'function') {
      window.ThreeSceneManager.onEnterLockedScene();
    }
  } else {
    // Unlocked day route
    const section = document.getElementById(`day-${dayNumber}-section`);
    section.classList.remove('hidden');
    section.classList.add('active-view');
    
    // Notify WebGL scene system of entering page
    if (window.ThreeSceneManager && typeof window.ThreeSceneManager.onEnterScene === 'function') {
      window.ThreeSceneManager.onEnterScene(dayNumber);
    }

    if (dayNumber === 5) {
      // Reset Day 5 UI state in case user previously triggered midnight transition
      const eveContainer = document.getElementById('eve-countdown-container');
      eveContainer.style.display = '';
      eveContainer.style.opacity = '1';
      gsap.set(eveContainer, { y: 0, opacity: 1 });
      
      const cakeOverlay = document.getElementById('cake-interaction-overlay');
      cakeOverlay.classList.add('hidden');
      
      setupEveCountdown();
    }

    // Reset Day 1 welcome card visibility when re-entering
    if (dayNumber === 1) {
      const initialLayout = document.getElementById('day-1-initial-layout');
      if (initialLayout) {
        initialLayout.style.display = '';
        initialLayout.style.opacity = '1';
        gsap.set(initialLayout, { y: 0, opacity: 1 });
      }
      const galleryReveal = document.getElementById('day-1-reveal-content');
      if (galleryReveal) galleryReveal.classList.add('hidden');
    }
    
    // Reset Day 2 UI state when re-entering
    if (dayNumber === 2) {
      const layout2 = document.getElementById('day-2-initial-layout');
      if (layout2) {
        layout2.style.display = '';
        layout2.style.opacity = '1';
        gsap.set(layout2, { y: 0, opacity: 1 });
      }
      const msgBox = document.getElementById('day-2-message-box');
      if (msgBox) msgBox.classList.add('hidden');
    }

    // Reset Day 3 UI state when re-entering
    if (dayNumber === 3) {
      const layout3 = document.getElementById('day-3-initial-layout');
      if (layout3) {
        layout3.style.display = '';
        layout3.style.opacity = '1';
        gsap.set(layout3, { y: 0, opacity: 1 });
      }
      const slidesBox = document.getElementById('day-3-slides-container');
      if (slidesBox) slidesBox.classList.add('hidden');
    }

    // Reset Day 4 UI state when re-entering
    if (dayNumber === 4) {
      const layout4 = document.getElementById('day-4-initial-layout');
      if (layout4) {
        layout4.style.display = '';
        layout4.style.opacity = '1';
        gsap.set(layout4, { y: 0, opacity: 1 });
      }
      const starCard = document.getElementById('star-message-card');
      if (starCard) starCard.classList.add('hidden');
      const backdrop = document.getElementById('star-message-backdrop');
      if (backdrop) backdrop.classList.remove('active');
    }

    // Reset Day 5 UI state when re-entering
    if (dayNumber === 5) {
      const layout5 = document.getElementById('day-5-initial-layout');
      if (layout5) {
        layout5.style.display = '';
        layout5.style.opacity = '1';
        gsap.set(layout5, { y: 0, opacity: 1 });
      }
      const cakeOverlay = document.getElementById('cake-interaction-overlay');
      if (cakeOverlay) cakeOverlay.classList.add('hidden');
    }
  }
}

function initRouting() {
  // Start on the maximum unlocked day
  const startDay = getMaxUnlockedDay();
  switchToDay(startDay);
}

// --- Time-Gated Countdown Display (For locked pages) ---
function setupLockedPageCountdown(dayNumber) {
  const targetDate = TARGET_DATES[dayNumber];
  const dateLabel = document.getElementById('locked-date-text');
  
  // Format target date elegantly: e.g. June 24, 2026
  const options = { month: 'long', day: 'numeric' };
  dateLabel.textContent = targetDate.toLocaleDateString('en-US', options);

  function updateClock() {
    const now = getCurrentDate();
    const diff = targetDate - now;

    if (diff <= 0) {
      // It just unlocked! Refresh route
      clearInterval(AppState.timerInterval);
      switchToDay(dayNumber);
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('lock-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('lock-mins').textContent = String(mins).padStart(2, '0');
    document.getElementById('lock-secs').textContent = String(secs).padStart(2, '0');
  }

  updateClock();
  AppState.timerInterval = setInterval(updateClock, 1000);
}

// --- Day 5 Eve Countdown (Countdown to June 28) ---
function setupEveCountdown() {
  const targetDate = TARGET_DATES[6]; // Grand finale midnight June 28
  
  function updateEveClock() {
    const now = getCurrentDate();
    const diff = targetDate - now;

    if (diff <= 0) {
      clearInterval(AppState.eveInterval);
      triggerMidnightTransition();
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('eve-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('eve-mins').textContent = String(mins).padStart(2, '0');
    document.getElementById('eve-secs').textContent = String(secs).padStart(2, '0');
  }

  updateEveClock();
  AppState.eveInterval = setInterval(updateEveClock, 1000);

  // Setup click manual override button for instant visual simulation
  const triggerBtn = document.getElementById('trigger-midnight-btn');
  // Rebind to avoid duplicate listeners
  triggerBtn.onclick = () => {
    clearInterval(AppState.eveInterval);
    triggerMidnightTransition();
  };
}

function triggerMidnightTransition() {
  // Cinematic transition to midnight birthday!
  const container = document.getElementById('day-5-section');
  const countdownBox = document.getElementById('eve-countdown-container');
  const layout5 = document.getElementById('day-5-initial-layout');
  
  // Fade out the entire chapter layout (countdown card + crystal area)
  const target = layout5 || countdownBox;
  gsap.to(target, {
    opacity: 0,
    y: -30,
    duration: 1.2,
    ease: 'power3.inOut',
    onComplete: () => {
      target.style.display = 'none';
      
      // Let ThreeSceneManager handle the cinematic rise of the cake and spotlighting
      if (window.ThreeSceneManager && typeof window.ThreeSceneManager.riseBirthdayCake === 'function') {
        window.ThreeSceneManager.riseBirthdayCake(() => {
          // Callback after cake rises: Show the cake interaction overlay (make a wish, drag/swipe to blow out)
          const cakeOverlay = document.getElementById('cake-interaction-overlay');
          cakeOverlay.classList.remove('hidden');
          gsap.fromTo(cakeOverlay, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 });
        });
      }
    }
  });
}

// When candles are blown out:
window.onCandlesBlownOut = function() {
  const cakeOverlay = document.getElementById('cake-interaction-overlay');
  
  // Fade out instruction card
  gsap.to(cakeOverlay, {
    opacity: 0,
    y: -20,
    duration: 0.8,
    onComplete: () => {
      cakeOverlay.classList.add('hidden');
      
      // Trigger canvas-confetti burst (Global celebration)
      triggerConfettiShow();
      
      // Cut cake open after a brief confetti splash delay, then navigate to Day 6
      setTimeout(() => {
        if (window.ThreeSceneManager && typeof window.ThreeSceneManager.cutBirthdayCake === 'function') {
          window.ThreeSceneManager.cutBirthdayCake(() => {
            // Once cutting animation completes (approx 2s), auto transition to Day 6 Finale
            setTimeout(() => {
              // Lock override to Day 6
              if (AppState.simulatedDate && AppState.simulatedDate < TARGET_DATES[6]) {
                setSimulatedDay(6);
              } else {
                switchToDay(6);
              }
            }, 1500);
          });
        } else {
          switchToDay(6);
        }
      }, 1000);
    }
  });
};

// Confetti blast helper
function triggerConfettiShow() {
  const duration = 5 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // double confetti launch
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
  }, 250);
}

// --- Synthesized Ambient Audio (Web Audio API) ---
function toggleAudio() {
  const btn = document.getElementById('audio-toggle');
  
  if (!AppState.audioContext) {
    initAudioSynth();
  }

  const songEl = document.getElementById('soundtrack-song');

  if (AppState.audioPlaying) {
    // Mute
    AppState.audioSynth.gainNode.gain.setTargetAtTime(0, AppState.audioContext.currentTime, 0.5);
    // Pause the soundtrack song
    if (songEl) {
      songEl.pause();
    }
    btn.classList.remove('audio-playing');
    btn.querySelector('.visualizer-text').textContent = 'SOUND OFF';
    AppState.audioPlaying = false;
  } else {
    // Play / Unmute
    if (AppState.audioContext.state === 'suspended') {
      AppState.audioContext.resume();
    }
    AppState.audioSynth.gainNode.gain.setTargetAtTime(0.35, AppState.audioContext.currentTime, 0.5);
    // Play the soundtrack song
    if (songEl) {
      // Start the track from the 27 second mark (only on the very first play,
      // so pausing/resuming continues from where it left off)
      if (songEl.currentTime < 27) {
        try {
          songEl.currentTime = 27;
        } catch (e) {}
      }
      const playPromise = songEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
    btn.classList.add('audio-playing');
    btn.querySelector('.visualizer-text').textContent = 'SOUND ON';
    AppState.audioPlaying = true;

    // Trigger initial pad trigger
    playSynthesizedChord();
  }
}

function initAudioSynth() {
  // Setup audio context & synth graph
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  AppState.audioContext = new AudioContext();
  
  const gainNode = AppState.audioContext.createGain();
  gainNode.gain.setValueAtTime(0, AppState.audioContext.currentTime); // Start muted
  
  // Reverb/Delay effect
  const delayNode = AppState.audioContext.createDelay(1.0);
  delayNode.delayTime.value = 0.6;
  const feedbackNode = AppState.audioContext.createGain();
  feedbackNode.gain.value = 0.4;
  
  // Filter for soft cinematic texture
  const filterNode = AppState.audioContext.createBiquadFilter();
  filterNode.type = 'lowpass';
  filterNode.frequency.setValueAtTime(800, AppState.audioContext.currentTime);

  // Connections: Oscillators -> Delay & Filter -> Gain -> Destination
  delayNode.connect(feedbackNode);
  feedbackNode.connect(delayNode); // feedback loop
  
  filterNode.connect(gainNode);
  delayNode.connect(gainNode);
  
  gainNode.connect(AppState.audioContext.destination);

  AppState.audioSynth = {
    gainNode: gainNode,
    filterNode: filterNode,
    delayNode: delayNode,
    feedbackNode: feedbackNode,
    activeOscillators: []
  };

  // Schedule regular drone pad trigger loop
  setInterval(() => {
    if (AppState.audioPlaying && AppState.audioContext.state === 'running') {
      playSynthesizedChord();
    }
  }, 10000); // Trigger a new soft ambient chord block every 10 seconds
}

function playSynthesizedChord() {
  const ctx = AppState.audioContext;
  const filter = AppState.audioSynth.filterNode;
  const time = ctx.currentTime;

  // Cinematic soft chord voicing (F Major 7, then C Major 9, then A minor 7, then G sus 4)
  // We represent these in Hz frequencies
  const chords = [
    [174.61, 261.63, 329.63, 392.00], // F3, C4, E4, G4 (Fmaj9)
    [130.81, 196.00, 261.63, 293.66, 329.63], // C3, G3, C4, D4, E4 (Cmaj9)
    [110.00, 220.00, 261.63, 329.63, 392.00], // A2, A3, C4, E4, G4 (Am7)
    [146.83, 196.00, 293.66, 392.00]  // D3, G3, D4, G4 (Gsus4)
  ];
  
  // Randomly select one of these relaxing ambient chords
  const chordIdx = Math.floor(Math.random() * chords.length);
  const selectedChord = chords[chordIdx];

  // Modulate filter frequency slowly to create a warm breathing swell
  filter.frequency.cancelScheduledValues(time);
  filter.frequency.setValueAtTime(filter.frequency.value, time);
  filter.frequency.exponentialRampToValueAtTime(Math.random() * 600 + 400, time + 4);
  filter.frequency.exponentialRampToValueAtTime(filter.frequency.value, time + 9.5);

  // Play each note in the chord voiced slightly offset (strum effect)
  selectedChord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    // Use Triangle waves for a soft flute/flute-pad texture
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    oscGain.gain.setValueAtTime(0, time);
    // Slow swell (Attack)
    const attackOffset = idx * 0.15;
    oscGain.gain.linearRampToValueAtTime(0.04, time + 2.5 + attackOffset);
    // Slow release (Decay)
    oscGain.gain.setValueAtTime(0.04, time + 6.5);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, time + 9.8);

    osc.connect(oscGain);
    oscGain.connect(filter);
    oscGain.connect(AppState.audioSynth.delayNode); // Send to spacey delay line too

    osc.start(time);
    osc.stop(time + 10);
  });
}

// --- Global Particle Background Canvas (Simple Canvas 2D fallback for environmental depth) ---
function initGlobalParticles() {
  const canvas = document.getElementById('ambient-bg-canvas');
  const ctx = canvas.getContext('2d');
  
  let particles = [];
  const count = 50;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height;
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 10;
      this.size = Math.random() * 2.5 + 0.5;
      this.speed = Math.random() * 0.6 + 0.15;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.oscillation = Math.random() * 100;
      this.oscillationSpeed = Math.random() * 0.02 + 0.005;
    }
    update() {
      this.y -= this.speed;
      this.x += Math.sin(this.oscillation) * 0.3;
      this.oscillation += this.oscillationSpeed;
      if (this.y < -10) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#d4af37';
      ctx.fill();
    }
  }

  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw background subtle gradient
    const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 10, canvas.width / 2, canvas.height / 2, canvas.width);
    gradient.addColorStop(0, '#0e0e28');
    gradient.addColorStop(1, '#05050e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.shadowBlur = 0; // Reset shadow for efficiency
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// --- Date Simulation Panel Logic ---
function initDateSimulation() {
  const panel = document.getElementById('debug-bypass-panel');
  const toggleBtn = document.getElementById('debug-toggle-btn');
  const settings = document.getElementById('debug-settings');
  const dayButtons = document.querySelectorAll('.debug-day-btn');
  const simulatedDateSpan = document.getElementById('debug-simulated-date');
  const resetBtn = document.getElementById('debug-reset-btn');

  // Toggle debug panel display
  toggleBtn.addEventListener('click', () => {
    settings.classList.toggle('hidden');
  });

  // Handle Day clicks to override local date
  dayButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const day = parseInt(btn.getAttribute('data-set-day'), 10);
      setSimulatedDay(day);
    });
  });

  resetBtn.addEventListener('click', () => {
    AppState.simulatedDate = null;
    dayButtons.forEach(b => b.classList.remove('active-sim'));
    simulatedDateSpan.textContent = 'Actual Time';
    
    // Refresh routing
    initRouting();
  });
}

function setSimulatedDay(dayNumber) {
  const dayButtons = document.querySelectorAll('.debug-day-btn');
  
  dayButtons.forEach(b => {
    if (parseInt(b.getAttribute('data-set-day'), 10) === dayNumber) {
      b.classList.add('active-sim');
    } else {
      b.classList.remove('active-sim');
    }
  });

  // Construct target Date override. We set the simulated time to just 2 minutes after the unlocked midnight threshold
  const baseDate = TARGET_DATES[dayNumber];
  AppState.simulatedDate = new Date(baseDate.getTime() + 120 * 1000); // 2 minutes past midnight
  
  const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  document.getElementById('debug-simulated-date').textContent = AppState.simulatedDate.toLocaleString('en-US', options);

  // Transition to the target simulated day
  switchToDay(dayNumber);
}
