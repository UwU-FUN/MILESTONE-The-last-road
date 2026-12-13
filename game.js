
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// MILESTONE: THE LAST ROAD
// Main game engine

const scene = new THREE.Scene();

scene.background = new THREE.Color(0xc99b62);
scene.fog = new THREE.Fog(0xc99b62, 300, 5000);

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

// Temporary ground until world.js is connected
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(8000, 8000),
  new THREE.MeshStandardMaterial({
    color: 0xc99b62,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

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
  renderer.setSize(window.innerWidth, window.innerHeight);
});
