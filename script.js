// ========================================
// THE CITY THAT FORGOT
// Complete browser game prototype
// ========================================

// Load Three.js automatically
function loadThreeJS() {
  return new Promise((resolve, reject) => {
    if (window.THREE) {
      resolve();
      return;
    }

    const script = document.createElement("script");

    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

    script.onload = resolve;

    script.onerror = () => {
      reject(new Error("Could not load Three.js. Check your internet."));
    };

    document.head.appendChild(script);
  });
}

async function startGame() {
  try {
    await loadThreeJS();
    initializeGame();
  } catch (error) {
    document.querySelector("#game").innerHTML =
      '<div style="color:white;padding:40px;font-family:Arial;">' +
      'Three.js could not load. Please check your internet connection and click Run again.' +
      '</div>';

    console.error(error);
  }
}

function initializeGame() {

  // SCENE
  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x080e19);
  scene.fog = new THREE.FogExp2(0x101827, 0.025);

  // CAMERA
  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    150
  );

  camera.position.set(0, 1.7, 10);

  // RENDERER
  const renderer = new THREE.WebGLRenderer({
    antialias: true
  });

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  document.querySelector("#game").appendChild(renderer.domElement);

  // LIGHTING
  scene.add(
    new THREE.HemisphereLight(0x91a7cf, 0x17131c, 1.5)
  );

  const moon = new THREE.DirectionalLight(0x9bbaff, 2);

  moon.position.set(-10, 20, 5);
  moon.castShadow = true;

  scene.add(moon);

  // GROUND
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 150),
    new THREE.MeshStandardMaterial({
      color: 0x252c36,
      roughness: 0.8,
      metalness: 0.15
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;

  scene.add(ground);

  // ROAD
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 150),
    new THREE.MeshStandardMaterial({
      color: 0x10151d,
      roughness: 0.35,
      metalness: 0.25
    })
  );

  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.015;

  scene.add(road);

  // ROAD MARKINGS
  for (let z = -65; z < 70; z += 12) {

    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 5),
      new THREE.MeshBasicMaterial({
        color: 0x68717d
      })
    );

    line.position.set(0, 0.04, z);

    scene.add(line);
  }

  // BUILDINGS
  function createBuilding(x, z, width, height, depth) {

    const building = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({
        color: 0x18212e,
        roughness: 0.85
      })
    );

    building.position.set(
      x,
      height / 2,
      z
    );

    building.castShadow = true;
    building.receiveShadow = true;

    scene.add(building);

    // WINDOWS
    for (let y = 2; y < height - 1; y += 3) {

      for (let wx = -width / 2 + 1.2;
           wx < width / 2 - 0.5;
           wx += 2.3) {

        const lit = Math.random() > 0.72;

        const windowMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.9, 1.25),
          new THREE.MeshBasicMaterial({
            color: lit ? 0xe0a95d : 0x26384d
          })
        );

        windowMesh.position.set(
          x + wx,
          y,
          z - depth / 2 - 0.015
        );

        scene.add(windowMesh);
      }
    }
  }

  for (let z = -55; z < 45; z += 15) {

    createBuilding(
      -10,
      z,
      9,
      12 + Math.random() * 12,
      9
    );

    createBuilding(
      10,
      z - 5,
      9,
      14 + Math.random() * 15,
      9
    );
  }

  // STREET LIGHTS
  function createLamp(x, z) {

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.1, 5, 8),
      new THREE.MeshStandardMaterial({
        color: 0x252a32,
        metalness: 0.7
      })
    );

    pole.position.set(x, 2.5, z);

    scene.add(pole);

    const bulb = new THREE.PointLight(
      0xffbd75,
      2,
      15
    );

    bulb.position.set(x, 5, z);

    scene.add(bulb);

    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffc47d
      })
    );

    lampBulb.position.copy(bulb.position);

    scene.add(lampBulb);
  }

  for (let z = -45; z < 40; z += 18) {
    createLamp(-5.5, z);
    createLamp(5.5, z - 8);
  }

  // MYSTERY CLUE
  const clue = new THREE.Group();

  const clueBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.12, 1.1),
    new THREE.MeshStandardMaterial({
      color: 0x9c242c,
      emissive: 0x601016,
      emissiveIntensity: 1.4,
      metalness: 0.5
    })
  );

  clue.add(clueBody);

  const clueLight = new THREE.PointLight(
    0xff243f,
    3,
    8
  );

  clue.add(clueLight);

  clue.position.set(2, 0.8, -8);

  scene.add(clue);

  // RAIN
  const rainCount = 1800;

  const rainGeometry = new THREE.BufferGeometry();

  const rainPositions = new Float32Array(
    rainCount * 3
  );

  for (let i = 0; i < rainCount; i++) {

    rainPositions[i * 3] =
      (Math.random() - 0.5) * 55;

    rainPositions[i * 3 + 1] =
      Math.random() * 25;

    rainPositions[i * 3 + 2] =
      (Math.random() - 0.5) * 75;
  }

  rainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(rainPositions, 3)
  );

  const rain = new THREE.Points(
    rainGeometry,
    new THREE.PointsMaterial({
      color: 0x9eb8d4,
      size: 0.045,
      transparent: true,
      opacity: 0.65
    })
  );

  scene.add(rain);

  // GAME VARIABLES
  const keys = {};

  let yaw = 0;
  let pitch = 0;
  let started = false;
  let clueFound = false;
  let dragging = false;
  let previousX = 0;
  let previousY = 0;

  const startButton = document.querySelector("#start");
  const hud = document.querySelector("#hud");
  const intro = document.querySelector("#intro");
  const dialogue = document.querySelector("#dialogue");
  const ending = document.querySelector("#ending");
  const interaction = document.querySelector("#interaction");

  // START GAME
  startButton.addEventListener("click", () => {

    started = true;

    intro.classList.add("hidden");
    hud.classList.remove("hidden");

    if (renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
    }
  });

  // MOUSE LOOK
  document.addEventListener("pointerlockchange", () => {
    dragging = false;
  });

  document.addEventListener("mousemove", (event) => {

    if (!started || clueFound) return;

    if (document.pointerLockElement === renderer.domElement) {

      yaw -= event.movementX * 0.002;
      pitch -= event.movementY * 0.002;

    } else if (dragging) {

      yaw -= (event.clientX - previousX) * 0.004;
      pitch -= (event.clientY - previousY) * 0.004;

      previousX = event.clientX;
      previousY = event.clientY;
    }

    pitch = Math.max(
      -1.2,
      Math.min(1.2, pitch)
    );
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {

    if (document.pointerLockElement !== renderer.domElement) {
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
    }
  });

  document.addEventListener("pointerup", () => {
    dragging = false;
  });

  // KEYBOARD
  document.addEventListener("keydown", (event) => {

    keys[event.key.toLowerCase()] = true;

    if (
      event.key.toLowerCase() === "e" &&
      started &&
      !clueFound &&
      camera.position.distanceTo(clue.position) < 3.5
    ) {
      investigate();
    }
  });

  document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
  });

  // INVESTIGATION
  function investigate() {

    clueFound = true;

    interaction.style.display = "none";

    document.exitPointerLock?.();

    dialogue.classList.remove("hidden");

    document.querySelector("#dialogue-text").textContent =
      "You shouldn't be here. I watched you disappear three years ago.";

    document.querySelector("#objective").textContent =
      "OBJECTIVE COMPLETE: THE FIRST MESSAGE";
  }

  // CONTINUE
  document.querySelector("#continue").addEventListener("click", () => {

    dialogue.classList.add("hidden");
    ending.classList.remove("hidden");
  });

  // RESTART
  document.querySelector("#restart").addEventListener("click", () => {
    location.reload();
  });

  // MOVEMENT
  function movePlayer() {

    if (!started || clueFound) return;

    const speed = 0.09;

    const forward = new THREE.Vector3(
      -Math.sin(yaw),
      0,
      -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw),
      0,
      -Math.sin(yaw)
    );

    if (keys["w"]) camera.position.addScaledVector(forward, speed);
    if (keys["s"]) camera.position.addScaledVector(forward, -speed);
    if (keys["a"]) camera.position.addScaledVector(right, -speed);
    if (keys["d"]) camera.position.addScaledVector(right, speed);

    // Keep player within the street area
    camera.position.x = Math.max(
      -4,
      Math.min(4, camera.position.x)
    );

    camera.position.z = Math.max(
      -60,
      Math.min(60, camera.position.z)
    );

    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    // Show investigation prompt
    if (camera.position.distanceTo(clue.position) < 3.5) {
      interaction.style.display = "block";
    } else {
      interaction.style.display = "none";
    }
  }

  // ANIMATION
  const clock = new THREE.Clock();

  function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    movePlayer();

    // Floating clue animation
    clue.position.y = 0.8 + Math.sin(time * 2) * 0.12;
    clue.rotation.y = time * 0.4;

    // Rain movement
    const positions = rain.geometry.attributes.position.array;

    for (let i = 0; i < rainCount; i++) {

      positions[i * 3 + 1] -= 0.15;

      if (positions[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = 25;
      }
    }

    rain.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();

  // RESPONSIVE SCREEN
  window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );
  });
}

// START
startGame();
