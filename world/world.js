
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// MILESTONE: THE LAST ROAD
// Huge 8km x 8km desert world

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  const materials = {
    sand: new THREE.MeshStandardMaterial({ color: 0xc99b62, roughness: 1, flatShading: true }),
    lightSand: new THREE.MeshStandardMaterial({ color: 0xd9ad75, roughness: 1, flatShading: true }),
    rock: new THREE.MeshStandardMaterial({ color: 0x80664d, roughness: 1, flatShading: true }),
    darkRock: new THREE.MeshStandardMaterial({ color: 0x65503d, roughness: 1, flatShading: true }),
    road: new THREE.MeshStandardMaterial({ color: 0x343332, roughness: 1 }),
    roadLine: new THREE.MeshStandardMaterial({ color: 0xd8c9a7 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x77736a, roughness: 1 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xbba17a, roughness: 1, flatShading: true }),
    roof: new THREE.MeshStandardMaterial({ color: 0x655648, roughness: 1, flatShading: true }),
    rust: new THREE.MeshStandardMaterial({ color: 0x9a6040, roughness: 1, flatShading: true })
  };

  function box(w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    return mesh;
  }

  // DESERT GROUND
  const groundGeometry = new THREE.PlaneGeometry(8000, 8000, 180, 180);
  groundGeometry.rotateX(-Math.PI / 2);

  const positions = groundGeometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);

    let height =
  Math.sin(x * 0.0018 + Math.cos(z * 0.0011) * 1.8) * 8 +
  Math.sin(z * 0.0027 + x * 0.0007) * 4;

// Keep the highway flat
if (Math.abs(x) < 15) {
  height = 0;
}

positions.setY(i, height);
}
    
  groundGeometry.computeVertexNormals();

  const ground = new THREE.Mesh(groundGeometry, materials.sand);
  ground.receiveShadow = true;
  world.add(ground);

  // MAIN HIGHWAY
  box(26, 0.22, 7800, materials.road, 0, 0.1, 0);

  box(1, 0.23, 7800, materials.concrete, -12, 0.11, 0);
  box(1, 0.23, 7800, materials.concrete, 12, 0.11, 0);

  for (let z = -3880; z < 3900; z += 24) {
    box(0.28, 0.25, 11, materials.roadLine, 0, 0.13, z);
  }

  // DESERT ROCKS
  function createRock(x, z, size) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(size, 0),
      Math.random() > 0.5 ? materials.rock : materials.darkRock
    );

    rock.position.set(x, size * 0.4, z);
    rock.scale.set(1.3, 0.8, 1);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    rock.receiveShadow = true;
    world.add(rock);
  }

  for (let i = 0; i < 350; i++) {
    const x = (Math.random() - 0.5) * 7600;
    const z = (Math.random() - 0.5) * 7600;

    // Keep the highway clear.
    if (Math.abs(x) < 35) continue;

    createRock(x, z, 2 + Math.random() * 9);
  }

  // ABANDONED DESERT BUILDINGS
  function createBuilding(x, z, width, depth, height) {
    box(width, height, depth, materials.wall,
      x, height / 2, z);

    box(width + 1, 0.4, depth + 1, materials.roof,
      x, height + 0.2, z);

    // Door
    box(width * 0.2, height * 0.65, 0.15,
      materials.road, x - width * 0.2,
      height * 0.32, z + depth / 2);

    // Window
    box(width * 0.2, 1.2, 0.16,
      materials.road, x + width * 0.2,
      height * 0.6, z + depth / 2);
  }

  createBuilding(-150, -2100, 32, 24, 8);
  createBuilding(-240, -2180, 25, 30, 6);
  createBuilding(120, -2100, 34, 25, 8);
  createBuilding(245, -2200, 28, 26, 7);
  createBuilding(-190, 1900, 30, 25, 7);
  createBuilding(100, 1900, 28, 24, 6);

  // ABANDONED GAS STATION
  box(42, 7, 24, materials.wall, 150, 3.5, -1520);
  box(45, 1, 27, materials.roof, 150, 7.5, -1520);

  // Fuel station canopy
  box(40, 0.6, 20, materials.rust, 150, 5, -1489);

  for (const x of [133, 167]) {
    for (const z of [-1496, -1482]) {
      box(0.6, 5, 0.6, materials.concrete, x, 2.5, z);
    }
  }

  // Fuel pumps
  for (const x of [140, 150, 160]) {
    box(2, 3, 1.8, materials.rust, x, 1.5, -1489);
  }

  // BROKEN BRIDGE — CHAPTER DESTINATION
  box(44, 1.2, 85, materials.concrete, 0, 7, 3345);
  box(44, 1.2, 70, materials.concrete, 0, 7, 3565);

  for (const x of [-21, 21]) {
    box(1.5, 2, 300, materials.concrete, x, 8, 3450);
  }

  // Distant desert mountains
  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 2800 + Math.random() * 1000;
    const height = 60 + Math.random() * 120;
    const radius = 100 + Math.random() * 180;

    const mountain = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.7, radius, height, 7),
      materials.darkRock
    );

    mountain.position.set(
      Math.cos(angle) * distance,
      height / 2,
      Math.sin(angle) * distance
    );

    mountain.castShadow = true;
    world.add(mountain);
  }

  return world;
}
