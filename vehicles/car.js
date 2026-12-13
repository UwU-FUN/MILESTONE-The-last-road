
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// MILESTONE: THE LAST ROAD
// Drivable pickup truck model

export function createPickup(scene) {
  const car = new THREE.Group();

  const paint = new THREE.MeshStandardMaterial({
    color: 0x68734b,
    roughness: 0.75,
    metalness: 0.15
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x202326,
    roughness: 0.9
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x263d49,
    roughness: 0.25,
    metalness: 0.25
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0x777777,
    metalness: 0.7,
    roughness: 0.4
  });

  const light = new THREE.MeshStandardMaterial({
    color: 0xffe6a3,
    emissive: 0xffcc66,
    emissiveIntensity: 0.5
  });

  function part(w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    car.add(mesh);

    return mesh;
  }

  // Main chassis
  part(2.2, 0.45, 4.5, dark, 0, 0.85, 0);

  // Pickup body
  part(2.2, 0.75, 2.5, paint, 0, 1.35, -0.8);

  // Front hood
  part(2.1, 0.45, 1.2, paint, 0, 1.55, -1.95);

  // Cabin
  part(1.95, 1.05, 1.65, glass, 0, 2.05, 0.35);

  // Roof
  part(2.05, 0.18, 1.8, paint, 0, 2.65, 0.35);

  // Rear pickup bed
  part(2.05, 0.15, 1.5, dark, 0, 1.78, 1.55);
  part(0.12, 0.65, 1.5, paint, -1.05, 2.0, 1.55);
  part(0.12, 0.65, 1.5, paint, 1.05, 2.0, 1.55);
  part(2.1, 0.65, 0.12, paint, 0, 2.0, 2.25);

  // Front bumper
  part(2.3, 0.2, 0.18, metal, 0, 0.9, -2.3);

  // Headlights
  part(0.4, 0.25, 0.12, light, -0.75, 1.55, -2.57);
  part(0.4, 0.25, 0.12, light, 0.75, 1.55, -2.57);

  // Wheels
  const wheels = [];

  function createWheel(x, z) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.32, 16),
      dark
    );

    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.65, z);
    wheel.castShadow = true;
    car.add(wheel);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.34, 12),
      metal
    );

    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    car.add(hub);

    wheels.push(wheel);
  }

  createWheel(-1.12, -1.5);
  createWheel(1.12, -1.5);
  createWheel(-1.12, 1.5);
  createWheel(1.12, 1.5);

  // Start at the survivor base
  car.position.set(5, 0, 0);

  scene.add(car);

  return {
    group: car,
    wheels
  };
}
