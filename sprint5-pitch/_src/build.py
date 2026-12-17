# Builds sprint5-pitch/index.html: Sprint 3 head+engine with the pitch body
import pathlib
root = pathlib.Path(__file__).resolve().parents[2]
src = root/'sprint5-pitch/_src'
L = (root/'sprint3-slides/index.html').read_text(encoding='utf-8').split('\n')
st = max(i for i,l in enumerate(L) if l == '</style>')
sc = next(i for i,l in enumerate(L) if l == '<script>')
head = '\n'.join(L[:st])
head = head.replace('<title>InfraMap · Sprint Review 3</title>', '<title>InfraMap · Pitch · Sprint Review 5</title>')
head = head.replace('<style>', '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;450;500;600&display=swap" rel="stylesheet">\n<style>', 1)
body = (src/'v2-body.html').read_text(encoding='utf-8')
tail = '\n'.join(L[sc:])

def swap(text, start, end, new, keep_end=True):
    """Replace text from the start marker up to the end marker (the end marker is kept when keep_end)."""
    i = text.index(start); j = text.index(end, i)
    assert text.count(start) == 1, start
    return text[:i] + new + (text[j:] if keep_end else text[j + len(end):])

# The bench of Sprint 3 (protoboard, LEDs, LCD) becomes the final kit: MDF box with ESP32, antenna,
# TF-Luna, MPU-6050 and the calibration button, all modelled in kit_scene.js
tail = swap(tail, '        // Protoboard (fica parada, as peças saem dela)',
            '        // Faixa de pavimento (só no modo "work")',
            (src/'kit_scene.js').read_text(encoding='utf-8'))

# Shared materials were converted to linear once per mesh: convert each material only once
old = "        this.scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!m.map) lin(m.color); lin(m.emissive); }); if (o.isLight) lin(o.color); });"
assert tail.count(old) == 1
tail = tail.replace(old, "        const seen = new Set();\n        this.scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (seen.has(m)) return; seen.add(m); if (!m.map) lin(m.color); lin(m.emissive); }); if (o.isLight) lin(o.color); });")

# Camera of the parts view: three-quarter view of the box, the lid lifts while the parts come out
CAM = """        // Tampa sobe junto com a vista explodida
        if (this.lid) this.lid.position.y = e * 7;
        // Câmera em três quartos: gira devagar em volta da caixa e recua quando ela abre
        const tgt = new THREE.Vector3(-1, 3.5 + e * 9, e * 3);
        if (!this.camTgt) this.camTgt = tgt.clone();
        this.camTgt.lerp(tgt, 0.06);
        const R = fi >= 0 ? (this.parts[fi].info.r || 26) : 56 + e * 14;
        this.camR = this.camR ? this.camR + (R - this.camR) * 0.04 : R;
        this.orbit(-0.5 + Math.sin(t * 0.15) * 0.32, 0.5 + e * 0.06, this.camR, this.camTgt);
        this.camera.setViewOffset(1920, 1080, 380, -20, 1920, 1080); // kit à esquerda da lista
"""
tail = swap(tail, '        // Câmera: gira devagar e chega perto da peça em foco',
            "this.camera.setViewOffset(1920, 1080, 380, -40, 1920, 1080); // protótipo à esquerda da lista\n", CAM, keep_end=False)

# After the box opens, each part is highlighted in turn: in the 3D (scale and tag) and in the list
old = "        const fi = -1;"
assert tail.count(old) == 1
tail = tail.replace(old, "        const fi = t > 7 ? Math.floor((t - 7) / 3.5) % this.parts.length : -1;")
old = """            const s = i === fi ? 1 + 0.08 * Math.min(1, (t - 6 - fi * 4) * 3) : 1;
            p.group.scale.setScalar(s);"""
assert tail.count(old) == 1
tail = tail.replace(old, """            p.sc = (p.sc || 1) + ((i === fi ? 1.25 : 1) - (p.sc || 1)) * 0.1;
            p.group.scale.setScalar(p.sc);""")
old = "        if (!this.camTgt) this.camTgt = tgt.clone();\n        this.camTgt.lerp(tgt, 0.06);"
assert tail.count(old) == 1
tail = tail.replace(old, """        if (fi >= 0) tgt.lerp(this.parts[fi].group.position.clone().add(new THREE.Vector3(...(this.parts[fi].info.look || [0, 0, 0]))), 0.9);
        if (!this.camTgt) this.camTgt = tgt.clone();
        this.camTgt.lerp(tgt, 0.04);
        this.parts.forEach((p, k) => { if (p.el) p.el.classList.toggle('focus', k === fi); });
        const list = this.slide && this.slide.querySelector('#partList');
        if (list) { list.classList.toggle('cyc', fi >= 0); list.querySelectorAll('.pi').forEach((el, k) => el.classList.toggle('on', k === fi)); }""")

extra = "<script>document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();deck.go(+b.dataset.go-1)}));</script>\n</body>"
i = tail.rfind('</body>'); tail = tail[:i] + extra + tail[i+7:]
(root/'sprint5-pitch/index.html').write_text(head + '\n' + body + '\n' + tail, encoding='utf-8')
print('built')
