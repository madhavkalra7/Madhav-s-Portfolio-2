import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const GoKartCanvas = () => {
  const containerRef = useRef(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const controlsRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // Scene with transparent background
    const scene = new THREE.Scene();
    scene.background = null;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(0, 100, 300);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.5;
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight1.position.set(200, 400, 300);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa0c4ff, 1.2);
    dirLight2.position.set(-200, 200, -200);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xbe80ff, 2.0, 500);
    pointLight.position.set(0, 150, 100);
    scene.add(pointLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x111122, 1.0);
    hemiLight.position.set(0, 500, 0);
    scene.add(hemiLight);

    // GLTF / GLB Loader setup with Meshopt decoder for gltfpack compressed models
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const cacheName = "gokart-3d-cache-v1";
    const modelUrl = "/madhav_go_kart.glb";

    const fetchAndLoadModel = async () => {
      let activeUrl = modelUrl;
      let isBlob = false;

      try {
        if ("caches" in window) {
          const cache = await caches.open(cacheName);
          let response = await cache.match(modelUrl);

          if (response) {
            const blob = await response.blob();
            activeUrl = URL.createObjectURL(blob);
            isBlob = true;
          } else {
            // Background fetch and cache
            fetch(modelUrl).then(async (res) => {
              if (res.ok) {
                const cacheRef = await caches.open(cacheName);
                cacheRef.put(modelUrl, res.clone());
              }
            }).catch(() => {});
          }
        }
      } catch (e) {
        activeUrl = modelUrl;
      }

      loader.load(
        activeUrl,
        (gltf) => {
          if (isBlob) URL.revokeObjectURL(activeUrl);
          const object = gltf.scene;

          object.traverse((child) => {
            if (child.isMesh) {
              if (child.material) {
                if (Array.isArray(child.material)) {
                  child.material.forEach((mat) => {
                    mat.roughness = mat.roughness ?? 0.4;
                    mat.metalness = mat.metalness ?? 0.3;
                    mat.needsUpdate = true;
                  });
                } else {
                  child.material.roughness = child.material.roughness ?? 0.4;
                  child.material.metalness = child.material.metalness ?? 0.3;
                  child.material.needsUpdate = true;
                }
              }
            }
          });

          // Compute exact Bounding Box to center & fit camera view
          const box = new THREE.Box3().setFromObject(object);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          // Center model geometry onto origin (y=0 base)
          object.position.x = -center.x;
          object.position.y = -box.min.y;
          object.position.z = -center.z;

          scene.add(object);

          // Adjust camera & controls to frame model beautifully
          const maxDim = Math.max(size.x, size.y, size.z);
          const fitDistance = maxDim * 1.25;

          camera.position.set(fitDistance * 0.8, maxDim * 0.5, fitDistance * 0.9);
          controls.target.set(0, size.y * 0.4, 0);

          controls.minDistance = maxDim * 0.4;
          controls.maxDistance = maxDim * 3.5;
          controls.update();

          setIsLoading(false);
        },
        (xhr) => {
          if (xhr.lengthComputable && xhr.total > 0) {
            const percent = Math.round((xhr.loaded / xhr.total) * 100);
            setLoadingProgress(percent);
          } else {
            setLoadingProgress((prev) => Math.min(prev + 15, 95));
          }
        },
        (err) => {
          console.error("Error loading GLB model:", err);
          setError("Failed to load 3D model.");
          setIsLoading(false);
        }
      );
    };

    fetchAndLoadModel();

    // Animation Loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (controlsRef.current) controlsRef.current.dispose();

      scene.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="gokart-3d-wrapper">
      <div ref={containerRef} className="gokart-canvas-container" />

      {/* Loading Glassmorphic Overlay */}
      {isLoading && (
        <div className="gokart-loader-overlay">
          <div className="gokart-spinner" />
          <p className="gokart-loader-text">Loading 3D Go-Kart Model...</p>
          <div className="gokart-progress-bar-container">
            <div
              className="gokart-progress-bar"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
          <span className="gokart-progress-num">{loadingProgress}%</span>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="gokart-loader-overlay error">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default GoKartCanvas;
