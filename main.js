// Disable automatic scroll restoration so boot sequence is always visible
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// Initialize Lucide Icons
lucide.createIcons();

// Add Mouse Glow to DOM
const mouseGlow = document.createElement('div');
mouseGlow.className = 'mouse-glow';
document.body.appendChild(mouseGlow);

// Lock scrolling initially for boot sequence
document.body.style.overflow = 'hidden';

// Custom cursor behavior
const cursor = document.querySelector('.custom-cursor');
const cursorDot = document.querySelector('.custom-cursor-dot');
let mouseX = 0;
let mouseY = 0;
let currentCursorX = 0;
let currentCursorY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  // Custom cursor position
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});

// Smooth cursor follow with animation frame
function updateCursor() {
  currentCursorX += (mouseX - currentCursorX) * 0.15;
  currentCursorY += (mouseY - currentCursorY) * 0.15;
  
  cursor.style.left = currentCursorX + 'px';
  cursor.style.top = currentCursorY + 'px';
  
  mouseGlow.style.left = currentCursorX + 'px';
  mouseGlow.style.top = currentCursorY + 'px';
  
  requestAnimationFrame(updateCursor);
}
updateCursor();

// Add hover effects for buttons and links
const interactives = document.querySelectorAll('a, button, input, .hologram-viewer, .hero-interactive-panel, .calibration-card');
interactives.forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('click-active'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('click-active'));
});

// Interactive 3D Card Hover Tilt Effect
const cards3d = document.querySelectorAll('.hero-interactive-panel, .hologram-viewer');
cards3d.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position inside element
    const y = e.clientY - rect.top;  // y position inside element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Tilt calculations (-10 to 10 deg)
    const rotateY = ((x - centerX) / centerX) * 12;
    const rotateX = -((y - centerY) / centerY) * 12;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    // Restore specific default styling for hero panel if needed
    if(card.classList.contains('hero-interactive-panel')) {
      card.style.transform = `perspective(1000px) rotateY(-15deg) rotateX(10deg)`;
    }
  });
});

// --- THREE.JS 3D SCENE SETUP ---
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 12;

// Renderer setup
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xff2a5f, 2, 30);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x00f3ff, 2, 30);
pointLight2.position.set(-5, -5, 5);
scene.add(pointLight2);

// --- CREATE HOLOGRAPHIC NEURAL NET / PARTICLE SWARM ---
const particlesCount = 1800;
const particleGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particlesCount * 3);
const colors = new Float32Array(particlesCount * 3);
const sizes = new Float32Array(particlesCount);

const colorCyan = new THREE.Color(0x00f3ff);
const colorRed = new THREE.Color(0xff2a5f);

// Create sphere coordinate distribution for particles
for(let i = 0; i < particlesCount; i++) {
  // Sphere distribution
  const u = Math.random();
  const v = Math.random();
  const theta = u * 2.0 * Math.PI;
  const phi = Math.acos(2.0 * v - 1.0);
  
  // Layered sphere look (some core particles, some outer shell)
  const layer = Math.random();
  let radius = 4.2;
  if (layer < 0.15) {
    radius = 1.2 + Math.random() * 0.5; // Core
  } else if (layer < 0.4) {
    radius = 2.8 + Math.random() * 0.8; // Middle mesh
  } else {
    radius = 4.2 + Math.random() * 0.4; // Outer shell
  }
  
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radius * Math.cos(phi);

  // Assign colors based on radius (cyan outer shell, red inner core)
  const mixedColor = colorRed.clone().lerp(colorCyan, radius / 5.0);
  colors[i * 3] = mixedColor.r;
  colors[i * 3 + 1] = mixedColor.g;
  colors[i * 3 + 2] = mixedColor.b;

  // Particle sizes
  sizes[i] = Math.random() * 2.0 + 0.5;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

// Custom canvas glowing circle particle texture
function createParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(0,243,255,0.8)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 16);
  return new THREE.CanvasTexture(canvas);
}

const particleMaterial = new THREE.PointsMaterial({
  size: 0.15,
  sizeAttenuation: true,
  vertexColors: true,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  map: createParticleTexture()
});

const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particleSystem);

// --- CREATE NEURAL NET MESH CONNECTING LINES ---
const lineMaterial = new THREE.LineBasicMaterial({
  color: 0x00f3ff,
  transparent: true,
  opacity: 0.08,
  blending: THREE.AdditiveBlending
});

const linePositions = [];
// Connect particles that are close to each other
for (let i = 0; i < particlesCount; i += 8) { // Step to keep count optimized
  const x1 = positions[i * 3];
  const y1 = positions[i * 3 + 1];
  const z1 = positions[i * 3 + 2];

  for (let j = i + 8; j < particlesCount; j += 12) {
    const x2 = positions[j * 3];
    const y2 = positions[j * 3 + 1];
    const z2 = positions[j * 3 + 2];

    const dist = Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2);
    if (dist < 1.4) {
      linePositions.push(x1, y1, z1);
      linePositions.push(x2, y2, z2);
    }
  }
}

const lineGeometry = new THREE.BufferGeometry();
lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
const neuralLines = new THREE.LineSegments(lineGeometry, lineMaterial);
scene.add(neuralLines);

// --- 3D PARTICLE WAVES ANIMATION & PARTICLES PARALLAX ---
let targetRotationX = 0;
let targetRotationY = 0;
let currentRotationX = 0;
let currentRotationY = 0;

// Track window dimension
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Interactive Mouse Parallax (Slow rotation)
window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth) - 0.5;
  const y = (e.clientY / window.innerHeight) - 0.5;
  
  targetRotationY = x * 0.8;
  targetRotationX = y * 0.8;
});

const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  
  // Wave/Undulation motions for neural lines and particles
  const positionsAttr = particleGeometry.attributes.position.array;
  for(let i = 0; i < particlesCount; i++) {
    const i3 = i * 3;
    const x = positionsAttr[i3];
    const y = positionsAttr[i3 + 1];
    
    // Add sinusoidal wave displacement on Z axis
    positionsAttr[i3 + 2] += Math.sin(elapsedTime * 2.0 + x * 0.5 + y * 0.5) * 0.003;
  }
  particleGeometry.attributes.position.needsUpdate = true;
  
  // Smoothly interpolate rotations (LERP) for mouse parallax
  currentRotationY += (targetRotationY - currentRotationY) * 0.05;
  currentRotationX += (targetRotationX - currentRotationX) * 0.05;
  
  particleSystem.rotation.y = elapsedTime * 0.05 + currentRotationY;
  particleSystem.rotation.x = elapsedTime * 0.03 + currentRotationX;
  
  neuralLines.rotation.y = elapsedTime * 0.05 + currentRotationY;
  neuralLines.rotation.x = elapsedTime * 0.03 + currentRotationX;
  
  // Slow pulse for lights
  pointLight1.position.x = Math.sin(elapsedTime) * 6;
  pointLight1.position.y = Math.cos(elapsedTime * 0.8) * 6;
  
  pointLight2.position.x = -Math.sin(elapsedTime * 0.8) * 6;
  pointLight2.position.y = -Math.cos(elapsedTime) * 6;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// --- GSAP SCROLLTRIGGER & SCROLLTO ANIMATIONS ---
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// --- MASTER PAGE LOAD ANIMATION ---
const tlLoad = gsap.timeline({ paused: true });

// Initial states for loading
gsap.set('.navbar', { y: -100, opacity: 0 });
gsap.set('.hero-title, .hero-desc, .hero-actions, .hero-subtitle-wrapper', { y: 50, opacity: 0 });
gsap.set(particleSystem.scale, { x: 0, y: 0, z: 0 });
gsap.set('.hero-interactive-panel', { opacity: 0, x: 100 });

// Build the timeline steps
tlLoad
  .to('.navbar', { y: 0, opacity: 1, duration: 1, ease: 'power3.out' })
  .to('.hero-subtitle-wrapper', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
  .to('.hero-title', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
  .to('.hero-desc', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
  .to('.hero-actions', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
  .to(particleSystem.scale, { x: 1, y: 1, z: 1, duration: 1.5, ease: 'elastic.out(1, 0.7)' }, '-=1')
  .to('.hero-interactive-panel', { opacity: 1, x: 0, duration: 1.2, ease: 'back.out(1.5)' }, '-=1.2');

// Play animation sequence on window load
window.addEventListener('load', () => {
  // Ensure we start at the very top (the boot terminal)
  window.scrollTo(0, 0);

  // Pause master animations
  tlLoad.pause();

  const bootLines = [
    "Initializing secure connection to ROBOTIC core... [OK]",
    "Connecting to nodes at C:\\Users\\91905\\.gemini\\antigravity\\scratch\\robotic-3d-site... [OK]",
    "Authentication details: GUEST_ACCESS_GRANTED.",
    "Loading Neural Synapse Core... [OK]",
    "Loading Spectrum Analyzer... [OK]",
    "SYSTEM FULLY OPERATIONAL. INITIATING HANDSHAKE..."
  ];

  const terminalBody = document.getElementById('terminal-body');
  const terminalInputLine = document.querySelector('.terminal-line-input');
  
  let currentLineIdx = 0;

  function typeNextLine() {
    if (currentLineIdx < bootLines.length) {
      const line = document.createElement('div');
      line.className = 'terminal-line text-cyan';
      terminalBody.insertBefore(line, terminalInputLine);
      
      let charIdx = 0;
      let text = bootLines[currentLineIdx];
      
      function typeChar() {
        if (charIdx < text.length) {
          line.innerHTML += text.charAt(charIdx);
          charIdx++;
          // Faster typing for boot sequence
          setTimeout(typeChar, Math.random() * 15 + 10);
        } else {
          currentLineIdx++;
          setTimeout(typeNextLine, 200); // Wait before next line
        }
      }
      typeChar();
    } else {
    // Boot sequence finished
    terminalInputLine.style.display = 'flex'; // Changed to flex for proper layout
    
    // Cinematic transition down to Home
    setTimeout(() => {
      gsap.to('#initialization', { filter: 'blur(10px)', opacity: 0, duration: 1.5, ease: 'power2.inOut' });
      
      gsap.to(window, { 
        scrollTo: '#hero', 
        duration: 2.5, 
        ease: 'power3.inOut',
        onComplete: () => {
          document.body.style.overflow = ''; // Unlock scrolling
          tlLoad.play(); // Play master hero animations
          // Hide initialization completely to prevent layout issues later
          document.getElementById('initialization').style.display = 'none';
        }
      });
    }, 1200);
    }
  }

  // Start typing after a short initial pause
  setTimeout(typeNextLine, 600);
});

// 1. Horizontal Scroll Animation
const horizontalTrack = document.querySelector('.horizontal-track');
const horizontalContainer = document.querySelector('.horizontal-scroll-container');

// Compute how much we need to scroll horizontally
function getScrollAmount() {
  let trackWidth = horizontalTrack.scrollWidth;
  return -(trackWidth - window.innerWidth);
}

const tween = gsap.to(horizontalTrack, {
  x: getScrollAmount,
  ease: 'none',
  scrollTrigger: {
    trigger: horizontalContainer,
    pin: true,
    scrub: 1,
    start: 'top top',
    end: () => `+=${horizontalTrack.scrollWidth - window.innerWidth}`,
    invalidateOnRefresh: true,
    // Add progress updating callback for navbar syncing
    onUpdate: (self) => {
      // Sync navbar links active states
      const progress = self.progress;
      const navItems = document.querySelectorAll('.nav-item');
      navItems.forEach(item => item.classList.remove('active'));
      
      if (progress < 0.1) {
        document.querySelector('[data-target="0"]').classList.add('active'); // Home
      } else if (progress >= 0.1 && progress < 0.45) {
        document.querySelector('[data-target="1"]').classList.add('active'); // Neural Net
      } else if (progress >= 0.45 && progress < 0.78) {
        document.querySelector('[data-target="2"]').classList.add('active'); // Cyber Frame
      } else {
        document.querySelector('[data-target="3"]').classList.add('active'); // Quantum Cores
      }
    }
  }
});

// Orbit the 3D camera along with the scroll sequence
gsap.to(camera.position, {
  x: -4,
  y: 2,
  z: 10,
  scrollTrigger: {
    trigger: horizontalContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true
  }
});

gsap.to(particleSystem.scale, {
  x: 1.1,
  y: 1.1,
  z: 1.1,
  scrollTrigger: {
    trigger: horizontalContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true
  }
});

// 2. Vertical Calibration Cards Animation (Scroll Reveals)
const cards = document.querySelectorAll('.calibration-card');
cards.forEach((card, index) => {
  gsap.fromTo(card, 
    { opacity: 0, x: 50 },
    { 
      opacity: 1, 
      x: 0, 
      duration: 1,
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        end: 'top 50%',
        scrub: true,
        toggleActions: 'play none none reverse'
      }
    }
  );
  
  // Rotate the 3D scene camera to lock close view for calibration
  if (index === 0) {
    gsap.to(camera.position, {
      x: 0,
      y: 0,
      z: 7,
      scrollTrigger: {
        trigger: '#calibration',
        start: 'top 80%',
        end: 'top 20%',
        scrub: true
      }
    });
  }
});

// Intersection Observer for Vertical Reveals (info blocks)
const scrollReveals = document.querySelectorAll('.scroll-reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    }
  });
}, { threshold: 0.15 });

scrollReveals.forEach(el => observer.observe(el));

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navLinks = document.getElementById('nav-links');

mobileMenuBtn.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-active');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-item').forEach(link => {
  link.addEventListener('click', (e) => {
    navLinks.classList.remove('mobile-active');
    
    // Smooth scrolling for existing anchors
    const targetId = link.getAttribute('href').substring(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({behavior: 'smooth'});
    }
    
    // Update active class manually
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    link.classList.add('active');
  });
});

// --- COMMAND TERMINAL INTERFACE LOGIC ---
const terminalInput = document.getElementById('terminal-input');
const terminalBody = document.getElementById('terminal-body');

const commandsList = {
  help: 'Available actions: [status, calibrate, override, about, clear]',
  status: 'SYSTEM STATUS: <span class="text-cyan">ONLINE</span><br>Core Temp: <span class="text-cyan">42.5C</span><br>Neural Nodes: <span class="text-cyan">1800 Active</span><br>Coolant Leakage: <span class="text-cyan">0.0%</span><br>Safety Threshold: <span class="text-cyan">SECURE</span>',
  calibrate: 'Initiating full-sequence visual recalibration... <span class="text-cyan">DONE</span>.<br>Optimizing neural line segment paths... <span class="text-cyan">SUCCESS</span>.',
  override: '<span class="text-red">WARNING: OVERRIDING SYNAPTIC LIMITS. EMERGENCY CORE COOLANT FLOOD INITIATING...</span>',
  about: 'ROBOTIC PROTOTYPE V.09-X. Designed for maximum bio-synthetic integration. Core model rendered procedurally in WebGL.',
  clear: ''
};

terminalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const inputVal = terminalInput.value.trim().toLowerCase();
    terminalInput.value = '';
    
    if (inputVal === '') return;

    // Append entered command
    appendTerminalLine(`<span class="prompt">></span> ${inputVal}`);

    // Process commands
    if (inputVal === 'clear') {
      // Clear all lines except input
      const lines = terminalBody.querySelectorAll('.terminal-line');
      lines.forEach(line => line.remove());
      return;
    }

    if (commandsList.hasOwnProperty(inputVal)) {
      let outputMsg = commandsList[inputVal];
      
      // Dynamic effects based on command execution
      if(inputVal === 'calibrate') {
        // Pulse particles rapidly in Three.js
        gsap.fromTo(particleSystem.scale, 
          { x: 1.5, y: 1.5, z: 1.5 },
          { x: 1.0, y: 1.0, z: 1.0, duration: 2.0, ease: 'power2.out' }
        );
        // Pulse lines opacity
        gsap.fromTo(lineMaterial, 
          { opacity: 0.6 },
          { opacity: 0.08, duration: 2.0 }
        );
      } else if (inputVal === 'override') {
        // Change colors of particle system to RED
        gsap.to(lineMaterial.color, { r: 1, g: 0.16, b: 0.37, duration: 1 });
        // Flashes lights
        gsap.to(pointLight1, { intensity: 6, duration: 0.2, yoyo: true, repeat: 5 });
        setTimeout(() => {
          appendTerminalLine('System levels critical. Resetting colors to nominal values...');
          gsap.to(lineMaterial.color, { r: 0, g: 0.95, b: 1, duration: 2 });
        }, 5000);
      }

      appendTerminalLine(outputMsg);
    } else {
      appendTerminalLine(`Command not recognized: <span class="text-red">${inputVal}</span>. Type <span class="text-cyan">help</span> for guidelines.`);
    }
  }
});

function appendTerminalLine(content) {
  const line = document.createElement('div');
  line.className = 'terminal-line';
  line.innerHTML = content;
  
  // Insert before input line
  const inputLine = terminalBody.querySelector('.terminal-line-input');
  terminalBody.insertBefore(line, inputLine);
  
// Scroll to bottom
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

// --- AI TUTOR INTERFACE LOGIC ---
const tutorInput = document.getElementById('tutor-input');
const tutorSendBtn = document.getElementById('tutor-send');
const chatWindow = document.getElementById('chat-window');
const sqBtns = document.querySelectorAll('.sq-btn');

function appendUserMessage(text) {
  const msgHtml = `
    <div class="chat-message user-message">
      <div class="msg-bubble">
        <p>${text}</p>
      </div>
    </div>
  `;
  chatWindow.insertAdjacentHTML('beforeend', msgHtml);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function appendAIMessage(text) {
  const msgId = 'ai-msg-' + Date.now();
  const msgHtml = `
    <div class="chat-message ai-message" id="${msgId}">
      <div class="msg-avatar"><img src="cyber_robot.png" alt="AI"></div>
      <div class="msg-bubble">
        <p class="typing-indicator" style="animation: dotPulse 1s infinite">Typing...</p>
      </div>
    </div>
  `;
  chatWindow.insertAdjacentHTML('beforeend', msgHtml);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  
  // Simulate network delay
  setTimeout(() => {
    document.querySelector(`#${msgId} .msg-bubble p`).innerHTML = text;
    document.querySelector(`#${msgId} .msg-bubble p`).style.animation = 'none';
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }, 1000 + Math.random() * 1500);
}

function handleTutorSubmit() {
  const text = tutorInput.value.trim();
  if (!text) return;
  
  appendUserMessage(text);
  tutorInput.value = '';
  
  // Simple canned response
  appendAIMessage("That is an excellent question! Analyzing your query against our neural network databases. To fully understand this, we need to dive into the core principles of the subject. Shall I pull up a Virtual Lab simulation for you to visualize this interactively?");
}

tutorSendBtn.addEventListener('click', handleTutorSubmit);

tutorInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    handleTutorSubmit();
  }
});

// Suggested Question Buttons
sqBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tutorInput.value = btn.innerText;
    handleTutorSubmit();
  });
});

// --- VIRTUAL STEM LABORATORIES MODAL LOGIC ---
const labData = {
  physics: {
    icon: 'atom',
    title: 'Physics Laboratory',
    overview: 'A fully simulated physics environment allowing you to manipulate gravity, friction, and electromagnetic forces in real-time.',
    experiments: ['Quantum Double Slit Experiment', 'Kinematics & Projectile Motion', 'Electromagnetic Field Visualizer'],
    objectives: ['Understand wave-particle duality', 'Calculate vector trajectories', 'Visualize invisible forces']
  },
  chemistry: {
    icon: 'flask-conical',
    title: 'Chemistry Laboratory',
    overview: 'Safely mix volatile compounds and observe molecular reactions at the atomic scale using our proprietary chemistry engine.',
    experiments: ['Acid-Base Titration Simulator', 'Organic Synthesis Reactor', 'Atomic Bonding Visualizer'],
    objectives: ['Determine unknown concentrations', 'Build complex organic molecules', 'Understand covalent bonding']
  },
  biology: {
    icon: 'dna',
    title: 'Biology Laboratory',
    overview: 'Dive inside living cells and explore complex anatomical structures through interactive 3D biological models.',
    experiments: ['Cellular Mitosis Simulator', 'DNA Sequencing & Splicing', 'Human Organ Systems Viewer'],
    objectives: ['Identify cellular organelles', 'Understand genetic coding', 'Explore physiological systems']
  },
  electronics: {
    icon: 'cpu',
    title: 'Electronics Laboratory',
    overview: 'Design, build, and test complex circuits and embedded systems on a virtual breadboard without the risk of short-circuits.',
    experiments: ['Microcontroller Programming', 'Logic Gate Simulator', 'Robotic Servo Control'],
    objectives: ['Design functional PCB layouts', 'Understand boolean logic', 'Program autonomous routines']
  },
  robotics: {
    icon: 'bot',
    title: 'Robotics Innovation Lab',
    overview: 'An advanced simulation facility dedicated to embedded systems, machine learning integration, and autonomous robotics.',
    experiments: ['Bipedal Movement Algorithms', 'Drone Swarm Navigation', 'Sensor Data Processing pipeline', 'Computer Vision Recognition'],
    objectives: ['Train AI navigation models', 'Calibrate multi-axis robotic joints', 'Analyze real-time sensor arrays', 'Deploy autonomous agents']
  },
  anatomy: {
    icon: 'activity',
    title: 'Human Anatomy Explorer',
    overview: 'Dive into a high-fidelity 3D holographic projection of the human body. Dissect and analyze organ systems layer by layer in a fully immersive environment.',
    experiments: ['Cardiovascular System Flow', 'Neurological Pathway Tracing', 'Skeletal Kinematics'],
    objectives: ['Understand 3D spatial relationships of organs', 'Identify major vascular networks', 'Analyze muscle and bone interactions']
  },
  solar: {
    icon: 'sun',
    title: 'Solar System Explorer',
    overview: 'An Augmented Reality (AR) projection bringing the entire solar system to your desk. Manipulate orbits, inspect planetary surfaces, and fast-forward time.',
    experiments: ['Orbital Mechanics Simulation', 'Solar Flare Analysis', 'Planetary Gravity Wells'],
    objectives: ['Comprehend scale and distance in space', 'Calculate orbital velocities', 'Study atmospheric compositions']
  },
  molecular: {
    icon: 'atom',
    title: 'Molecular Structure Viewer',
    overview: 'Examine the fundamental building blocks of the universe. Rotate, scale, and interact with complex molecular models including DNA double helices and crystalline structures.',
    experiments: ['DNA Base Pair Sequencing', 'Covalent Bond Stress Testing', 'Protein Folding Simulation'],
    objectives: ['Visualize 3D chemical bonds', 'Identify atomic valences', 'Simulate molecular interactions under heat']
  },
  engineering: {
    icon: 'settings',
    title: 'Engineering Simulator',
    overview: 'A digital twin sandbox for mechanical engineering. Render complex turbine engines and robotic gear mechanisms as holographic wireframes to test structural integrity.',
    experiments: ['Turbine Stress Analysis', 'Gear Ratio Optimization', 'Fluid Dynamics in Pipes'],
    objectives: ['Design efficient mechanical systems', 'Analyze failure points under load', 'Optimize aerodynamic profiles']
  }
};

const labModal = document.getElementById('lab-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalTitle = document.getElementById('modal-title');
const modalDynamicIcon = document.getElementById('modal-dynamic-icon');
const modalBody = document.getElementById('modal-body');
const labOpenBtns = document.querySelectorAll('.lab-open-btn');

function openLabModal(labKey) {
  const data = labData[labKey];
  if (!data) return;

  // Update header
  modalTitle.innerText = data.title;
  modalDynamicIcon.setAttribute('data-lucide', data.icon);
  lucide.createIcons(); // Re-render the specific icon

  // Build body HTML
  let bodyHtml = `
    <h4>Overview</h4>
    <p>${data.overview}</p>
    
    <h4>Featured Experiments</h4>
    <ul>
      ${data.experiments.map(exp => `<li>${exp}</li>`).join('')}
    </ul>
    
    <h4>Educational Objectives</h4>
    <ul>
      ${data.objectives.map(obj => `<li>${obj}</li>`).join('')}
    </ul>
  `;

  // Inject photo for Solar System if requested
  if (labKey === 'solar') {
    bodyHtml += `
      <div style="margin-top: 20px; border: 1px solid rgba(0, 243, 255, 0.3); border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);">
        <img src="assets/ar_solar_system.png" alt="AR Solar System Reference" style="width: 100%; height: auto; display: block;" />
      </div>
    `;
  }

  modalBody.innerHTML = bodyHtml;

  // Open modal
  labModal.classList.add('open');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Attach events to all Virtual Lab cards
document.querySelectorAll('.lab-card:not(.featured-lab-card) .lab-open-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const card = e.target.closest('.lab-card');
    const lab = card.getAttribute('data-lab');
    openLabModal(lab);
  });
});

// Attach events to Robotics Lab buttons
document.querySelectorAll('.featured-lab-card .lab-open-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    openLabModal('robotics');
  });
});

// Attach events to 3D Learning Module buttons
document.querySelectorAll('.module-explore-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const card = e.target.closest('.module-card');
    const moduleKey = card.getAttribute('data-module');
    openLabModal(moduleKey);
  });
});

// Close modal
function closeLabModal() {
  labModal.classList.remove('active');
  document.body.style.overflow = 'auto'; // restore scrolling
}

labOpenBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Find the closest lab card to determine which lab was clicked
    const card = e.target.closest('.lab-card');
    if (card) {
      const labKey = card.getAttribute('data-lab');
      openLabModal(labKey);
    }
  });
});

closeModalBtn.addEventListener('click', closeLabModal);

// Close modal when clicking outside of it
labModal.addEventListener('click', (e) => {
  if (e.target === labModal) {
    closeLabModal();
  }
});

// --- THREE.JS ROBOTICS LAB UPGRADE ---
function initRoboticsScene() {
  const container = document.getElementById('three-robotics-container');
  if (!container) return;

  // 1. Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020205);

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 10, 20);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 2. Controls
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 10;
  controls.maxDistance = 35;
  controls.maxPolarAngle = Math.PI / 2 + 0.1; // Restrict below ground

  // 3. Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x00f3ff, 1.5, 50);
  cyanLight.position.set(-5, 10, 5);
  cyanLight.castShadow = true;
  scene.add(cyanLight);

  const purpleLight = new THREE.PointLight(0xb400ff, 1.2, 50);
  purpleLight.position.set(5, 5, -5);
  purpleLight.castShadow = true;
  scene.add(purpleLight);

  // Add a subtle grid helper for cyberpunk feel
  const gridHelper = new THREE.GridHelper(20, 20, 0x00f3ff, 0x222222);
  gridHelper.position.y = -0.01;
  scene.add(gridHelper);

  // 4. Hierarchical Robotic Arm Assembly
  const armGroup = new THREE.Group();
  scene.add(armGroup);

  const matDark = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6, metalness: 0.8 });
  const matCyan = new THREE.MeshStandardMaterial({ color: 0x00f3ff, emissive: 0x005566, roughness: 0.2, metalness: 0.9 });
  const matPurple = new THREE.MeshStandardMaterial({ color: 0xb400ff, emissive: 0x330055, roughness: 0.2, metalness: 0.9 });

  // Base
  const baseGeo = new THREE.CylinderGeometry(2, 2.5, 1, 32);
  const base = new THREE.Mesh(baseGeo, matDark);
  base.position.y = 0.5;
  base.castShadow = true;
  base.receiveShadow = true;
  armGroup.add(base);

  // Swivel Joint (rotates on Y)
  const swivel = new THREE.Group();
  swivel.position.y = 1;
  base.add(swivel);

  const swivelMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 32), matCyan);
  swivelMesh.position.y = 0.25;
  swivelMesh.castShadow = true;
  swivel.add(swivelMesh);

  // Lower Arm
  const lowerArmGeo = new THREE.BoxGeometry(0.8, 5, 0.8);
  const lowerArm = new THREE.Mesh(lowerArmGeo, matDark);
  lowerArm.position.y = 2.5;
  lowerArm.castShadow = true;
  swivel.add(lowerArm);

  // Elbow Joint (rotates on X)
  const elbow = new THREE.Group();
  elbow.position.y = 5; // Top of lower arm
  swivel.add(elbow);

  const elbowMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 16), matPurple);
  elbowMesh.rotation.z = Math.PI / 2;
  elbowMesh.castShadow = true;
  elbow.add(elbowMesh);

  // Upper Arm
  const upperArmGeo = new THREE.BoxGeometry(0.6, 4, 0.6);
  const upperArm = new THREE.Mesh(upperArmGeo, matDark);
  upperArm.position.y = 2; // Move up from elbow center
  upperArm.castShadow = true;
  elbow.add(upperArm);

  // Wrist/Claw
  const clawGeo = new THREE.ConeGeometry(0.8, 1.5, 4);
  const claw = new THREE.Mesh(clawGeo, matCyan);
  claw.position.y = 4.5;
  claw.rotation.y = Math.PI / 4;
  claw.castShadow = true;
  elbow.add(claw);

  // 5. Floating Particles
  const particlesGeo = new THREE.BufferGeometry();
  const particlesCount = 100;
  const posArray = new Float32Array(particlesCount * 3);
  for(let i=0; i<particlesCount*3; i++) {
    posArray[i] = (Math.random() - 0.5) * 20;
  }
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMat = new THREE.PointsMaterial({ size: 0.1, color: 0x00f3ff, transparent: true, opacity: 0.6 });
  const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particlesMesh);

  // 6. Animation Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    
    const t = clock.getElapsedTime();

    // Rotate swivel base back and forth
    swivel.rotation.y = Math.sin(t * 0.5) * 1.5;

    // Bend elbow
    elbow.rotation.x = Math.sin(t * 0.8) * 0.8 + 0.4;

    // Slowly rotate claw
    claw.rotation.y += 0.02;

    // Float particles
    particlesMesh.rotation.y = t * 0.05;

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  // 7. Handle Resize
  window.addEventListener('resize', () => {
    if (container.clientWidth && container.clientHeight) {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }
  });

  // Re-check sizing periodically in case layout shifts (like modal openings or grid changes)
  setInterval(() => {
    if (container.clientWidth !== renderer.domElement.width || container.clientHeight !== renderer.domElement.height) {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }
  }, 1000);
}

// --- 3D AIR LEARNING ENVIRONMENT ---
function initAirLearningScenes() {
  const scenesToInit = [
    { id: 'canvas-anatomy', type: 'anatomy' },
    { id: 'canvas-solar', type: 'solar' },
    { id: 'canvas-molecular', type: 'molecular' },
    { id: 'canvas-engineering', type: 'engineering' }
  ];

  scenesToInit.forEach(config => {
    const container = document.getElementById(config.id);
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 20;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // disable zoom to prevent scrolling issues on page

    // Common lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);

    let animationGroup = new THREE.Group();
    scene.add(animationGroup);

    // Build Specific Scene
    if (config.type === 'anatomy') {
      const light = new THREE.PointLight(0xff0055, 2, 50);
      light.position.set(0, 5, 5);
      scene.add(light);
      
      // Abstract Heart (TorusKnot)
      const heartGeo = new THREE.TorusKnotGeometry(3, 1, 100, 16);
      const heartMat = new THREE.MeshStandardMaterial({ color: 0xff0055, emissive: 0x550011, wireframe: true, transparent: true, opacity: 0.8 });
      const heart = new THREE.Mesh(heartGeo, heartMat);
      animationGroup.add(heart);

      config.update = (t) => {
        heart.rotation.y = t * 0.5;
        heart.rotation.x = t * 0.2;
        const scale = 1 + Math.sin(t * 5) * 0.1; // heartbeat pulse
        heart.scale.set(scale, scale, scale);
      };
    } 
    else if (config.type === 'solar') {
      const sunLight = new THREE.PointLight(0xffdd00, 2, 100);
      scene.add(sunLight);

      // Sun
      const sunGeo = new THREE.SphereGeometry(2.5, 32, 32);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdd00 });
      const sun = new THREE.Mesh(sunGeo, sunMat);
      animationGroup.add(sun);

      // Planets
      const planets = [];
      const colors = [0x00f3ff, 0xff5500, 0xb400ff];
      const distances = [5, 8, 12];
      const sizes = [0.5, 0.8, 1.2];
      const speeds = [1, 0.6, 0.3];

      for (let i=0; i<3; i++) {
        const planetGroup = new THREE.Group();
        animationGroup.add(planetGroup);

        const planetGeo = new THREE.SphereGeometry(sizes[i], 16, 16);
        const planetMat = new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.4 });
        const planet = new THREE.Mesh(planetGeo, planetMat);
        planet.position.x = distances[i];
        planetGroup.add(planet);

        // Orbit trail
        const trailGeo = new THREE.RingGeometry(distances[i]-0.05, distances[i]+0.05, 64);
        const trailMat = new THREE.MeshBasicMaterial({ color: colors[i], side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
        const trail = new THREE.Mesh(trailGeo, trailMat);
        trail.rotation.x = Math.PI / 2;
        animationGroup.add(trail);

        planets.push({ group: planetGroup, speed: speeds[i] });
      }

      config.update = (t) => {
        sun.rotation.y = t * 0.2;
        planets.forEach(p => {
          p.group.rotation.y = t * p.speed;
          p.group.children[0].rotation.y = t * 2;
        });
      };
    }
    else if (config.type === 'molecular') {
      const light = new THREE.PointLight(0x00f3ff, 1.5, 50);
      light.position.set(0, 0, 10);
      scene.add(light);

      // Central atom
      const centerGeo = new THREE.SphereGeometry(1.5, 32, 32);
      const centerMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, emissive: 0x002244 });
      const center = new THREE.Mesh(centerGeo, centerMat);
      animationGroup.add(center);

      // Branch atoms
      for (let i=0; i<4; i++) {
        const branchGeo = new THREE.SphereGeometry(0.8, 16, 16);
        const branchMat = new THREE.MeshStandardMaterial({ color: 0xb400ff, emissive: 0x220044 });
        const branch = new THREE.Mesh(branchGeo, branchMat);
        
        const angle = (i / 4) * Math.PI * 2;
        branch.position.set(Math.cos(angle)*4, Math.sin(angle)*4, (i%2==0?2:-2));
        
        // Bond (cylinder)
        const distance = center.position.distanceTo(branch.position);
        const bondGeo = new THREE.CylinderGeometry(0.2, 0.2, distance, 8);
        const bondMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
        const bond = new THREE.Mesh(bondGeo, bondMat);
        
        // Orient bond
        bond.position.copy(branch.position).multiplyScalar(0.5);
        bond.lookAt(branch.position);
        bond.rotateX(Math.PI / 2);

        animationGroup.add(branch);
        animationGroup.add(bond);
      }

      config.update = (t) => {
        animationGroup.rotation.x = t * 0.3;
        animationGroup.rotation.y = t * 0.4;
      };
    }
    else if (config.type === 'engineering') {
      const light = new THREE.PointLight(0xffffff, 1.5, 50);
      light.position.set(5, 5, 5);
      scene.add(light);

      // Gear 1
      const gearGeo = new THREE.TorusGeometry(3, 1, 16, 32);
      const gearMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8, roughness: 0.2 });
      const gear1 = new THREE.Mesh(gearGeo, gearMat);
      animationGroup.add(gear1);

      // Gear 2
      const gear2 = new THREE.Mesh(gearGeo, gearMat);
      gear2.scale.set(0.6, 0.6, 0.6);
      gear2.position.set(4.8, 0, 0);
      animationGroup.add(gear2);

      config.update = (t) => {
        gear1.rotation.z = t * 0.5;
        gear2.rotation.z = -t * 0.83; // roughly correct gear ratio for visual
        animationGroup.rotation.y = Math.sin(t * 0.2) * 0.5;
        animationGroup.rotation.x = Math.sin(t * 0.3) * 0.3 + 0.2;
      };
    }

    // Add particle field to all
    const particlesGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(200 * 3);
    for(let i=0; i<200*3; i++) posArray[i] = (Math.random() - 0.5) * 40;
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({ size: 0.1, color: 0x00f3ff, transparent: true, opacity: 0.4 });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);

    const clock = new THREE.Clock();
    
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      
      if (config.update) config.update(t);
      particlesMesh.rotation.y = t * 0.02;

      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      if (container.clientWidth && container.clientHeight) {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      }
    });
  });
}

// Ensure Three.js is loaded before initializing
window.addEventListener('load', () => {
  if (typeof THREE !== 'undefined') {
    initRoboticsScene();
    initAirLearningScenes();
  }
});

// --- AI QUIZ GENERATOR SIMULATION ---
const quizBtn = document.getElementById('generate-quiz-btn');
const quizSimBox = document.getElementById('quiz-sim-box');

if (quizBtn && quizSimBox) {
  quizBtn.addEventListener('click', () => {
    quizBtn.disabled = true;
    quizSimBox.innerHTML = '<p class="text-cyan">Initializing AI generator...</p>';
    
    setTimeout(() => {
      quizSimBox.innerHTML += '<p class="text-purple">> Analyzing syllabus parameters...</p>';
    }, 800);

    setTimeout(() => {
      quizSimBox.innerHTML += '<p class="text-green">> Synthesizing questions...</p>';
    }, 1800);

    setTimeout(() => {
      quizSimBox.innerHTML = `
        <div style="color: #fff;">
          <strong>Q1:</strong> In an expanding universe, how does dark energy influence the cosmological constant over time?<br><br>
          <strong>Q2:</strong> Describe the mechanism by which CRISPR-Cas9 identifies target DNA sequences.<br><br>
          <button class="btn-primary btn-small w-100 mt-10">Start Generated Quiz</button>
        </div>
      `;
      quizBtn.disabled = false;
      
      // Re-initialize Lucide icons for the new button if needed, but not strictly required here
    }, 3200);
  });
}

// --- SMART CLASSROOM ECOSYSTEM PORTAL LOGIC ---
const portalTabs = document.querySelectorAll('.portal-tab');
const portalViews = document.querySelectorAll('.portal-view');

portalTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Remove active class from all tabs
    portalTabs.forEach(t => t.classList.remove('active'));
    // Add active class to clicked tab
    tab.classList.add('active');

    // Hide all portal views
    portalViews.forEach(view => {
      view.classList.remove('active');
    });

    // Show the target view
    const targetId = tab.getAttribute('data-target');
    const targetView = document.getElementById(targetId);
    if (targetView) {
      targetView.classList.add('active');
    }
  });
});
