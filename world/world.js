
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// MILESTONE: THE LAST ROAD
// Cinematic desert world - winding highway

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  const materials = {
    sand: new THREE.MeshStandardMaterial({
      color: 0xc99b62, roughness: 1, flatShading: true
    }),
    rock: new THREE.MeshStandardMaterial({
      color: 0x80664d, roughness: 1, flatShading: true
    }),
    darkRock: new THREE.MeshStandardMaterial({
      color: 0x65503d, roughness: 1, flatShading: true
    }),
    road: new THREE.MeshStandardMaterial({
      color: 0x343332, roughness: 1
    }),
    roadLine: new THREE.MeshStandardMaterial({
      color: 0xe2d5b8, roughness: 1
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0x77736a, roughness: 1
    }),
    wall: new THREE.MeshStandardMaterial({
      color: 0xbba17a, roughness: 1, flatShading: true
    }),
    roof: new THREE.MeshStandardMaterial({
      color: 0x655648, roughness: 1, flatShading: true
    }),
    rust: new THREE.MeshStandardMaterial({
      color: 0x9a6040, roughness: 1, flatShading: true
    })
  };

  function box(w, h, d, material, x, y, z, rotation = 0) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );

    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);

    return mesh;
  }

  // ROAD CURVE
  // Starts straight near the player, then winds through the desert.

  function roadX(z) {
    return (
      150 * Math.sin(z * 0.00075) +
      85 * Math.sin(z * 0.0018)
    );
  }

  function roadAngle(z) {
    const difference = 2;
    const dx = roadX(z + difference) - roadX(z - difference);
    return Math.atan2(dx, difference * 2);
  }

  function roadDistance(x, z) {
    return Math.abs(x - roadX(z));
  }

  // DESERT TERRAIN
  function terrainHeight(x, z) {
    if (roadDistance(x, z) < 65) return 0;

    return (
      Math.sin(x * 0.0018 + Math.cos(z * 0.0011) * 1.8) * 8 +
      Math.sin(z * 0.0027 + x * 0.0007) * 4
    );
  }

  const groundGeometry = new THREE.PlaneGeometry(
    8000, 8000, 240, 240
  );

  groundGeometry.rotateX(-Math.PI / 2);

  const positions = groundGeometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);

    positions.setY(i, terrainHeight(x, z));
  }

  groundGeometry.computeVertexNormals();

  const ground = new THREE.Mesh(
    groundGeometry,
    materials.sand
  );

  ground.receiveShadow = true;
  world.add(ground);

  // WINDING HIGHWAY
  // Individual road sections follow the curved route.

  for (let z = -3900; z < 3900; z += 10) {
    const x = roadX(z);
    const angle = roadAngle(z);

    const center = new THREE.Vector3(x, 0.15, z);
    const sideX = Math.cos(angle);
    const sideZ = -Math.sin(angle);

    box(
      26, 0.3, 10.5,
      materials.road,
      center.x, center.y, center.z,
      angle
    );

    // Roadside concrete edges
    for (const side of [-1, 1]) {
      box(
        0.7, 0.32, 10.5,
        materials.concrete,
        x + sideX * 13 * side,
        0.16,
        z + sideZ * 13 * side,
        angle
      );
    }

    // Dashed center markings
    if (Math.round((z + 3900) / 10) % 3 === 0) {
      box(
        0.3, 0.32, 4,
        materials.roadLine,
        x, 0.32, z,
        angle
      );
    }
  }

  // DESERT ROCKS
  function createRock(x, z, size) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(size, 0),
      Math.random() > 0.5
        ? materials.rock
        : materials.darkRock
    );

    rock.position.set(
      x,
      terrainHeight(x, z) + size * 0.75,
      z
    );

    rock.scale.set(1.3, 0.8, 1);
    rock.rotation.set(
      Math.random(),
      Math.random(),
      Math.random()
    );

    rock.castShadow = true;
    rock.receiveShadow = true;
    world.add(rock);
  }

  for (let i = 0; i < 500; i++) {
    const x = (Math.random() - 0.5) * 7600;
    const z = (Math.random() - 0.5) * 7600;

    // Keep rocks away from the winding highway.
    if (roadDistance(x, z) < 45) continue;

    createRock(x, z, 2 + Math.random() * 9);
  }

  // ABANDONED BUILDINGS
  function createBuilding(x, z, width, depth, height) {
    const groundY = terrainHeight(x, z);

    box(
      width, height, depth,
      materials.wall,
      x, groundY + height / 2, z
    );

    box(
      width + 1, 0.4, depth + 1,
      materials.roof,
      x, groundY + height + 0.2, z
    );

    box(
      width * 0.2, height * 0.65, 0.15,
      materials.road,
      x - width * 0.2,
      groundY + height * 0.32,
      z + depth / 2
    );

    box(
      width * 0.2, 1.2, 0.16,
      materials.road,
      x + width * 0.2,
      groundY + height * 0.6,
      z + depth / 2
    );
  }

  createBuilding(-250, -2100, 32, 24, 8);
  createBuilding(-330, -2180, 25, 30, 6);
  createBuilding(300, -2100, 34, 25, 8);
  createBuilding(380, -2200, 28, 26, 7);
  createBuilding(-280, 1900, 30, 25, 7);
  createBuilding(300, 1900, 28, 24, 6);

  // ABANDONED GAS STATION
  const gasX = roadX(-1520) + 95;
  const gasZ = -1520;
  const gasY = terrainHeight(gasX, gasZ);

  box(42, 7, 24, materials.wall,
    gasX, gasY + 3.5, gasZ);

  box(45, 1, 27, materials.roof,
    gasX, gasY + 7.5, gasZ);

  box(40, 0.6, 20, materials.rust,
    gasX, gasY + 5, gasZ + 31);

  for (const x of [gasX - 17, gasX + 17]) {
    for (const z of [gasZ + 24, gasZ + 38]) {
      box(
        0.6, 5, 0.6,
        materials.concrete,
        x, gasY + 2.5, z
      );
    }
  }

  for (const x of [gasX - 10, gasX, gasX + 10]) {
    box(
      2, 3, 1.8,
      materials.rust,
      x, gasY + 1.5, gasZ + 31
    );
  }

  // BROKEN BRIDGE - CHAPTER DESTINATION
  const bridgeX = roadX(3450);

  box(44, 1.2, 85, materials.concrete,
    bridgeX, 7, 3345);

  box(44, 1.2, 70, materials.concrete,
    bridgeX, 7, 3565);

  for (const side of [-21, 21]) {
    box(
      1.5, 2, 300,
      materials.concrete,
      bridgeX + side, 8, 3450
    );
  }

  // DISTANT DESERT MOUNTAINS
  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 2800 + Math.random() * 1000;
    const height = 60 + Math.random() * 120;
    const radius = 100 + Math.random() * 180;

    const mountain = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius * 0.7,
        radius,
        height,
        7
      ),
      materials.darkRock
    );

    mountain.position.set(
      Math.cos(angle) * distance,
      height / 2 - 5,
      Math.sin(angle) * distance
    );

    mountain.castShadow = true;
    mountain.receiveShadow = true;
    world.add(mountain);
  }

  return world;
}
