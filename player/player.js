
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// MILESTONE: THE LAST ROAD
// Survivor character

export function createPlayer(scene) {
  const player = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({ color: 0xb87952, roughness: 1 });
  const shirt = new THREE.MeshStandardMaterial({ color: 0x465b42, roughness: 1 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 1 });
  const boots = new THREE.MeshStandardMaterial({ color: 0x29221c, roughness: 1 });

  function part(width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    player.add(mesh);
    return mesh;
  }

  // Body
  part(0.8, 1.1, 0.42, shirt, 0, 1.55, 0);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 10),
    skin
  );
  head.position.set(0, 2.35, 0);
  head.castShadow = true;
  player.add(head);

  // Arms
  part(0.23, 0.95, 0.25, shirt, -0.55, 1.55, 0);
  part(0.23, 0.95, 0.25, shirt, 0.55, 1.55, 0);

  // Legs
  part(0.32, 0.8, 0.35, pants, -0.22, 0.55, 0);
  part(0.32, 0.8, 0.35, pants, 0.22, 0.55, 0);

  // Boots
  part(0.35, 0.2, 0.55, boots, -0.22, 0.1, 0.05);
  part(0.35, 0.2, 0.55, boots, 0.22, 0.1, 0.05);

  player.position.set(0, 0.22, 5);
  scene.add(player);

  return player;
}
