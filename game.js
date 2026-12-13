
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { createWorld } from "./world/world.js";
import { createPlayer } from "./player/player.js";

// GAME SETUP
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc99b62);
scene.fog = new THREE.FogExp2(0xc99b62, 0.00019);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 12000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// LIGHTING
const sunlight = new THREE.DirectionalLight(0xffe0ad, 3);
sunlight.position.set(-100, 200, 100);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(new THREE.HemisphereLight(0xffe6c2, 0x75543a, 2));

// WORLD AND PLAYER
createWorld(scene);
const player = createPlayer(scene);

// CAMERA
const cameraOffset = new THREE.Vector3(0, 5, 9);
const cameraTarget = new THREE.Vector3();

camera.position.copy(player.position).add(cameraOffset);

// PC KEYBOARD CONTROLS
const keys = {};

window.addEventListener("keydown", (event) => {
  keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

// ANDROID TOUCH CONTROLS
const joystick = document.createElement("div");
joystick.style.cssText = `
  position:fixed;left:25px;bottom:30px;
  width:120px;height:120px;border-radius:50%;
  background:#ffffff35;border:2px solid #ffffff80;
  z-index:10;touch-action:none;
`;

const stick = document.createElement("div");
stick.style.cssText = `
  position:absolute;left:35px;top:35px;
  width:50px;height:50px;border-radius:50%;
  background:#ffffffaa;
`;

joystick.appendChild(stick);
document.body.appendChild(joystick);

let touchX = 0;
let touchY = 0;
let touchId = null;

joystick.addEventListener("pointerdown", (event) => {
  touchId = event.pointerId;
  joystick.setPointerCapture(touchId);
});

joystick.addEventListener("pointermove", (event) => {
  if (event.pointerId !== touchId) return;

  const rect = joystick.getBoundingClientRect();
  const dx = event.clientX - (rect.left + 60);
  const dy = event.clientY - (rect.top + 60);

  const distance = Math.min(35, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);

  touchX = Math.cos(angle) * distance / 35;
  touchY = Math.sin(angle) * distance / 35;

  stick.style.left = `${35 + touchX * 35}px`;
  stick.style.top = `${35 + touchY * 35}px`;
});

function resetJoystick(event) {
  if (event.pointerId !== touchId) return;
  touchId = null;
  touchX = 0;
  touchY = 0;
  stick.style.left = "35px";
  stick.style.top = "35px";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// MOVEMENT
const clock = new THREE.Clock();
const direction = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  let forward = 0;
  let sideways = 0;

  if (keys["w"] || keys["arrowup"]) forward += 1;
  if (keys["s"] || keys["arrowdown"]) forward -= 1;
  if (keys["a"] || keys["arrowleft"]) sideways -= 1;
  if (keys["d"] || keys["arrowright"]) sideways += 1;

  forward += -touchY;
  sideways += touchX;

  direction.set(sideways, 0, forward);

  if (direction.length() > 1) direction.normalize();

  if (direction.lengthSq() > 0) {
    const speed = 7;
    player.position.addScaledVector(direction, speed * delta);

    player.rotation.y = Math.atan2(direction.x, direction.z);
  }

  // Smooth third-person camera
  cameraTarget.set(
    player.position.x,
    player.position.y + 2.3,
    player.position.z
  );

  const desiredCamera = new THREE.Vector3(
    player.position.x + cameraOffset.x,
    player.position.y + cameraOffset.y,
    player.position.z + cameraOffset.z
  );

  camera.position.lerp(desiredCamera, 1 - Math.exp(-5 * delta));
  camera.lookAt(cameraTarget);

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

console.log("MILESTONE: THE LAST ROAD - Player connected!");
