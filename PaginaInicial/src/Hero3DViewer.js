import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const CLASS_3D_MODELS = {
  Paladino: "/assets/models/paladin.glb",
};

function normalizeClassKey(cls) {
  const s = String(cls || "").trim();
  if (s === "Barbaro") return "Bárbaro";
  return s;
}

function createEmberTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 245, 200, 1)");
  g.addColorStop(0.32, "rgba(255, 175, 65, 0.85)");
  g.addColorStop(0.68, "rgba(220, 75, 20, 0.25)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createGroundShadowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0, 0, 0, 0.85)");
  g.addColorStop(0.55, "rgba(18, 8, 4, 0.45)");
  g.addColorStop(0.82, "rgba(217, 119, 6, 0.14)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

class SanctuaryHero3DStage {
  constructor() {
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.container = null;
    this.currentClass = null;
    this.heroGroup = null;
    this.modelRoot = null;
    this.modelCache = new Map();
    this.loadingClass = null;

    this.torchLight = null;
    this.sacredLight = null;
    this.embers = null;
    this.emberMeta = [];

    this.targetRotY = 0;
    this.currentRotY = 0;
    this.targetRotX = 0.03;
    this.currentRotX = 0.03;
    this.isDragging = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;
    this.userInteractedAt = 0;

    this.clock = new THREE.Clock();
    this.rafId = null;
    this.resizeObserver = null;
    this.loader = new GLTFLoader();
  }

  hasModelForClass(heroClass) {
    return Boolean(CLASS_3D_MODELS[normalizeClassKey(heroClass)]);
  }

  _ensureRenderer() {
    if (this.renderer) return;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.76;
    this.renderer.domElement.className = "d4-3d-canvas";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.cursor = "grab";

    this.scene = new THREE.Scene();

    // PBR Environment Map escuro para aço, cota de malha e ouro brilharem com realismo
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(31, 0.8, 0.1, 40);
    this.camera.position.set(0, 1.06, 4.45);
    this.camera.lookAt(0, 0.94, 0);

    this._setupLights();
    this._setupStageFloorAndEmbers();
    this._bindInteractions(this.renderer.domElement);
  }

  _setupLights() {
    // 1. Ambiente bem contido para preservar sombras góticas profundas
    const hemi = new THREE.HemisphereLight(0x5c7294, 0x1a0a05, 0.22);
    this.scene.add(hemi);

    // 2. Key Light dramática em 3/4 superior (esculpe rosto sombrio sob o capuz e dobras)
    const key = new THREE.DirectionalLight(0xffd099, 1.15);
    key.position.set(2.4, 3.6, 2.8);
    this.scene.add(key);

    // 3. Luz de tocha/fogueira quente à esquerda (pulsa no aço e na maça sem estourar)
    this.torchLight = new THREE.PointLight(0xff6b1a, 1.65, 7.5, 1.7);
    this.torchLight.position.set(-2.1, 1.25, 1.75);
    this.scene.add(this.torchLight);

    // 4. Realce dourado sutil na cruz do escudo
    this.sacredLight = new THREE.PointLight(0xf5b841, 0.95, 6.0, 1.8);
    this.sacredLight.position.set(1.35, 1.28, 1.75);
    this.scene.add(this.sacredLight);

    // 5. Rim Light fria azulada traseira (só recorta o contorno estilo Diablo IV)
    const rim = new THREE.DirectionalLight(0x528ee0, 1.15);
    rim.position.set(-2.6, 2.8, -3.2);
    this.scene.add(rim);

    // 6. Contraluz carmesim sutil
    const backWarm = new THREE.DirectionalLight(0x9e2a16, 0.48);
    backWarm.position.set(2.4, 0.9, -2.6);
    this.scene.add(backWarm);
  }

  _setupStageFloorAndEmbers() {
    this.heroGroup = new THREE.Group();
    this.scene.add(this.heroGroup);

    // Sombra suave no chão ancorando o Paladino
    const shadowGeo = new THREE.PlaneGeometry(2.2, 2.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createGroundShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    this.scene.add(shadowPlane);

    // Anel rúnico dourado bem sutil no piso
    const ringGeo = new THREE.RingGeometry(0.76, 0.8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd97706,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    this.scene.add(ring);

    // 52 partículas de brasas douradas/fogo flutuando ao redor
    const count = 52;
    const positions = new Float32Array(count * 3);
    this.emberMeta = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.48 + Math.random() * 1.15;
      const y = Math.random() * 2.4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 0.15;
      this.emberMeta.push({
        angle,
        radius,
        speedY: 0.14 + Math.random() * 0.24,
        drift: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      map: createEmberTexture(),
      size: 0.085,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.embers = new THREE.Points(pGeo, pMat);
    this.scene.add(this.embers);
  }

  _bindInteractions(dom) {
    const onDown = (clientX, clientY) => {
      this.isDragging = true;
      this.lastPointerX = clientX;
      this.lastPointerY = clientY;
      this.userInteractedAt = performance.now();
      dom.style.cursor = "grabbing";
    };
    const onMove = (clientX, clientY) => {
      if (!this.isDragging) return;
      const dx = clientX - this.lastPointerX;
      const dy = clientY - this.lastPointerY;
      this.lastPointerX = clientX;
      this.lastPointerY = clientY;
      this.targetRotY += dx * 0.011;
      this.targetRotX = Math.max(-0.22, Math.min(0.28, this.targetRotX + dy * 0.004));
      this.userInteractedAt = performance.now();
    };
    const onUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      dom.style.cursor = "grab";
    };

    dom.addEventListener("pointerdown", (e) => {
      dom.setPointerCapture(e.pointerId);
      onDown(e.clientX, e.clientY);
    });
    dom.addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY));
    dom.addEventListener("pointerup", onUp);
    dom.addEventListener("pointercancel", onUp);
    dom.addEventListener("dblclick", () => {
      this.targetRotY = 0;
      this.targetRotX = 0.03;
      this.userInteractedAt = performance.now();
    });
  }

  _enhancePBRMaterials(root) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      // Tripo3D frequentemente exporta TANGENT como VEC3 zerado/NaN, causando shader preto no Three.js.
      // Removendo o atributo corrompido, o Three.js calcula tangentes perfeitas via derivadas de tela + normalMap!
      if (obj.geometry) {
        if (obj.geometry.attributes && obj.geometry.attributes.tangent) {
          obj.geometry.deleteAttribute("tangent");
        }
        if (!obj.geometry.attributes.normal) {
          obj.geometry.computeVertexNormals();
        }
      }
      if (!obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
          m.envMapIntensity = 0.28;
          if (m.roughnessMap) {
            m.roughness = 0.86;
          } else if (typeof m.roughness === "number") {
            m.roughness = Math.max(0.35, Math.min(0.86, m.roughness));
          }
          if (m.metalnessMap) {
            m.metalness = 0.55;
          } else if (typeof m.metalness === "number") {
            m.metalness = Math.min(0.6, Math.max(0.2, m.metalness));
          }
          if (m.normalMap && m.normalScale) {
            m.normalScale.set(1.2, 1.2);
          }
          m.needsUpdate = true;
        }
      });
    });
  }

  _normalizeAndAttachModel(gltfScene) {
    // Limpa modelo anterior do heroGroup (sem destruir o cache!)
    while (this.heroGroup.children.length > 0) {
      this.heroGroup.remove(this.heroGroup.children[0]);
    }

    const wrapper = new THREE.Group();
    wrapper.add(gltfScene);

    // Centraliza e escala automaticamente para 2.02 unidades de altura com os pés em y=0.02
    const box = new THREE.Box3().setFromObject(gltfScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 1.92;
    const maxDim = Math.max(size.y, 0.001);
    const scale = targetHeight / maxDim;
    gltfScene.scale.setScalar(scale);

    // Recalcula bounding box após escalar
    const scaledBox = new THREE.Box3().setFromObject(gltfScene);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    gltfScene.position.x -= scaledCenter.x;
    gltfScene.position.z -= scaledCenter.z;
    gltfScene.position.y -= scaledBox.min.y - 0.03;

    this.modelRoot = wrapper;
    this.heroGroup.add(wrapper);
  }

  _resizeToContainer() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = Math.max(240, this.container.clientWidth || 420);
    const h = Math.max(320, this.container.clientHeight || 540);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _startLoop() {
    if (this.rafId) return;
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (!this.container || !this.container.isConnected || this.container.offsetParent === null) {
        return; // Pausa o render quando a aba não está visível (0% GPU em combate!)
      }

      const dt = Math.min(0.05, this.clock.getDelta());
      const t = this.clock.elapsedTime;

      // Suave rotação ociosa quando o jogador não está arrastando (oscila de frente estilo Diablo IV)
      if (!this.isDragging && performance.now() - this.userInteractedAt > 4500) {
        this.targetRotY = Math.sin(t * 0.42) * 0.28;
        this.targetRotX = 0.03 + Math.sin(t * 0.7) * 0.015;
      }

      this.currentRotY += (this.targetRotY - this.currentRotY) * Math.min(1, dt * 8);
      this.currentRotX += (this.targetRotX - this.currentRotX) * Math.min(1, dt * 8);

      if (this.heroGroup) {
        this.heroGroup.rotation.y = this.currentRotY;
        this.heroGroup.rotation.x = this.currentRotX;
        // Respiração sutil e presença viva
        const breath = 1 + Math.sin(t * 2.1) * 0.008;
        this.heroGroup.scale.set(1, breath, 1);
      }

      // Pulsação orgânica sutil da tocha e do brilho sagrado no escudo
      if (this.torchLight) {
        this.torchLight.intensity = 1.65 + Math.sin(t * 5.7) * 0.25 + Math.sin(t * 11.3) * 0.12;
      }
      if (this.sacredLight) {
        this.sacredLight.intensity = 0.95 + Math.sin(t * 2.3) * 0.18;
      }

      // Partículas de brasas subindo
      if (this.embers) {
        const pos = this.embers.geometry.attributes.position;
        for (let i = 0; i < this.emberMeta.length; i++) {
          const m = this.emberMeta[i];
          let y = pos.getY(i) + m.speedY * dt;
          if (y > 2.45) y = 0.04;
          const sway = Math.sin(t * m.drift + m.phase) * 0.08;
          pos.setXYZ(
            i,
            Math.cos(m.angle + t * 0.12) * m.radius + sway,
            y,
            Math.sin(m.angle + t * 0.12) * m.radius - 0.15,
          );
        }
        pos.needsUpdate = true;
      }

      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  mount(containerEl, heroClass) {
    const clsKey = normalizeClassKey(heroClass);
    const modelUrl = CLASS_3D_MODELS[clsKey];
    if (!containerEl || !modelUrl) return false;

    this._ensureRenderer();
    this.container = containerEl;

    // Anexa o mesmo canvas WebGL instantaneamente sem destruir/recarregar
    if (this.renderer.domElement.parentNode !== containerEl) {
      containerEl.innerHTML = "";
      containerEl.appendChild(this.renderer.domElement);
    }

    this._resizeToContainer();
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this._resizeToContainer());
      this.resizeObserver.observe(containerEl);
    }

    const markReady = () => {
      const liveHost =
        this.container && this.container.isConnected
          ? this.container
          : document.getElementById("d4-hero-3d-host");
      if (!liveHost) return;
      this.container = liveHost;
      if (this.renderer && this.renderer.domElement.parentNode !== liveHost) {
        liveHost.innerHTML = "";
        liveHost.appendChild(this.renderer.domElement);
      }
      this._resizeToContainer();
      const liveWrap = liveHost.closest(".d4-figure-wrap");
      if (liveWrap) liveWrap.classList.add("is-3d-ready");
    };

    if (this.currentClass === clsKey && this.modelCache.has(clsKey)) {
      markReady();
      this._startLoop();
      return true;
    }

    if (this.modelCache.has(clsKey)) {
      this.currentClass = clsKey;
      this._normalizeAndAttachModel(this.modelCache.get(clsKey));
      markReady();
      this._startLoop();
      return true;
    }

    if (this.loadingClass === clsKey) {
      this._startLoop();
      return true;
    }

    this.loadingClass = clsKey;
    this.loader.load(
      modelUrl,
      (gltf) => {
        this.loadingClass = null;
        this._enhancePBRMaterials(gltf.scene);
        this.modelCache.set(clsKey, gltf.scene);
        this.currentClass = clsKey;
        this._normalizeAndAttachModel(gltf.scene);
        markReady();
        this._startLoop();
      },
      undefined,
      (err) => {
        this.loadingClass = null;
        console.warn("[Hero3DViewer] Falha ao carregar modelo 3D, mantendo arte 2D:", err);
      },
    );

    return true;
  }
}

const viewer = new SanctuaryHero3DStage();
if (typeof window !== "undefined") {
  window.Hero3DViewer = viewer;
  // Auto-mount resiliente ao carregamento assíncrono do save/DOM
  const tryAutoMount = () => {
    const host = document.getElementById("d4-hero-3d-host");
    if (host && host.dataset.heroClass) {
      viewer.mount(host, host.dataset.heroClass);
      return true;
    }
    return false;
  };
  const scheduleAutoMount = () => {
    [60, 250, 700, 1500].forEach((ms) => {
      setTimeout(() => {
        const host = document.getElementById("d4-hero-3d-host");
        if (host && host.dataset.heroClass && !host.closest(".d4-figure-wrap")?.classList.contains("is-3d-ready")) {
          tryAutoMount();
        }
      }, ms);
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleAutoMount);
  } else {
    scheduleAutoMount();
  }
}

export default viewer;
