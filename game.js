
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { createWorld } from "./world/world.js";

// MILESTONE: THE LAST ROAD
// Main game engine

const scene = new THREE.Scene();

scene.background = new THREE.Color(0xc99b62);
scene.fog = new THREE.FogExp2(0xc99b62, 0.00019);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  12000
);

camera.position.set(0, 8, 15);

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

// Desert daylight
const sunlight = new THREE.DirectionalLight(0xffe0ad, 3);
sunlight.position.set(-100, 200, 100);
sunlight.castShadow = true;
scene.add(sunlight);

const ambient = new THREE.HemisphereLight(
  0xffe6c2,
  0x75543a,
  2
);

scene.add(ambient);

// CREATE THE DESERT WORLD
const world = createWorld(scene);

// Camera looks towards the starting area
const cameraTarget = new THREE.Vector3(0, 0, 0);
camera.lookAt(cameraTarget);

// Main animation
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

animate();

// Responsive screen
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );
});

console.log("MILESTONE: THE LAST ROAD - World loaded!");
