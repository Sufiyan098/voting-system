class CandidateCard {
    constructor(scene, candidate, index, total) {
        this.scene = scene;
        this.candidate = candidate;
        this.index = index;
        this.selected = false;
        this.hovered = false;
        this.themeMode = 'light';

        this.color = new THREE.Color(candidate.color || '#6366f1');
        
        const group = new THREE.Group();
        
        // Card Body - Frosted Glass Effect
        const cardGeo = new THREE.BoxGeometry(2.4, 3.4, 0.1);
        const cardMat = new THREE.MeshPhysicalMaterial({
            color: 0x0a0c10,
            metalness: 0.1,
            roughness: 0.2,
            transmission: 0.6,
            thickness: 0.5,
            transparent: true,
            opacity: 0.85,
            emissive: this.color,
            emissiveIntensity: 0.02
        });
        this.cardMesh = new THREE.Mesh(cardGeo, cardMat);
        this.cardMesh.userData.card = this;
        group.add(this.cardMesh);

        // Border Frame
        const frameGeo = new THREE.BoxGeometry(2.45, 3.45, 0.05);
        const frameMat = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.2
        });
        this.frameMesh = new THREE.Mesh(frameGeo, frameMat);
        this.frameMesh.position.z = -0.05;
        group.add(this.frameMesh);

        // Ground shadow helps the card stay visually prominent on bright themes.
        const shadowGeo = new THREE.PlaneGeometry(2.6, 1.2);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x091018,
            transparent: true,
            opacity: 0.24,
            depthWrite: false
        });
        this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowMesh.rotation.x = -Math.PI / 2;
        this.shadowMesh.position.y = -1.78;
        this.shadowMesh.position.z = -0.25;
        group.add(this.shadowMesh);

        // Holographic Glow Plane (appears when selected)
        const glowGeo = new THREE.PlaneGeometry(3.5, 4.5);
        const glowMat = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        this.glowMesh = new THREE.Mesh(glowGeo, glowMat);
        this.glowMesh.position.z = -0.2;
        group.add(this.glowMesh);

        // UI Canvas for Text
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 768;
        const ctx = canvas.getContext('2d');

        // Draw Card UI
        this.drawUI(ctx, candidate);

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 16;
        const texGeo = new THREE.PlaneGeometry(2.2, 3.2);
        const texMat = new THREE.MeshBasicMaterial({ 
            map: tex, 
            transparent: true,
            opacity: 0.95
        });
        this.texMat = texMat;
        const texMesh = new THREE.Mesh(texGeo, texMat);
        texMesh.position.z = 0.06;
        group.add(texMesh);

        this.group = group;
        this.baseY = 0.5;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.setTheme('light');
    }

    drawUI(ctx, c) {
        // Background Gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 768);
        grad.addColorStop(0, c.color || '#6366f1');
        grad.addColorStop(0.2, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 768);

        // Photo Placeholder
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.roundRect(128, 60, 256, 256, 128);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Icon/Initial
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 120px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((c.name || '?')[0].toUpperCase(), 256, 230);

        // Name
        ctx.font = 'bold 48px Inter, sans-serif';
        ctx.fillText(c.name || 'Unknown', 256, 400);

        // Party
        ctx.font = '600 28px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText(c.party || 'Independent', 256, 450);

        // Divider
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.moveTo(100, 500);
        ctx.lineTo(412, 500);
        ctx.stroke();

        // Bio/Platform
        ctx.font = '24px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        const words = (c.description || 'No platform statement provided.').split(' ');
        let line = '';
        let y = 560;
        words.forEach(w => {
            const test = line + w + ' ';
            if (ctx.measureText(test).width > 380) {
                ctx.fillText(line, 256, y);
                line = w + ' ';
                y += 36;
            } else { line = test; }
        });
        if (line) ctx.fillText(line, 256, y);
    }

    update(time) {
        const bob = Math.sin(time * 1.5 + this.bobOffset) * 0.15;
        this.group.position.y = this.baseY + bob;
        this.group.rotation.y = Math.sin(time * 0.5 + this.bobOffset) * 0.05;

        // Interaction States
        let targetGlow = 0;
        let targetEmissive = 0.02;
        let targetY = 0.5;
        let targetFrame = this.themeMode === 'dark' ? 0.24 : 0.34;
        let targetShadow = this.themeMode === 'dark' ? 0.22 : 0.3;

        if (this.selected) {
            targetGlow = 0.4;
            targetEmissive = 0.4;
            targetY = 1.2;
            targetFrame += 0.14;
            targetShadow += 0.12;
            this.group.scale.lerp(new THREE.Vector3(1.15, 1.15, 1.15), 0.1);
        } else if (this.hovered) {
            targetGlow = 0.15;
            targetEmissive = 0.15;
            targetY = 0.8;
            targetFrame += 0.08;
            targetShadow += 0.08;
            this.group.scale.lerp(new THREE.Vector3(1.05, 1.05, 1.05), 0.1);
        } else {
            this.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
        }

        this.glowMesh.material.opacity += (targetGlow - this.glowMesh.material.opacity) * 0.1;
        this.cardMesh.material.emissiveIntensity += (targetEmissive - this.cardMesh.material.emissiveIntensity) * 0.1;
        this.frameMesh.material.opacity += (targetFrame - this.frameMesh.material.opacity) * 0.1;
        this.shadowMesh.material.opacity += (targetShadow - this.shadowMesh.material.opacity) * 0.1;
        this.baseY += (targetY - this.baseY) * 0.1;
    }

    setTheme(mode) {
        this.themeMode = mode;
        const dark = mode === 'dark';

        this.cardMesh.material.color.set(dark ? 0x0d1424 : 0x25364d);
        this.cardMesh.material.opacity = dark ? 0.88 : 0.94;
        this.cardMesh.material.transmission = dark ? 0.55 : 0.35;
        this.cardMesh.material.roughness = dark ? 0.28 : 0.2;
        this.cardMesh.material.needsUpdate = true;

        this.frameMesh.material.opacity = dark ? 0.24 : 0.34;
        this.texMat.opacity = dark ? 0.96 : 0.98;
        this.shadowMesh.material.opacity = dark ? 0.22 : 0.3;
    }

    setSelected(val) { this.selected = val; }
    setHovered(val) { this.hovered = val; }

    dispose() {
        this.scene.remove(this.group);
        this.cardMesh.geometry.dispose();
        this.cardMesh.material.dispose();
    }
}
