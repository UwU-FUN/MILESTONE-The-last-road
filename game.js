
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

scene.add(new THREE.HemisphereLight(0xffe6c2, 0x75543a, 2));

// WORLD, PLAYER AND PICKUP
createWorld(scene);

const player = createPlayer(scene);

const pickup = createPickup(scene);
const car = pickup.group;

// Park the pickup close to the player.
car.position.set(3, 0, 1);

// VEHICLE STATE
let inVehicle = false;
let carSpeed = 0;
let fuel = 100;
let vehicleHealth = 100;

const maxSpeed = 22;
const acceleration = 12;
const braking = 20;
const steeringSpeed = 1.35;

const driveInput = {
  left: false,
  right: false,
  accelerate: false,
  brake: false
};

// CAMERA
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
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (key === "e" && !e.repeat) {
    toggleVehicle();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (const key in keys) keys[key] = false;

  for (const key in driveInput) {
    driveInput[key] = false;
  }

  moveX = 0;
  moveY = 0;
});

// WALKING JOYSTICK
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
  if (inVehicle || joystickPointer !== null) return;

  e.preventDefault();
  joystickPointer = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  updateJoystick(e);
});

joystick.addEventListener("pointermove", (e) => {
  if (e.pointerId === joystickPointer) updateJoystick(e);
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
  position:fixed;
  top:15px;
  right:15px;
  z-index:2000;
  padding:12px 16px;
  color:white;
  background:rgba(20,25,20,0.75);
  border:1px solid rgba(255,255,255,0.6);
  border-radius:10px;
  font-size:14px;
  font-weight:bold;
  touch-action:manipulation;
`;

document.body.appendChild(fullscreenButton);

fullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();

      if (screen.orientation?.lock) {
        await screen.orientation.lock("landscape");
      }
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.log("Fullscreen unavailable:", error);
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenButton.textContent = document.fullscreenElement
    ? "⛶ EXIT FULLSCREEN"
    : "⛶ FULLSCREEN";
});

// CAMERA TOUCH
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

// ENTER / EXIT VEHICLE BUTTON
const vehicleButton = document.createElement("button");

vehicleButton.style.cssText = `
  position:fixed;
  left:50%;
  bottom:28px;
  transform:translateX(-50%);
  z-index:1600;
  padding:14px 22px;
  border:2px solid rgba(255,255,255,0.8);
  border-radius:12px;
  color:white;
  background:rgba(25,35,25,0.9);
  font-size:15px;
  font-weight:bold;
  touch-action:manipulation;
`;

document.body.appendChild(vehicleButton);
vehicleButton.addEventListener("click", toggleVehicle);

// VEHICLE STATUS
const status = document.createElement("div");

status.style.cssText = `
  position:fixed;
  top:15px;
  left:15px;
  z-index:1500;
  padding:10px 13px;
  border-radius:10px;
  background:rgba(15,20,15,0.78);
  color:white;
  font-family:Arial,sans-serif;
  font-size:14px;
  line-height:1.7;
  pointer-events:none;
`;

document.body.appendChild(status);

// DRIVING BUTTONS
const drivingPanel = document.createElement("div");

drivingPanel.style.cssText = `
  position:fixed;
  right:18px;
  bottom:20px;
  z-index:1700;
  display:none;
  grid-template-columns:repeat(2,72px);
  gap:9px;
  touch-action:none;
`;

document.body.appendChild(drivingPanel);

function makeDriveButton(label, action) {
  const button = document.createElement("button");

  button.textContent = label;

  button.style.cssText = `
    width:72px;
    height:65px;
    border-radius:13px;
    border:2px solid rgba(255,255,255,0.65);
    color:white;
    background:rgba(25,30,25,0.85);
    font-size:13px;
    font-weight:bold;
    touch-action:none;
    user-select:none;
  `;

  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    driveInput[action] = true;
    button.setPointerCapture(e.pointerId);
  });

  function release() {
    driveInput[action] = false;
  }

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);

  drivingPanel.appendChild(button);
}

makeDriveButton("◀ LEFT", "left");
makeDriveButton("RIGHT ▶", "right");
makeDriveButton("▲ GAS", "accelerate");
makeDriveButton("▼ BRAKE", "brake");

// VEHICLE ENTRY AND EXIT
function toggleVehicle() {
  if (inVehicle) {
    exitVehicle();
    return;
  }

  const distance = player.position.distanceTo(car.position);

  if (distance > 5) return;

  enterVehicle();
}

function enterVehicle() {
  inVehicle = true;

  player.visible = false;
  joystick.style.display = "none";
  drivingPanel.style.display = "grid";

  carSpeed = 0;

  cameraYaw = car.rotation.y;
  targetYaw = cameraYaw;
  cameraPitch = 0.12;
  targetPitch = 0.12;

  moveX = 0;
  moveY = 0;
}

function exitVehicle() {
  inVehicle = false;

  // Place the player beside the pickup.
  const side = new THREE.Vector3(-2.2, 0, 0);
  side.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    car.rotation.y
  );

  player.position.set(
    car.position.x + side.x,
    0.22,
    car.position.z + side.z
  );

  player.rotation.y = car.rotation.y;
  player.visible = true;

  joystick.style.display = "block";
  drivingPanel.style.display = "none";

  carSpeed = 0;

  for (const key in driveInput) {
    driveInput[key] = false;
  }
}

// MOVEMENT HELPERS
const direction = new THREE.Vector3();
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const smoothVelocity = new THREE.Vector3();

const zeroVelocity = new THREE.Vector3();

// MAIN GAME LOOP
function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  const rotationSmooth = 1 - Math.exp(-12 * delta);

  cameraYaw += (targetYaw - cameraYaw) * rotationSmooth;
  cameraPitch += (targetPitch - cameraPitch) * rotationSmooth;

  if (inVehicle) {
    updateDriving(delta);
  } else {
    updateWalking(delta);
  }

  updateCamera(delta);
  updateInterface();

  renderer.render(scene, camera);
}

// WALKING
function updateWalking(delta) {
  let forward = 0;
  let sideways = 0;

  if (keys["w"] || keys["arrowup"]) forward += 1;
  if (keys["s"] || keys["arrowdown"]) forward -= 1;
  if (keys["a"] || keys["arrowleft"]) sideways -= 1;
  if (keys["d"] || keys["arrowright"]) sideways += 1;

  // Upward joystick movement means forward.
  forward += -moveY;
  sideways += moveX;

  const inputLength = Math.hypot(forward, sideways);

  if (inputLength > 1) {
    forward /= inputLength;
    sideways /= inputLength;
  }

  forwardVector.set(
    -Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)
  );

  rightVector.set(
    Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)
  );

  direction.set(0, 0, 0);
  direction.addScaledVector(forwardVector, forward);
  direction.addScaledVector(rightVector, sideways);

  if (direction.lengthSq() > 0.001) {
    direction.normalize();

    const desiredVelocity = direction.clone().multiplyScalar(7);

    smoothVelocity.lerp(
      desiredVelocity,
      1 - Math.exp(-10 * delta)
    );

    player.position.addScaledVector(smoothVelocity, delta);

    const targetRotation = Math.atan2(
      direction.x, direction.z
    );

    player.rotation.y = THREE.MathUtils.lerp(
      player.rotation.y,
      targetRotation,
      1 - Math.exp(-12 * delta)
    );
  } else {
    smoothVelocity.lerp(
      zeroVelocity,
      1 - Math.exp(-12 * delta)
    );

    player.position.addScaledVector(smoothVelocity, delta);
  }
}

// DRIVING
function updateDriving(delta) {
  const accelerate =
    driveInput.accelerate || keys["w"] || keys["arrowup"];

  const brake =
    driveInput.brake || keys["s"] || keys["arrowdown"] ||
    keys[" "];

  const left =
    driveInput.left || keys["a"] || keys["arrowleft"];

  const right =
    driveInput.right || keys["d"] || keys["arrowright"];

  if (accelerate && fuel > 0) {
    carSpeed = Math.min(
      maxSpeed,
      carSpeed + acceleration * delta
    );

    fuel = Math.max(0, fuel - 0.12 * delta);
  } else if (brake) {
    carSpeed = Math.max(
      -7,
      carSpeed - braking * delta
    );

    if (carSpeed < 0) {
      fuel = Math.max(0, fuel - 0.04 * delta);
    }
  } else {
    carSpeed *= Math.exp(-1.8 * delta);
  }

  if (left && Math.abs(carSpeed) > 0.1) {
    car.rotation.y += steeringSpeed * delta *
      Math.sign(carSpeed);
  }

  if (right && Math.abs(carSpeed) > 0.1) {
    car.rotation.y -= steeringSpeed * delta *
      Math.sign(carSpeed);
  }

  // Pickup faces local negative Z.
  const carForward = new THREE.Vector3(
    -Math.sin(car.rotation.y),
    0,
    -Math.cos(car.rotation.y)
  );

  car.position.addScaledVector(
    carForward,
    carSpeed * delta
  );

  // Rotate the wheels while moving.
  if (pickup.wheels) {
    for (const wheel of pickup.wheels) {
      wheel.rotation.x += carSpeed * delta / 0.48;
    }
  }
}

// CAMERA
function updateCamera(delta) {
  const followPosition = inVehicle
    ? car.position
    : player.position;

  const targetHeight = inVehicle ? 2.1 : 2.3;
  const cameraDistance = inVehicle ? 10 : 8;

  cameraTarget.set(
    followPosition.x,
    followPosition.y + targetHeight,
    followPosition.z
  );

  const horizontalDistance =
    cameraDistance * Math.cos(cameraPitch);

  desiredCamera.set(
    followPosition.x +
      Math.sin(cameraYaw) * horizontalDistance,

    followPosition.y +
      targetHeight +
      Math.sin(cameraPitch) * cameraDistance,

    followPosition.z +
      Math.cos(cameraYaw) * horizontalDistance
  );

  camera.position.lerp(
    desiredCamera,
    1 - Math.exp(-7 * delta)
  );

  camera.lookAt(cameraTarget);
}

// INTERFACE
function updateInterface() {
  const distance = player.position.distanceTo(car.position);

  if (inVehicle) {
    vehicleButton.textContent = "EXIT VEHICLE";
    vehicleButton.style.display = "block";

    status.innerHTML =
      `PICKUP<br>` +
      `FUEL: ${fuel.toFixed(0)}%<br>` +
      `VEHICLE HEALTH: ${vehicleHealth}%<br>` +
      `SPEED: ${Math.abs(carSpeed * 3.6).toFixed(0)} km/h`;
  } else {
    vehicleButton.style.display = "block";
    vehicleButton.textContent =
      distance <= 5 ? "ENTER VEHICLE  [E]" : "GET CLOSER TO PICKUP";

    status.innerHTML = "SURVIVOR<br>ON FOOT";
  }
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

console.log("MILESTONE: THE LAST ROAD - Vehicle system loaded!");
