
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { createWorld } from "./world/world.js";
import { createPlayer } from "./player/player.js";
import { createPickup } from "./vehicles/car.js";

// MILESTONE: THE LAST ROAD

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
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.style.touchAction = "none";
document.body.appendChild(renderer.domElement);

renderer.domElement.style.touchAction = "none";

// LIGHTING
const sunlight = new THREE.DirectionalLight(0xffe0ad, 3);
sunlight.position.set(-100, 200, 100);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(
  new THREE.HemisphereLight(0xffe6c2, 0x75543a, 2)
);

// WORLD, PLAYER AND PICKUP
createWorld(scene);

const player = createPlayer(scene);

const pickup = createPickup(scene);
const car = pickup.group;

// CAMERA SETTINGS
let cameraYaw = 0;
let cameraPitch = 0.12;

let targetYaw = 0;
let targetPitch = 0.12;

const cameraTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();

const clock = new THREE.Clock();

// KEYBOARD
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (const key in keys) keys[key] = false;
});

// LEFT JOYSTICK
const joystick = document.createElement("div");

joystick.style.cssText = `
  position:fixed;
  left:25px;
  bottom:30px;
  width:130px;
  height:130px;
  border-radius:50%;
  background:rgba(255,255,255,0.16);
  border:2px solid rgba(255,255,255,0.55);
  z-index:1000;
  touch-action:none;
  box-sizing:border-box;
`;

const stick = document.createElement("div");

stick.style.cssText = `
  position:absolute;
  left:38px;
  top:38px;
  width:50px;
  height:50px;
  border-radius:50%;
  background:rgba(255,255,255,0.9);
  box-shadow:0 3px 12px #0006;
  pointer-events:none;
`;

joystick.appendChild(stick);
document.body.appendChild(joystick);

let moveX = 0;
let moveY = 0;
let joystickPointer = null;

function updateJoystick(e) {
  const rect = joystick.getBoundingClientRect();

  let dx = e.clientX - (rect.left + rect.width / 2);
  let dy = e.clientY - (rect.top + rect.height / 2);

  const max = 37;
  const distance = Math.hypot(dx, dy);

  if (distance > max) {
    dx = dx / distance * max;
    dy = dy / distance * max;
  }

  moveX = dx / max;
  moveY = dy / max;

  stick.style.left = `${38 + dx}px`;
  stick.style.top = `${38 + dy}px`;
}

function stopJoystick(e) {
  if (e.pointerId !== joystickPointer) return;

  joystickPointer = null;
  moveX = 0;
  moveY = 0;

  stick.style.left = "38px";
  stick.style.top = "38px";
}

joystick.addEventListener("pointerdown", (e) => {
  if (joystickPointer !== null) return;

  e.preventDefault();
  joystickPointer = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  updateJoystick(e);
});

joystick.addEventListener("pointermove", (e) => {
  if (e.pointerId === joystickPointer) {
    updateJoystick(e);
  }
});

joystick.addEventListener("pointerup", stopJoystick);
joystick.addEventListener("pointercancel", stopJoystick);

// RIGHT SIDE CAMERA LOOK
const lookArea = document.createElement("div");

lookArea.style.cssText = `
  position:fixed;
  right:0;
  top:0;
  width:60%;
  height:100%;
  z-index:900;
  background:transparent;
  touch-action:none;
  pointer-events:auto;
`;

document.body.appendChild(lookArea);

// FULLSCREEN BUTTON
const fullscreenButton = document.createElement("button");

fullscreenButton.textContent = "⛶ FULLSCREEN";

fullscreenButton.style.cssText = `
  position: fixed;
  top: 15px;
  right: 15px;
  z-index: 2000;
  padding: 12px 16px;
  color: white;
  background: rgba(20,25,20,0.75);
  border: 1px solid rgba(255,255,255,0.6);
  border-radius: 10px;
  font-size: 14px;
  font-weight: bold;
  touch-action: manipulation;
`;

document.body.appendChild(fullscreenButton);

fullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();

      if (screen.orientation?.lock) {
        await screen.orientation.lock("landscape");
      }

      fullscreenButton.textContent = "⛶ EXIT FULLSCREEN";
    } else {
      await document.exitFullscreen();
      fullscreenButton.textContent = "⛶ FULLSCREEN";
    }
  } catch (error) {
    console.log("Fullscreen/orientation unavailable:", error);
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenButton.textContent = document.fullscreenElement
    ? "⛶ EXIT FULLSCREEN"
    : "⛶ FULLSCREEN";
});

let lookPointer = null;
let lastLookX = 0;
let lastLookY = 0;

const lookSensitivity = 0.004;

lookArea.addEventListener("pointerdown", (e) => {
  if (lookPointer !== null) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;

  e.preventDefault();

  lookPointer = e.pointerId;
  lastLookX = e.clientX;
  lastLookY = e.clientY;

  lookArea.setPointerCapture(e.pointerId);
});

lookArea.addEventListener("pointermove", (e) => {
  if (e.pointerId !== lookPointer) return;

  const dx = e.clientX - lastLookX;
  const dy = e.clientY - lastLookY;

  lastLookX = e.clientX;
  lastLookY = e.clientY;

  targetYaw -= dx * lookSensitivity;
  targetPitch += dy * lookSensitivity;

  targetPitch = THREE.MathUtils.clamp(
    targetPitch, -0.15, 0.85
  );
});

function stopLook(e) {
  if (e.pointerId !== lookPointer) return;
  lookPointer = null;
}

lookArea.addEventListener("pointerup", stopLook);
lookArea.addEventListener("pointercancel", stopLook);

// MOVEMENT AND CAMERA
const direction = new THREE.Vector3();
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const smoothVelocity = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // Smooth camera rotation
  const rotationSmooth = 1 - Math.exp(-12 * delta);

  cameraYaw += (targetYaw - cameraYaw) * rotationSmooth;
  cameraPitch += (targetPitch - cameraPitch) * rotationSmooth;

  // Keyboard input
  let forward = 0;
  let sideways = 0;

  if (keys["w"] || keys["arrowup"]) forward += 1;
  if (keys["s"] || keys["arrowdown"]) forward -= 1;
  if (keys["a"] || keys["arrowleft"]) sideways -= 1;
  if (keys["d"] || keys["arrowright"]) sideways += 1;

  // Touch joystick input
  forward += moveY;
  sideways += moveX;

  const inputLength = Math.hypot(forward, sideways);

  if (inputLength > 1) {
    forward /= inputLength;
    sideways /= inputLength;
  }

  // Movement relative to camera direction
  forwardVector.set(
    -Math.sin(cameraYaw),
    0,
    -Math.cos(cameraYaw)
  );

  rightVector.set(
    Math.cos(cameraYaw),
    0,
    -Math.sin(cameraYaw)
  );

  direction.set(0, 0, 0);
  direction.addScaledVector(forwardVector, forward);
  direction.addScaledVector(rightVector, sideways);

  const moving = direction.lengthSq() > 0.001;

  if (moving) {
    direction.normalize();

    const speed = 7;

    const desiredVelocity = direction.clone().multiplyScalar(speed);

    smoothVelocity.lerp(
      desiredVelocity,
      1 - Math.exp(-10 * delta)
    );

    player.position.addScaledVector(smoothVelocity, delta);

    const targetRotation = Math.atan2(
      direction.x,
      direction.z
    );

    player.rotation.y = THREE.MathUtils.lerp(
      player.rotation.y,
      targetRotation,
      1 - Math.exp(-12 * delta)
    );
  } else {
    smoothVelocity.lerp(
      new THREE.Vector3(0, 0, 0),
      1 - Math.exp(-12 * delta)
    );

    player.position.addScaledVector(smoothVelocity, delta);
  }

  // Third-person camera position
  cameraTarget.set(
    player.position.x,
    player.position.y + 2.3,
    player.position.z
  );

  const cameraDistance = 8;
  const horizontalDistance =
    cameraDistance * Math.cos(cameraPitch);

  desiredCamera.set(
    player.position.x +
      Math.sin(cameraYaw) * horizontalDistance,
    player.position.y +
      2.3 + Math.sin(cameraPitch) * cameraDistance,
    player.position.z +
      Math.cos(cameraYaw) * horizontalDistance
  );

  camera.position.lerp(
    desiredCamera,
    1 - Math.exp(-7 * delta)
  );

  camera.lookAt(cameraTarget);

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

console.log("MILESTONE: THE LAST ROAD - Smooth controls loaded!");
