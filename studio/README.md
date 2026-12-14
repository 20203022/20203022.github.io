# Showcase production files

These sources reproduce the original animated illustration and the concept film. Prebuilt versions live under `frontend/public/showcase`, so deploying the portfolio does not require a video renderer.

## Pelican

From the repository root run `node studio/pelican.mjs`. The generator writes a self-contained SVG with 48 sampled intervals per pedal cycle. The web player uses the SVG clock for pause, scrubbing and speed changes. The standalone download plays its own SMIL timeline.

## TONE 01

Run on Windows with Python 3.11, the Arial, Georgia and Courier New system fonts, and a GPU with OpenGL 3.3 support. In a virtual environment install `numpy pillow moderngl glcontext imageio-ffmpeg`.

- `python studio/render.py --proof` draws eight sample frames to a local contact sheet.
- `python studio/render.py` renders and encodes the film and poster. Allow time for 720 frames with five subpixel samples per pixel.
- `tone.frag` describes a fictional speaker and studio lighting using signed distance fields. `score.py` synthesizes the stereo score using a 96 BPM clock. No stock footage, sample tracks or downloaded 3D models are required.

## Skymail

The actual game lives under `frontend/src/showcase`. The illustrated card uses an SVG cover. All flight geometry is generated at runtime. Run `node --test flight.test.mjs` in `frontend` to simulate the course at 30, 60 and 120 frames per second and verify scoring, missed gates and boost behavior.
