        // ===== Kit final: caixa de MDF cortada a laser, modelada em código a partir da foto do protótipo =====
        // Medidas em cm (1 unidade = 1 cm). A caixa fica parada e as peças saem dela na vista explodida.
        const W = 12, H = 7, D = 10, T = 0.5;            // caixa externa e espessura do MDF
        const pin = this.mat(0xc9ccd1, 0.3, 0.9);
        const black = this.mat(0x16191d, 0.6, 0.1);
        // MDF: fibra clara com ruído, bordas queimadas pelo laser e encaixes tipo dente
        const mdfTex = (tabs) => this.tex(512, 512, (g, w, h) => {
            g.fillStyle = '#c9a073'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 14000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(120,80,40,${Math.random() * 0.12})` : `rgba(255,235,200,${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); }
            for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(110,70,30,.06)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 40 + Math.random() * 80, 20 + Math.random() * 40, Math.random() * 3, 0, 7); g.fill(); }
            if (tabs) {
                g.fillStyle = '#2b1d12';
                for (let k = 0; k < 5; k++) { if (k % 2) continue; const y0 = k * h / 5; g.fillRect(0, y0, 18, h / 5); g.fillRect(w - 18, y0 + h / 5, 18, h / 5); }
                for (let k = 0; k < 7; k++) { if (k % 2) continue; g.fillRect(k * w / 7, h - 16, w / 7, 16); }
            }
        });
        const mdf = this.mat(0xffffff, 0.85, 0, { map: mdfTex(false) });
        const mdfJoint = this.mat(0xffffff, 0.85, 0, { map: mdfTex(true) });
        const burnt = this.mat(0x2b1d12, 0.8, 0);
        const darkMdf = this.mat(0x23201d, 0.75, 0);
        // Placa de MDF com as faces grandes claras e as bordas queimadas. thin: eixo da espessura
        const slab = (w, h, d, thin, face, parent, x, y, z) => {
            const f = face || mdf;
            const m = [burnt, burnt, burnt, burnt, burnt, burnt];
            if (thin === 'x') { m[0] = f; m[1] = f; } else if (thin === 'y') { m[2] = f; m[3] = f; } else { m[4] = f; m[5] = f; }
            return this.box(w, h, d, m, x, y, z, parent);
        };

        // Caixa (fica na mesa): fundo, quatro paredes e a placa de fixação preta atrás
        const shell = new THREE.Group();
        slab(W, T, D, 'y', mdf, shell, 0, T / 2, 0);
        slab(W, H - T, T, 'z', mdfJoint, shell, 0, T + (H - T) / 2, D / 2 - T / 2);
        slab(W, H - T, T, 'z', mdfJoint, shell, 0, T + (H - T) / 2, -D / 2 + T / 2);
        slab(T, H - T, D - 2 * T, 'x', mdfJoint, shell, W / 2 - T / 2, T + (H - T) / 2, 0);
        slab(T, H - T, D - 2 * T, 'x', mdfJoint, shell, -W / 2 + T / 2, T + (H - T) / 2, 0);
        // Placa de fixação no veículo: mais larga que a caixa, com furos para parafuso
        const flange = new THREE.Group();
        this.box(19, 0.5, 3.2, darkMdf, 0, 0, 0, flange);
        const hole = this.mat(0x0b0b0c, 0.9, 0);
        [-8.6, -7.4, 7.4, 8.6].forEach((x) => this.cyl(0.32, 0.52, hole, x, 0, 0.3, flange, 16));
        flange.position.set(0, H - 0.6, -D / 2 - 1.2);
        shell.add(flange);
        // Conector de alimentação na lateral direita, com o cabo saindo da caixa
        const jack = new THREE.Group();
        const chrome = this.mat(0xd0d4d8, 0.22, 1);
        const nut = this.cyl(0.55, 0.5, chrome, 0.25, 0, 0, jack, 6); nut.rotation.z = Math.PI / 2;
        const plug = this.cyl(0.42, 2.0, black, 1.5, 0, 0, jack, 20); plug.rotation.z = Math.PI / 2;
        const relief = this.cyl(0.3, 1.2, black, 3.0, 0, 0, jack, 14); relief.rotation.z = Math.PI / 2;
        jack.position.set(W / 2, 3.2, 1.6); shell.add(jack);
        const cable = new THREE.CatmullRomCurve3([[W / 2 + 3.5, 3.2, 1.6], [W / 2 + 6, 2.6, 1.0], [W / 2 + 8, 0.5, -2], [W / 2 + 9, 0.3, -8], [W / 2 + 6, 0.3, -16]].map((p) => new THREE.Vector3(...p)));
        const cab = new THREE.Mesh(new THREE.TubeGeometry(cable, 60, 0.22, 10, false), black); cab.castShadow = true; shell.add(cab);
        // Borne verde que recebe a alimentação dentro da caixa
        this.box(1.6, 1.0, 1.0, this.mat(0x2f8f4e, 0.5), W / 2 - 1.6, T + 0.5, 1.6, shell);
        this.scene.add(shell);
        this.bb = shell;

        // Tampa: sobe na vista explodida (animada no stepParts), com dois parafusos como na foto
        const lid = new THREE.Group();
        slab(W - 2 * T + 0.02, 0.4, D - 2 * T + 0.02, 'y', mdf, lid, 0, H - 0.2, 0);
        const brass = this.mat(0xc8a352, 0.3, 0.9);
        [[-W / 2 + 1.4, -D / 2 + 1.3], [W / 2 - 1.4, D / 2 - 1.3]].forEach(([x, z]) => {
            const s = this.cyl(0.32, 0.12, brass, x, H + 0.06, z, lid, 18);
            this.box(0.45, 0.04, 0.08, this.mat(0x6b5524, 0.5, 0.8), x, H + 0.13, z, lid).rotation.y = 0.6;
        });
        // Furo da tampa por onde passa o botão
        this.cyl(0.62, 0.42, hole, 3.2, H - 0.2, -2.4, lid, 24);
        this.scene.add(lid);
        this.lid = lid;
        this.lidH = H;

        // Serigrafia e etiquetas: textura desenhada em canvas para o topo de cada placa
        const top = (w, h, d, base, tex, parent, x, y, z, rough = 0.5) => {
            const side = this.mat(base, rough);
            return this.box(w, h, d, [side, side, this.mat(0xffffff, rough, 0, { map: tex }), side, side, side], x, y, z, parent);
        };
        const gold = this.mat(0xd4af37, 0.3, 0.9);
        const smd = [this.mat(0xb08a5a, 0.5), this.mat(0x2a2a2a, 0.5), this.mat(0xd9d9d9, 0.4, 0.6)];
        const sprinkle = (parent, n, x0, x1, z0, z1, y, seed) => {
            let r = seed;
            const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
            for (let i = 0; i < n; i++) this.box(0.12 + rnd() * 0.08, 0.06, 0.07 + rnd() * 0.05, smd[i % 3], x0 + rnd() * (x1 - x0), y, z0 + rnd() * (z1 - z0), parent).castShadow = false;
        };
        // Barra de pinos: plástico preto contínuo, pinos para baixo e pontas douradas por cima
        const header = (parent, n, x0, step, z, y) => {
            this.box(n * step, 0.25, 0.25, black, x0 + (n - 1) * step / 2, y, z, parent);
            for (let i = 0; i < n; i++) { this.box(0.06, 0.7, 0.06, pin, x0 + i * step, y - 0.3, z, parent); this.box(0.06, 0.12, 0.06, gold, x0 + i * step, y + 0.18, z, parent); }
        };

        // 1. ESP32 DevKit C de 38 pinos, sobre espaçadores no fundo da caixa
        const esp = new THREE.Group();
        const espTex = this.tex(1100, 560, (g, w, h) => {
            g.fillStyle = '#16181b'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#2b2f35'; g.lineWidth = 3;
            for (let i = 0; i < 40; i++) { g.beginPath(); const y = 120 + (i * 37) % 320; g.moveTo(140 + (i * 53) % 500, y); g.lineTo(200 + (i * 71) % 520, y + ((i % 3) - 1) * 30); g.stroke(); }
            g.fillStyle = '#e8e8e8'; g.font = '600 22px monospace'; g.textAlign = 'center';
            const a = ['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13', 'D2', 'D3', 'CMD', '5V'];
            const b = ['GND', '23', '22', 'TX', 'RX', '21', 'GND', '19', '18', '5', '17', '16', '4', '0', '2', '15', 'D1', 'D0', 'CLK'];
            a.forEach((t, i) => g.fillText(t, 50 + i * 54, h - 56));
            b.forEach((t, i) => g.fillText(t, 50 + i * 54, 74));
            g.font = '700 30px sans-serif'; g.fillText('ESP32-DevKitC', 300, 300);
            g.fillStyle = '#c9a23a'; for (let i = 0; i < 19; i++) { g.beginPath(); g.arc(50 + i * 54, h - 22, 13, 0, 7); g.fill(); g.beginPath(); g.arc(50 + i * 54, 22, 13, 0, 7); g.fill(); }
        });
        top(5.5, 0.16, 2.8, 0x16181b, espTex, esp, 0, 0.5, 0);
        // Módulo ESP-WROOM-32: placa própria, blindagem metálica gravada e antena de trilha na ponta
        const wroomTex = this.tex(560, 420, (g, w, h) => {
            g.fillStyle = '#1b1d20'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#c9a23a'; g.lineWidth = 12; g.beginPath(); g.moveTo(40, 60);
            for (let k = 0; k < 6; k++) { g.lineTo(40 + k * 80, k % 2 ? 60 : 360); g.lineTo(80 + k * 80, k % 2 ? 60 : 360); }
            g.stroke();
        });
        top(1.0, 0.08, 1.8, 0x1b1d20, wroomTex, esp, 2.3, 0.62, 0);
        const shieldTex = this.tex(560, 500, (g, w, h) => {
            const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d7dade'); gr.addColorStop(1, '#a9aeb4'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
            g.fillStyle = '#5c6168'; g.font = '700 46px sans-serif'; g.textAlign = 'center';
            g.fillText('ESP-WROOM-32', w / 2, 170); g.font = '500 30px monospace'; g.fillText('Wi-Fi · BT · 4 MB', w / 2, 240);
            g.strokeStyle = '#8d939a'; g.lineWidth = 4; g.strokeRect(30, 300, 120, 120);
            for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i * 3 + j * 5) % 4) g.fillRect(40 + i * 15, 310 + j * 15, 12, 12);
        });
        top(1.8, 0.3, 1.6, 0xb9bec4, shieldTex, esp, 0.85, 0.75, 0, 0.25).material[0].metalness = 0.9;
        this.box(0.75, 0.3, 0.8, this.mat(0xa7abb1, 0.3, 0.8), -2.65, 0.73, 0, esp);                       // micro USB
        this.box(0.08, 0.22, 0.6, black, -3.0, 0.73, 0, esp);
        this.box(0.6, 0.18, 0.35, black, -1.35, 0.66, 0.55, esp); this.box(0.3, 0.2, 0.4, smd[2], -1.35, 0.66, 0.85, esp);   // regulador AMS1117
        this.box(0.5, 0.1, 0.5, black, -1.35, 0.63, -0.45, esp);                                               // conversor USB-serial
        [[-2.05, 0.85], [-2.05, -0.85]].forEach(([x, z]) => { this.box(0.45, 0.16, 0.35, this.mat(0xd9dde2, 0.4, 0.6), x, 0.66, z, esp); this.cyl(0.1, 0.12, black, x, 0.78, z, esp, 12); });   // EN e BOOT
        this.cyl(0.14, 0.1, gold, 2.5, 0.72, -0.6, esp, 12);                                                    // conector U.FL
        sprinkle(esp, 26, -1.9, -0.2, -0.95, 0.95, 0.62, 7);
        this.box(0.16, 0.08, 0.1, this.mat(0xff3b30, 0.4, 0, { emissive: 0xff2a1a, emissiveIntensity: 1.6 }), -1.8, 0.62, -1.0, esp);
        this.box(0.16, 0.08, 0.1, this.mat(0x30d158, 0.4, 0, { emissive: 0x20c050, emissiveIntensity: 1.6 }), -1.5, 0.62, -1.0, esp);
        header(esp, 19, -2.43, 0.27, 1.25, 0.3); header(esp, 19, -2.43, 0.27, -1.25, 0.3);
        [[-2.4, 1.0], [2.4, 1.0], [-2.4, -1.0], [2.4, -1.0]].forEach(([x, z]) => this.cyl(0.14, 0.42, brass, x, 0.21, z, esp, 6));   // espaçadores
        this.addPart(esp, [-1.6, T, -1.6], [-11, 9, 6], 'ESP32', 1.4, {
            type: 'MICROCONTROLADOR', name: 'ESP32 DevKit C · 38 pinos',
            fn: 'Lê os sensores e publica cada ocorrência por MQTT.',
            kv: [['Módulo', 'ESP-WROOM-32 · Wi-Fi 2,4 GHz']]
        });

        // 2. Antena Wi-Fi externa: conector SMA na lateral esquerda, junta articulada e haste emborrachada
        const ant = new THREE.Group();
        const rubber = this.mat(0x15171a, 0.55, 0.05);
        const sma = this.cyl(0.42, 0.35, chrome, -0.2, 0, 0, ant, 6); sma.rotation.z = Math.PI / 2;
        const thread = this.cyl(0.3, 0.6, this.mat(0xe3c46a, 0.25, 1), -0.65, 0, 0, ant, 18); thread.rotation.z = Math.PI / 2;
        for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 18), thread.material); r.rotation.y = Math.PI / 2; r.position.set(-0.42 - k * 0.15, 0, 0); ant.add(r); }
        const base = this.cyl(0.36, 0.9, rubber, -1.35, 0, 0, ant, 18); base.rotation.z = Math.PI / 2;
        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), rubber); knuckle.position.set(-1.9, 0, 0); knuckle.castShadow = true; ant.add(knuckle);
        const dir = new THREE.Vector3(-0.75, 1, -0.3).normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const piece = (geo, along) => { const m = new THREE.Mesh(geo, rubber); m.quaternion.setFromUnitVectors(up, dir); m.position.set(-1.9, 0, 0).addScaledVector(dir, along); m.castShadow = true; ant.add(m); return m; };
        piece(new THREE.CylinderGeometry(0.3, 0.38, 1.2, 20), 0.6);
        for (let k = 0; k < 5; k++) piece(new THREE.TorusGeometry(0.33, 0.04, 6, 20), 1.4 + k * 0.28).rotateX(Math.PI / 2);
        piece(new THREE.CylinderGeometry(0.24, 0.32, 8.6, 20), 5.5);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 10), rubber); tip.position.set(-1.9, 0, 0).addScaledVector(dir, 9.8); ant.add(tip);
        this.addPart(ant, [-W / 2, 4.2, 0.4], [-W / 2 - 3, 6, -1], 'ANTENA', 4.2, {
            type: 'COMUNICAÇÃO', name: 'Antena Wi-Fi externa',
            fn: 'Leva o sinal do ESP32 para fora da caixa de MDF.',
            kv: [['Conexão', 'U.FL na placa · SMA na caixa']], look: [-5, 6.5, -2], r: 44
        });

        // 3. TF-Luna preso no fundo: corpo preto com abas de fixação, duas janelas ópticas para o piso e cabo de 4 vias
        const tf = new THREE.Group();
        const tfTex = this.tex(700, 420, (g, w, h) => {
            g.fillStyle = '#202328'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#e8e8e8'; g.font = '700 64px sans-serif'; g.textAlign = 'center'; g.fillText('TF-Luna', w / 2, 190);
            g.font = '500 30px monospace'; g.fillStyle = '#9aa0a6'; g.fillText('LiDAR · 0,2–8 m · 5 V', w / 2, 250);
            g.strokeStyle = '#3a3e44'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40);
        });
        top(3.5, 1.35, 2.1, 0x23272d, tfTex, tf, 0, 0.9, 0, 0.45);
        [-1, 1].forEach((s) => { const ear = this.box(0.5, 0.12, 2.1, this.mat(0x23272d, 0.45), s * 2.0, 0.28, 0, tf); this.cyl(0.13, 0.14, hole, s * 2.05, 0.28, 0, tf, 14); });
        const lens = this.mat(0x0b0d10, 0.05, 0.7);
        const ring = this.mat(0x3a3f46, 0.35, 0.6);
        [[-0.75, 0x0b0d10], [0.75, 0x2a1414]].forEach(([x, c]) => {
            this.cyl(0.5, 0.12, ring, x, 0.22, 0, tf, 28);
            this.cyl(0.4, 0.14, this.mat(c, 0.05, 0.7), x, 0.16, 0, tf, 28);
        });
        // Feixe infravermelho, só ilustrativo
        const beam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
        beam.position.set(-0.75, -1.0, 0); tf.add(beam);
        this.box(0.7, 0.55, 1.0, this.mat(0xf2f2f2, 0.6), 2.0, 1.05, 0, tf);                                   // conector
        [0xe5484d, 0x111111, 0xf5a524, 0x4ea8ff].forEach((c, k) => { const w = this.cyl(0.06, 0.6, this.mat(c, 0.45), 2.45, 1.05, -0.3 + k * 0.2, tf, 8); w.rotation.z = Math.PI / 2; });
        this.tfBeamOrigin = new THREE.Vector3(-0.75, 0, 0);
        this.tfGroup = tf;
        this.addPart(tf, [-1.4, 0, 2.6], [-1, 2.4, 14], 'TF-LUNA', 2.4, {
            type: 'SENSOR · SERIAL UART', name: 'TF-Luna · laser',
            fn: 'Mede a distância até o piso. Profundidade = distância − linha de base.',
            kv: [['UART', 'GPIO 17 e 16 · alcance 0,2 a 8 m']]
        });

        // 4. MPU-6050 (módulo HW-123), no fundo, ao lado do ESP32
        const imu = new THREE.Group();
        const imuTex = this.tex(640, 480, (g, w, h) => {
            g.fillStyle = '#1f4fa0'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#c9a23a'; [[60, 80], [w - 60, 80]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); });
            g.fillStyle = '#163a78'; [[60, 80], [w - 60, 80]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); });
            g.fillStyle = '#ffffff'; g.font = '600 26px monospace'; g.textAlign = 'center';
            ['VCC', 'GND', 'SCL', 'SDA', 'XDA', 'XCL', 'AD0', 'INT'].forEach((t, i) => g.fillText(t, 54 + i * 76, h - 70));
            g.font = '700 34px sans-serif'; g.fillText('HW-123', w / 2, 90); g.font = '500 24px monospace'; g.fillText('X →  Y ↑', w / 2 + 150, 250);
        });
        top(2.1, 0.12, 1.6, 0x1f4fa0, imuTex, imu, 0, 0.5, 0);
        const chipTex = this.tex(128, 128, (g, w) => { g.fillStyle = '#121417'; g.fillRect(0, 0, w, w); g.fillStyle = '#6b7078'; g.font = '600 22px monospace'; g.fillText('MPU', 28, 56); g.fillText('6050', 22, 86); g.beginPath(); g.arc(18, 18, 6, 0, 7); g.fill(); });
        top(0.45, 0.1, 0.45, 0x121417, chipTex, imu, -0.1, 0.61, -0.05);
        this.box(0.3, 0.12, 0.18, black, 0.6, 0.62, -0.2, imu);                                                // regulador
        this.box(0.08, 0.06, 0.06, this.mat(0x30d158, 0.4, 0, { emissive: 0x20c050, emissiveIntensity: 1.6 }), 0.7, 0.59, 0.15, imu);
        sprinkle(imu, 10, -0.8, 0.8, -0.5, 0.3, 0.59, 13);
        header(imu, 8, -0.95, 0.27, 0.62, 0.3);
        this.imuGroup = imu;
        this.addPart(imu, [2.6, T, 2.4], [10, 9, 6], 'MPU-6050', 1.4, {
            type: 'SENSOR · SERIAL I2C', name: 'MPU-6050 · acelerômetro',
            fn: 'Sente o impacto da roda e confirma a irregularidade.',
            kv: [['I2C', 'SDA 21 · SCL 22 · 0x68']]
        });

        // 5. Botão de calibração na tampa: aro serrilhado, capa vermelha abaulada, porca e terminais por baixo
        const btn = new THREE.Group();
        const bez = this.mat(0x1a1c1f, 0.45);
        this.cyl(0.85, 0.3, bez, 0, 0.15, 0, btn, 40);
        for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; this.box(0.06, 0.26, 0.1, bez, Math.cos(a) * 0.86, 0.15, Math.sin(a) * 0.86, btn).rotation.y = -a; }
        const red = this.mat(0xe02e1f, 0.3, 0, { emissive: 0x400800, emissiveIntensity: 0.4 });
        this.cyl(0.6, 0.45, red, 0, 0.5, 0, btn, 32);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 10, 0, Math.PI * 2, 0, 0.5), red); dome.position.y = 0.45; dome.scale.y = 0.6; btn.add(dome);
        this.cyl(0.58, 1.6, bez, 0, -0.8, 0, btn, 20);
        this.cyl(0.78, 0.28, chrome, 0, -0.62, 0, btn, 6);                                                     // porca
        [-0.3, 0.3].forEach((x) => { this.box(0.14, 0.6, 0.04, this.mat(0xd4af37, 0.3, 0.9), x, -1.85, 0, btn); this.cyl(0.05, 0.06, hole, x, -1.95, 0, btn, 8); });
        this.addPart(btn, [3.2, H, -2.4], [3.2, H + 11, -2.4], 'BOTÃO', 1.6, {
            type: 'ENTRADA', name: 'Botão de calibração',
            fn: 'Grava a linha de base do piso plano na memória do kit.',
            kv: [['Pino', 'GPIO 35 · filtro RC contra repique']]
        });

        // Parafusos do borne de alimentação
        [1.2, 2.0].forEach((z) => this.cyl(0.16, 0.12, chrome, W / 2 - 1.6, T + 1.05, z, shell, 14));

        // Jumpers dentro da caixa (somem na vista explodida)
        const colors = [0xe5484d, 0x111111, 0xf5a524, 0x4ea8ff, 0x9b6bff];
        const wire = (a, b, c, h = 1.6, dupont = true, r = 0.07) => {
            const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
            const M = A.clone().lerp(B, 0.5); M.y += h;
            const curve = new THREE.CatmullRomCurve3([A, A.clone().setY(A.y + h * 0.6), M, B.clone().setY(B.y + h * 0.6), B]);
            const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, transparent: true, opacity: 1 });
            const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 8, false), m);
            mesh.castShadow = true; this.scene.add(mesh);
            // Conectores Dupont nas duas pontas, do mesmo material para sumirem junto
            if (dupont) [A, B].forEach((P) => { const d = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), m); d.position.copy(P).sub(mesh.position); d.position.y += 0.2; mesh.add(d); });
            this.wires.push({ mesh, m });
            return mesh;
        };
        this.imuWire = wire([-0.6, T + 0.6, -0.4], [2.3, T + 0.6, 3.0], colors[4]);
        wire([-0.3, T + 0.6, -0.4], [2.6, T + 0.6, 3.0], colors[3]);
        wire([-2.4, T + 0.6, -0.4], [-1.4, T + 1.6, 2.6], colors[2], 1.2);
        wire([-2.1, T + 0.6, -0.4], [-1.0, T + 1.6, 2.6], colors[0], 1.2);
        wire([0.6, T + 0.6, -2.9], [3.2, H - 2.2, -2.4], colors[0], 1.4);
        wire([W / 2 - 2.0, T + 1.0, 1.6], [-3.6, T + 0.6, -2.9], colors[0], 2.2);
        wire([W / 2 - 2.0, T + 1.0, 1.4], [-3.4, T + 0.6, -2.9], colors[1], 2.0);
        // Cabo coaxial fino (pigtail) do conector U.FL da placa até o SMA da lateral
        wire([0.9, T + 0.75, -2.2], [-W / 2 + 0.6, 4.2, 0.4], 0x2a2c30, 2.4, false, 0.05);

        // O motor da Sprint 3 ainda anima os LEDs: materiais e luzes ficam fora da cena
        this.ledMats = [0, 1, 2].map(() => new THREE.MeshStandardMaterial());
        this.ledLights = [0, 1, 2].map(() => new THREE.PointLight(0xffffff, 0, 1));
        this.blueMat = new THREE.MeshStandardMaterial();
        this.blueLight = new THREE.PointLight(0xffffff, 0, 1);

