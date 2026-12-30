const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");
menuToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
navLinks?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

// Soft cursor light; disabled on touch screens.
const glow = document.querySelector(".cursor-glow");
if (glow && matchMedia("(pointer:fine)").matches) {
  window.addEventListener("pointermove", e => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }, { passive: true });
} else if (glow) glow.style.display = "none";

// Gentle pointer tilt on project cards.
if (matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) {
  document.querySelectorAll(".tilt-card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  });
}

// Optional Three.js scene. If the CDN is unavailable, the CSS artwork remains visible.
const canvas = document.querySelector("#spaceCanvas");
if (canvas && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  import("three").then(THREE => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    camera.position.z = 5.3;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    const group = new THREE.Group();
    scene.add(group);
    const geometry = new THREE.IcosahedronGeometry(1.12, 2);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x9b55ef, metalness: .72, roughness: .24,
      transparent: true, opacity: .82, wireframe: true
    });
    const shell = new THREE.Mesh(geometry, material);
    group.add(shell);
    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(.78, 1),
      new THREE.MeshBasicMaterial({ color: 0xd9a8ff, wireframe: true, transparent: true, opacity: .28 })
    );
    group.add(inner);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xb878ff, transparent: true, opacity: .5 });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55 + i * .12, .004, 8, 150), ringMaterial);
      ring.rotation.set(.7 + i * .65, .4 + i * .45, i * .5);
      group.add(ring);
    }
    const points = new THREE.BufferGeometry();
    const positions = [];
    for (let i = 0; i < 260; i++) {
      positions.push((Math.random() - .5) * 5, (Math.random() - .5) * 4, (Math.random() - .5) * 2);
    }
    points.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    scene.add(new THREE.Points(points, new THREE.PointsMaterial({ color: 0xc99bff, size: .012, transparent: true, opacity: .65 })));
    const resize = () => {
      const w = canvas.clientWidth || 400, h = canvas.clientHeight || 400;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      group.rotation.y += .0027;
      group.rotation.x = Math.sin(performance.now() * .00035) * .12;
      shell.rotation.z += .001;
      renderer.render(scene, camera);
    };
    animate();
    window.addEventListener("pagehide", () => { cancelAnimationFrame(frame); observer.disconnect(); renderer.dispose(); }, { once: true });
  }).catch(() => {
    // CSS-based orb and orbit graphics are the intentional fallback.
  });
}
