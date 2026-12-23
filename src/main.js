import * as THREE from "three";
import { startAudio, stopAudio, setMasterVolume } from "./audio.js";

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x050510);
scene.fog =
  new THREE.FogExp2(
    0x050510,
    0.008
  );

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.z = 25;

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

document.body.innerHTML = "";
document.body.appendChild(
  renderer.domElement
);

// Re-append audio control overlay if body innerHTML was cleared
const audioControlsHTML = `
    <div id="audio-controls">
      <button id="start-btn">Iniciar Experiência</button>
      <button id="stop-btn" disabled>Parar</button>
      <div id="volume-wrapper">
        <label for="volume-slider">Volume</label>
        <input type="range" id="volume-slider" min="-40" max="0" value="-15" step="1">
      </div>
      <div id="status-msg">Aguardando início...</div>
    </div>
`;
const div = document.createElement('div');
div.innerHTML = audioControlsHTML;
document.body.appendChild(div.firstElementChild);

const yellowLight =
  new THREE.PointLight(
    0xffd700,
    500
  );

const blueLight =
  new THREE.PointLight(
    0x3366ff,
    500
  );

const redLight =
  new THREE.PointLight(
    0xff3300,
    500
  );

scene.add(yellowLight);
scene.add(blueLight);
scene.add(redLight);

const colors = [
  0xffd700,
  0xff3300,
  0x0033ff,
  0x7a00ff,
  0x00cc66
];

const octagons = [];

for (let i = 0; i < 10; i++) {

  const geometry =
    new THREE.CylinderGeometry(
      2 + i * 1.5,
      2 + i * 1.5,
      0.15,
      8,
      1,
      true
    );

  const material =
    new THREE.MeshPhongMaterial({
      color:
        colors[
          i % colors.length
        ],
      wireframe: true
    });

  const mesh =
    new THREE.Mesh(
      geometry,
      material
    );

  scene.add(mesh);

  octagons.push({
    mesh,
    speed:
      0.001 +
      Math.random() * 0.005,
    phase:
      Math.random() *
      Math.PI *
      2
  });

}
const particleCount = 6000;

const positions = [];

for (
  let i = 0;
  i < particleCount;
  i++
) {

  positions.push(
    (Math.random() - 0.5) * 300
  );

  positions.push(
    (Math.random() - 0.5) * 300
  );

  positions.push(
    (Math.random() - 0.5) * 300
  );

}

const starGeometry =
  new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    positions,
    3
  )
);

const starMaterial =
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.2
  });

const stars =
  new THREE.Points(
    starGeometry,
    starMaterial
  );

scene.add(stars);

// Abstract Audio-Visual Synchronization State
let globalEventPulse = 0;
let currentTimbreState = 0;

function handleAudioEvent({ freq, intensity, timbre, pan, duration }) {
  globalEventPulse = intensity * 2.5;
  currentTimbreState = timbre;

  // Modulate lights abstractly based on musical parameters
  yellowLight.intensity = 300 + intensity * 600;
  blueLight.intensity = 300 + freq * 0.5;
}

// UI Controllers Wiring
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const volumeSlider = document.getElementById("volume-slider");
const statusMsg = document.getElementById("status-msg");

startBtn.addEventListener("click", async () => {
  statusMsg.textContent = "Iniciando áudio...";
  await startAudio(handleAudioEvent);
  startBtn.disabled = true;
  stopBtn.disabled = false;
  statusMsg.textContent = "Experiência Ativa (Serial)";
});

stopBtn.addEventListener("click", () => {
  stopAudio();
  startBtn.disabled = false;
  stopBtn.disabled = true;
  statusMsg.textContent = "Interrompido";
});

volumeSlider.addEventListener("input", (e) => {
  setMasterVolume(e.target.value);
});


const clock =
  new THREE.Clock();

function animate() {

  requestAnimationFrame(
    animate
  );

  const t =
    clock.getElapsedTime();
    yellowLight.position.x =
  Math.cos(t * 0.3) * 25;

yellowLight.position.z =
  Math.sin(t * 0.3) * 25;

blueLight.position.x =
  Math.cos(t * 0.2 + 2) * 30;

blueLight.position.y =
  Math.sin(t * 0.2 + 2) * 30;

redLight.position.x =
  Math.cos(t * 0.4 + 4) * 20;

redLight.position.z =
  Math.sin(t * 0.4 + 4) * 20;

  // Decay global pulse
  if (globalEventPulse > 0) {
    globalEventPulse *= 0.95;
  }

  octagons.forEach(
    (obj, index) => {

      // Abstract synchronization: modulation influenced by global musical pulse & timbre
      const pulseMod = 1 + globalEventPulse * (index % 2 === 0 ? 1 : -1) * 0.2;

      obj.mesh.rotation.x +=
        obj.speed * pulseMod;

      obj.mesh.rotation.y +=
        obj.speed * pulseMod;

      obj.mesh.position.z =
        Math.sin(
          t +
          obj.phase
        ) * 1.5 * (1 + globalEventPulse);

    }
  );

  renderer.render(
    scene,
    camera
  );

}

animate();

window.addEventListener(
  "resize",
  () => {
   stars.rotation.y +=
  0.0005;
    camera.aspect =
      window.innerWidth /
      window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

  }
);


