/* ============================================
   VAKUL ABHUSHAN — 3D Scroll Engine (Three.js)
   Design: Floating DNA Helix + Particle Storm
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ═══════════════════════════════════════════
    // 1. THREE.JS INITIALIZATION
    // ═══════════════════════════════════════════
    const canvas = document.getElementById('webgl-canvas');
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 22);

    // ── Lights ──
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const rimLight = new THREE.PointLight(0xe03030, 3.5, 60);
    rimLight.position.set(12, 8, 10);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xff7c2a, 2.0, 60);
    fillLight.position.set(-12, -8, 6);
    scene.add(fillLight);

    const backLight = new THREE.PointLight(0xb91c1c, 1.8, 40);
    backLight.position.set(0, 0, -15);
    scene.add(backLight);

    // ═══════════════════════════════════════════
    // 2. DNA DOUBLE HELIX
    // ═══════════════════════════════════════════
    const helixGroup = new THREE.Group();
    scene.add(helixGroup);

    const HELIX_TURNS    = 5;
    const STEPS_PER_TURN = 20;
    const TOTAL_STEPS    = HELIX_TURNS * STEPS_PER_TURN;
    const HELIX_RADIUS   = 3.2;
    const HELIX_HEIGHT   = 18;
    const HALF_H         = HELIX_HEIGHT / 2;

    // Materials
    const nodeMat1 = new THREE.MeshPhongMaterial({
        color: 0xe03030, emissive: 0x7a0000, emissiveIntensity: 0.4,
        shininess: 120
    });
    const nodeMat2 = new THREE.MeshPhongMaterial({
        color: 0xff7c2a, emissive: 0x7a2000, emissiveIntensity: 0.4,
        shininess: 120
    });
    const strandMat1 = new THREE.MeshPhongMaterial({
        color: 0xc0392b, emissive: 0x500000, emissiveIntensity: 0.3,
        transparent: true, opacity: 0.75, shininess: 80
    });
    const strandMat2 = new THREE.MeshPhongMaterial({
        color: 0xff5500, emissive: 0x5a1000, emissiveIntensity: 0.3,
        transparent: true, opacity: 0.75, shininess: 80
    });
    const bridgeMat = new THREE.MeshPhongMaterial({
        color: 0xff9966, emissive: 0x331100, emissiveIntensity: 0.2,
        transparent: true, opacity: 0.55, shininess: 60
    });

    const nodeGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const bridgeNodeGeo = new THREE.SphereGeometry(0.10, 8, 8);

    // Helper: tube between two Vector3s
    function makeTube(from, to, radius, mat) {
        const dir = new THREE.Vector3().subVectors(to, from);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
        const geo = new THREE.CylinderGeometry(radius, radius, len, 8, 1);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(mid);
        mesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            dir.clone().normalize()
        );
        return mesh;
    }

    const strand1Points = [];
    const strand2Points = [];

    for (let i = 0; i <= TOTAL_STEPS; i++) {
        const t  = i / TOTAL_STEPS;
        const angle = t * Math.PI * 2 * HELIX_TURNS;
        const y  = -HALF_H + t * HELIX_HEIGHT;

        const p1 = new THREE.Vector3(
            Math.cos(angle) * HELIX_RADIUS,
            y,
            Math.sin(angle) * HELIX_RADIUS
        );
        const p2 = new THREE.Vector3(
            Math.cos(angle + Math.PI) * HELIX_RADIUS,
            y,
            Math.sin(angle + Math.PI) * HELIX_RADIUS
        );

        strand1Points.push(p1);
        strand2Points.push(p2);

        // Nodes on strands
        const n1 = new THREE.Mesh(nodeGeo, i % 3 === 0 ? nodeMat1 : nodeMat1.clone());
        n1.position.copy(p1);
        helixGroup.add(n1);

        const n2 = new THREE.Mesh(nodeGeo, i % 3 === 0 ? nodeMat2 : nodeMat2.clone());
        n2.position.copy(p2);
        helixGroup.add(n2);

        // Bridge rungs every 4 steps
        if (i % 4 === 0) {
            const rung = makeTube(p1, p2, 0.055, bridgeMat);
            helixGroup.add(rung);

            // Small spheres at rung ends
            const bn1 = new THREE.Mesh(bridgeNodeGeo, bridgeMat);
            bn1.position.copy(p1);
            helixGroup.add(bn1);
            const bn2 = new THREE.Mesh(bridgeNodeGeo, bridgeMat);
            bn2.position.copy(p2);
            helixGroup.add(bn2);
        }
    }

    // Backbone tubes (strand segments)
    for (let i = 0; i < TOTAL_STEPS; i++) {
        helixGroup.add(makeTube(strand1Points[i], strand1Points[i + 1], 0.07, strandMat1));
        helixGroup.add(makeTube(strand2Points[i], strand2Points[i + 1], 0.07, strandMat2));
    }

    // ═══════════════════════════════════════════
    // 3. FLOATING PARTICLE FIELD
    // ═══════════════════════════════════════════
    const PARTICLE_COUNT = 2800;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(PARTICLE_COUNT * 3);
    const pSizes = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        pPos[i * 3]     = (Math.random() - 0.5) * 100;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 100;
        pSizes[i] = 0.04 + Math.random() * 0.07;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));

    const pMat = new THREE.PointsMaterial({
        color: 0xff9999,
        size: 0.07,
        transparent: true,
        opacity: 0.45,
        sizeAttenuation: true
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ═══════════════════════════════════════════
    // 4. ORBITING DEBRIS RINGS
    // ═══════════════════════════════════════════
    const debrisGroup = new THREE.Group();
    scene.add(debrisGroup);

    const debrisColors = [0xe03030, 0xff7c2a, 0xc0392b, 0xff5500];
    const debrisCount  = 28;

    for (let i = 0; i < debrisCount; i++) {
        const angle  = (i / debrisCount) * Math.PI * 2;
        const radius = 6.5 + Math.random() * 1.5;
        const yOff   = (Math.random() - 0.5) * 6;
        const size   = 0.12 + Math.random() * 0.22;

        const geo  = Math.random() > 0.5
            ? new THREE.OctahedronGeometry(size, 0)
            : new THREE.TetrahedronGeometry(size, 0);
        const mat  = new THREE.MeshPhongMaterial({
            color: debrisColors[Math.floor(Math.random() * debrisColors.length)],
            emissive: 0x330000,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.55 + Math.random() * 0.35,
            flatShading: true
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(Math.cos(angle) * radius, yOff, Math.sin(angle) * radius);
        mesh.userData = {
            angle,
            radius,
            yOff,
            speed: 0.003 + Math.random() * 0.004,
            rotX: (Math.random() - 0.5) * 0.03,
            rotZ: (Math.random() - 0.5) * 0.03
        };
        debrisGroup.add(mesh);
    }

    // ═══════════════════════════════════════════
    // 5. SCROLL & CURSOR TRACKING
    // ═══════════════════════════════════════════
    let scrollPercent = 0;
    window.addEventListener('scroll', () => {
        const h = document.documentElement, b = document.body,
              st = 'scrollTop', sh = 'scrollHeight';
        scrollPercent = (h[st] || b[st]) / ((h[sh] || b[sh]) - h.clientHeight);
    });

    const cursor = { x: 0, y: 0 };
    window.addEventListener('mousemove', e => {
        cursor.x = (e.clientX / window.innerWidth)  - 0.5;
        cursor.y = (e.clientY / window.innerHeight) - 0.5;
    });

    // ═══════════════════════════════════════════
    // 6. ANIMATION LOOP
    // ═══════════════════════════════════════════
    const clock = new THREE.Clock();

    function animate() {
        const t = clock.getElapsedTime();

        // Helix: slow rotation + gentle breathing bob
        helixGroup.rotation.y = t * 0.18;
        helixGroup.position.y = Math.sin(t * 0.4) * 0.4;

        // Scroll: camera zooms in, helix tilts
        camera.position.z = 22 - scrollPercent * 12;
        helixGroup.rotation.x = scrollPercent * 0.9;

        // Mouse parallax
        camera.position.x += (cursor.x * 3 - camera.position.x) * 0.04;
        camera.position.y += (-cursor.y * 3 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        // Orbiting debris
        debrisGroup.children.forEach(mesh => {
            mesh.userData.angle += mesh.userData.speed;
            mesh.position.x = Math.cos(mesh.userData.angle) * mesh.userData.radius;
            mesh.position.z = Math.sin(mesh.userData.angle) * mesh.userData.radius;
            mesh.rotation.x += mesh.userData.rotX;
            mesh.rotation.z += mesh.userData.rotZ;
        });

        // Particle drift
        particles.rotation.y = t * 0.012;
        particles.rotation.x = t * 0.006;

        // Rim light pulse
        rimLight.intensity = 3.0 + Math.sin(t * 1.8) * 0.7;
        fillLight.intensity = 1.8 + Math.cos(t * 1.3) * 0.5;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();

    // ── Resize ──
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // ═══════════════════════════════════════════
    // 7. EXISTING LOGIC (Typing, Form, Navigation)
    // ═══════════════════════════════════════════

    // Typing Effect
    const typingPhrases = [
        'Building beautiful Flutter apps ✨',
        'Exploring 3D & Interactive Web 🧊',
        'Crafting AI-driven solutions 🤖',
        'Designing seamless digital experiences 🎨'
    ];
    const typingElement = document.getElementById('typing-text');
    let phraseIndex = 0, charIndex = 0, isDeleting = false, typingSpeed = 80;

    function typeEffect() {
        const currentPhrase = typingPhrases[phraseIndex];
        if (isDeleting) {
            typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 40;
        } else {
            typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 80;
        }
        if (!isDeleting && charIndex === currentPhrase.length) {
            typingSpeed = 2000; isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % typingPhrases.length;
            typingSpeed = 500;
        }
        setTimeout(typeEffect, typingSpeed);
    }
    setTimeout(typeEffect, 1200);

    // Navbar & Active Section
    const navbar   = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('[data-nav]');
    const sections = document.querySelectorAll('.section');

    function updatePageUI() {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 50);

        let currentSection = '';
        sections.forEach(s => {
            if (scrollY >= s.offsetTop - 200) currentSection = s.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
        });

        const pct = (scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        document.getElementById('scroll-progress').style.width = `${pct}%`;

        const backToTop = document.getElementById('back-to-top');
        backToTop.classList.toggle('show', scrollY > 500);
    }
    window.addEventListener('scroll', updatePageUI);

    // Reveal on scroll
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-depth')
        .forEach(el => revealObserver.observe(el));

    // Skill Bars
    const skillObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const val = bar.getAttribute('data-skill');
                bar.querySelector('.skill-bar').style.width = val + '%';
                bar.classList.add('animated');
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.skill-bar-container').forEach(el => skillObserver.observe(el));

    // Project Cards 3D tilt
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const rx = (e.clientY - r.top  - r.height / 2) / 10;
            const ry = (r.width  / 2 - (e.clientX - r.left)) / 10;
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.05,1.05,1.05)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        });
    });

    // Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        const newTheme = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('portfolio-theme', newTheme);
        themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        if (newTheme === 'light') {
            scene.background = new THREE.Color(0xfdf5f5);
            pMat.color.set(0x881111);
            pMat.opacity = 0.2;
        } else {
            scene.background = null;
            pMat.color.set(0xff9999);
            pMat.opacity = 0.45;
        }
    });

    // Mobile Menu
    const navToggle        = document.getElementById('nav-toggle');
    const navLinksContainer = document.getElementById('nav-links');
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinksContainer.classList.toggle('open');
    });

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href'))
                    .scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Contact Form
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            let valid = true;
            form.querySelectorAll('[required]').forEach(field => {
                const group = field.closest('.form-group');
                if (!field.value.trim()) { group.classList.add('error'); valid = false; }
                else group.classList.remove('error');
            });
            if (valid) {
                form.style.display = 'none';
                document.getElementById('form-success').classList.add('show');
            }
        });
    }

    // Back to top
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
});