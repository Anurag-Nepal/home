# Rendered images

Blender scenes behind `public/keys` and `public/art`. Needs Python 3.11 and `pip install bpy`.

    python keys.py java:clay,redis:stone,kafka:slate 320 64   # name:color, size, samples
    python scenes.py everest 1600 72                          # everest, events, dish, otp, llm or hire

PNG files land in `out/`. Then `python webp.py` writes the WebP files into `public`.

Logos: Simple Icons (CC0), Devicon (MIT) for Java, MySQL and Docker, Phosphor (MIT) for the gear.
Lettering: Anek Latin (OFL). Logos are trademarks of their owners.
