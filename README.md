# InfraMap · Pitch da Sprint Review 5

Pitch do InfraMap (Grupo Infra, Inteli, parceria com a Santos Brasil).

Publicado em: https://sprint5-pitch-santos-brasil.vercel.app

## Estrutura

- `sprint5-pitch/index.html`: o pitch pronto. Abra no navegador (use um servidor local, por exemplo `python -m http.server` dentro de `sprint5-pitch`).
- `sprint5-pitch/img/`: fotos dos integrantes, logos, tela do dashboard e foto do kit.
- `sprint5-pitch/_src/v2-body.html`: textos, layout e estilo dos slides do pitch.
- `sprint5-pitch/_src/kit_scene.js`: modelo 3D do kit (caixa de MDF, ESP32, antena, TF-Luna, MPU-6050 e botão).
- `sprint5-pitch/_src/build.py`: junta o motor de slides com o corpo do pitch e gera o `index.html`.
- `sprint5-pitch/estilos.html`: prévia de três estilos de fundo para o pitch.
- `sprint3-slides/index.html`: motor de slides e cena 3D da Sprint 3, usado pelo `build.py`.

## Como editar

1. Altere `sprint5-pitch/_src/v2-body.html` ou `sprint5-pitch/_src/kit_scene.js`.
2. Rode `python sprint5-pitch/_src/build.py` na raiz do repositório.
3. Abra `sprint5-pitch/index.html` para conferir.
