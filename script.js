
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

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 10;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const mainLight = new THREE.PointLight(0xe03030, 1.5, 50);
    mainLight.position.set(10, 10, 10);
    scene.add(mainLight);

    const secondaryLight = new THREE.PointLight(0xff7c2a, 1.2, 50);
    secondaryLight.position.set(-10, -10, 5);
    scene.add(secondaryLight);

    // ═══════════════════════════════════════════
    // 2. CREATING 3D OBJECTS
    // ═══════════════════════════════════════════
    
    // Core Object (Abstract Gem)
    const coreGeometry = new THREE.IcosahedronGeometry(2, 0);
    const coreMaterial = new THREE.MeshPhongMaterial({
        color: 0xFFFFF0,
        wireframe: true,
        transparent: true,
        opacity: 0.6
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(coreMesh);

    const innerCoreGeometry = new THREE.IcosahedronGeometry(1.2, 1);
    const innerCoreMaterial = new THREE.MeshPhongMaterial({
        color: 0x808080,
        emissive: 0x808080,
        emissiveIntensity: 0.5,
        flatShading: true
    });
    const innerCoreMesh = new THREE.Mesh(innerCoreGeometry, innerCoreMaterial);
    scene.add(innerCoreMesh);

    // Floating Particles (Starfield)
    const starCount = 3000;
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
        starPositions[i] = (Math.random() - 0.5) * 120;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
        size: 0.08,
        color: 0xffffff,
        transparent: true,
        opacity: 0.5
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Floating Shards
    const shards = [];
    const shardGeometry = new THREE.OctahedronGeometry(1, 0);
    const shardColors = [0xe03030, 0xff7c2a, 0xc0392b];
    
    for (let i = 0; i < 40; i++) {
        const material = new THREE.MeshPhongMaterial({
            color: shardColors[Math.floor(Math.random() * shardColors.length)],
            transparent: true,
            opacity: 0.3 + Math.random() * 0.4,
            flatShading: true
        });
        const shard = new THREE.Mesh(shardGeometry, material);
        
        shard.position.set(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        
        shard.rotation.set(Math.random(), Math.random(), Math.random());
        const scale = 0.2 + Math.random() * 0.5;
        shard.scale.set(scale, scale, scale);
        
        shard.userData = {
            rotSpeed: (Math.random() - 0.5) * 0.01,
            floatSpeed: (Math.random() - 0.5) * 0.005
        };
        
        shards.push(shard);
        scene.add(shard);
    }

    // ═══════════════════════════════════════════
    // 3. SCROLL MAPPING
    // ═══════════════════════════════════════════
    let scrollPercent = 0;
    window.addEventListener('scroll', () => {
        const h = document.documentElement, 
              b = document.body,
              st = 'scrollTop',
              sh = 'scrollHeight';
        scrollPercent = (h[st]||b[st]) / ((h[sh]||b[sh]) - h.clientHeight);
    });

    const cursor = { x: 0, y: 0 };
    window.addEventListener('mousemove', (e) => {
        cursor.x = (e.clientX / window.innerWidth) - 0.5;
        cursor.y = (e.clientY / window.innerHeight) - 0.5;
    });

    // ═══════════════════════════════════════════
    // 4. ANIMATION LOOP
    // ═══════════════════════════════════════════
    const clock = new THREE.Clock();

    function animate() {
        const elapsedTime = clock.getElapsedTime();

        // 1. Scene Animations (Constant)
        coreMesh.rotation.y = elapsedTime * 0.1;
        coreMesh.rotation.x = elapsedTime * 0.05;
        innerCoreMesh.rotation.y = -elapsedTime * 0.15;

        shards.forEach(shard => {
            shard.rotation.x += shard.userData.rotSpeed;
            shard.rotation.y += shard.userData.rotSpeed;
            shard.position.y += Math.sin(elapsedTime + shard.position.x) * 0.002;
        });

        // 2. Scroll-Based Camera & Scene Control
        // Mapping camera position from z=10 to z=2 while scrolling
        camera.position.z = 10 - (scrollPercent * 8);
        camera.position.x += (cursor.x * 2 - camera.position.x) * 0.05;
        camera.position.y += (-cursor.y * 2 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);

        // Core transitions based on scroll
        const coreScale = 1 + scrollPercent * 1.5;
        coreMesh.scale.set(coreScale, coreScale, coreScale);
        coreMaterial.opacity = 0.6 - (scrollPercent * 0.4);
        
        // Background movement
        stars.rotation.y = scrollPercent * 2;
        stars.position.z = scrollPercent * 20;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();

    // Resize Handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // ═══════════════════════════════════════════
    // 5. EXISTING LOGIC (Typing, Form, Navigation)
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
            typingSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % typingPhrases.length;
            typingSpeed = 500;
        }
        setTimeout(typeEffect, typingSpeed);
    }
    setTimeout(typeEffect, 1200);

    // Navbar & Active Section
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('[data-nav]');
    const sections = document.querySelectorAll('.section');

    function updatePageUI() {
        const scrollY = window.scrollY;
        if (scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');

        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 200;
            if (scrollY >= sectionTop) currentSection = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) link.classList.add('active');
        });

        // Scroll progress
        const scrollPercentVal = (scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        document.getElementById('scroll-progress').style.width = `${scrollPercentVal}%`;
        
        // Back to top
        const backToTop = document.getElementById('back-to-top');
        if (scrollY > 500) backToTop.classList.add('show');
        else backToTop.classList.remove('show');
    }
    window.addEventListener('scroll', updatePageUI);

    // Intersection Observer for Reveal
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-depth').forEach(el => revealObserver.observe(el));

    // Project Cards 3D Interaction
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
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
        
        // Update 3D Materials for Light Mode
        if (newTheme === 'light') {
            scene.background = new THREE.Color(0xfdf5f5);
            starMaterial.color.set(0x220000);
            starMaterial.opacity = 0.2;
        } else {
            scene.background = null;
            starMaterial.color.set(0xffffff);
            starMaterial.opacity = 0.5;
        }
    });

    // Mobile Menu
    const navToggle = document.getElementById('nav-toggle');
    const navLinksContainer = document.getElementById('nav-links');
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinksContainer.classList.toggle('open');
    });

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
        });
    });
});