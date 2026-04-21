class VoterScene {
    constructor(canvasId) {
        this.canvasId = canvasId;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.candidateCards = [];
        this.selectedCard = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredCard = null;
        this.lastMouse = new THREE.Vector2(-999, -999);
        this.clock = new THREE.Clock();
        this.themeMode = 'light';
        
        // --- NEW: Selection Beam ---
        this.selectionBeam = null;
    }

    init() {
        const canvas = document.getElementById(this.canvasId);
        if (!canvas) return false;

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0xb7c9e0, 0.038);

        this.camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
        this.camera.position.set(0, 3, 15);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxPolarAngle = Math.PI / 2;
        this.controls.minDistance = 8;
        this.controls.maxDistance = 25;

        // Lights
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
        this.scene.add(this.ambientLight);
        this.keyLight = new THREE.PointLight(0xff8f5f, 2.2, 50);
        this.keyLight.position.set(0, 10, 0);
        this.scene.add(this.keyLight);
        this.rimLight = new THREE.PointLight(0x6f8fb8, 1.15, 80);
        this.rimLight.position.set(-8, 4, 8);
        this.scene.add(this.rimLight);

        // --- NEW: Interactive Selection Beam ---
        const beamGeo = new THREE.CylinderGeometry(0.05, 2, 15, 32, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0x4f46e5,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        this.selectionBeam = new THREE.Mesh(beamGeo, beamMat);
        this.selectionBeam.position.y = -5;
        this.scene.add(this.selectionBeam);

        // Particles / Stars
        const stars = new THREE.BufferGeometry();
        const starPos = [];
        for(let i=0; i<2000; i++) {
            starPos.push((Math.random()-0.5)*100, (Math.random()-0.5)*100, (Math.random()-0.5)*100);
        }
        stars.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
        this.starsMaterial = new THREE.PointsMaterial({
            color: 0x6886af,
            size: 0.09,
            transparent: true,
            opacity: 0.45
        });
        this.scene.add(new THREE.Points(stars, this.starsMaterial));

        window.addEventListener('resize', () => this.onResize());
        this.canvas = canvas;
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.onClick(e));

        this.applyTheme(document.body.classList.contains('light-theme') ? 'dark' : 'light');
        this.themeObserver = new MutationObserver(() => {
            this.applyTheme(document.body.classList.contains('light-theme') ? 'dark' : 'light');
        });
        this.themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        this.animate();
        return true;
    }

    onResize() {
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight, false);
        this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
        this.camera.updateProjectionMatrix();
    }

    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    onClick(e) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.candidateCards.map(c => c.cardMesh), true);
        if (hits.length > 0) {
            let obj = hits[0].object;
            while(obj && !obj.userData.card) obj = obj.parent;
            if(obj) this.selectCard(obj.userData.card);
        }
    }

    selectCard(card) {
        if(this.selectedCard) this.selectedCard.setSelected(false);
        this.selectedCard = card;
        card.setSelected(true);
        
        // Move Beam to Selected Card
        this.selectionBeam.position.x = card.group.position.x;
        this.selectionBeam.material.opacity = 0.2;
        this.selectionBeam.material.color.set(card.candidate.color || '#4f46e5');

        if(window.onCandidateSelect) window.onCandidateSelect(card.candidate);
    }

    loadCandidates(candidates) {
        this.clearCandidates();
        const spacing = 4;
        const startX = -((candidates.length - 1) * spacing) / 2;
        candidates.forEach((c, i) => {
            const card = new CandidateCard(this.scene, c, i, candidates.length);
            card.setTheme(this.themeMode);
            card.group.position.x = startX + (i * spacing);
            this.scene.add(card.group);
            this.candidateCards.push(card);
        });
    }

    clearCandidates() {
        this.candidateCards.forEach(c => c.dispose());
        this.candidateCards = [];
        this.selectedCard = null;
        this.selectionBeam.material.opacity = 0;
    }

    applyTheme(mode) {
        this.themeMode = mode;
        const dark = mode === 'dark';

        if (dark) {
            this.renderer.setClearColor(0x050915, 0.35);
            this.scene.fog.color.set(0x050915);
            this.scene.fog.density = 0.05;
            this.ambientLight.color.set(0x8aa4d6);
            this.ambientLight.intensity = 0.72;
            this.keyLight.color.set(0xff8f5f);
            this.keyLight.intensity = 1.95;
            this.rimLight.color.set(0x93b2df);
            this.rimLight.intensity = 1.25;
            this.starsMaterial.color.set(0x95aed3);
            this.starsMaterial.opacity = 0.52;
        } else {
            this.renderer.setClearColor(0xe8eef8, 0.85);
            this.scene.fog.color.set(0xb7c9e0);
            this.scene.fog.density = 0.038;
            this.ambientLight.color.set(0xffffff);
            this.ambientLight.intensity = 0.95;
            this.keyLight.color.set(0xff8f5f);
            this.keyLight.intensity = 2.2;
            this.rimLight.color.set(0x6f8fb8);
            this.rimLight.intensity = 1.15;
            this.starsMaterial.color.set(0x6886af);
            this.starsMaterial.opacity = 0.45;
        }

        this.candidateCards.forEach((card) => card.setTheme(mode));
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const t = this.clock.getElapsedTime();
        
        if(this.controls) this.controls.update();
        this.candidateCards.forEach(c => c.update(t));

        // Hover Effect
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.candidateCards.map(c => c.cardMesh), true);
        const prevHover = this.hoveredCard;
        this.hoveredCard = hits.length > 0 ? hits[0].object : null;
        
        if(prevHover && prevHover !== this.hoveredCard) {
            let card = prevHover;
            while(card && !card.userData.card) card = card.parent;
            if(card) card.userData.card.setHovered(false);
        }
        if(this.hoveredCard) {
            let card = this.hoveredCard;
            while(card && !card.userData.card) card = card.parent;
            if(card) {
                card.userData.card.setHovered(true);
                this.canvas.style.cursor = 'pointer';
            }
        } else {
            this.canvas.style.cursor = 'default';
        }

        // Beam Pulse
        if(this.selectionBeam.material.opacity > 0) {
            this.selectionBeam.rotation.y += 0.01;
            this.selectionBeam.scale.x = 1 + Math.sin(t*5)*0.05;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.voterScene = new VoterScene('voter-canvas');
    window.voterScene.init();
});
