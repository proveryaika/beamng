# RoadLab Mobile

An original, offline-first mobile driving sandbox prototype built with Godot 4.

## Current prototype
- Procedurally generated test ground and a simple vehicle.
- Local rigid-body driving physics (no game server or account required).
- Touch controls for throttle, brake, and steering, plus keyboard controls for desktop testing.
- Follow camera and a minimal speed display.

This is a foundation, not a 1:1 recreation of BeamNG.drive. It uses original code and placeholder geometry; no BeamNG code, assets, vehicle models, maps, or branding are included.

## Run
1. Install Godot 4.3 or newer.
2. Import this folder as a project (open `project.godot`).
3. Press Play.

## Mobile export
In Godot, install the export templates and configure Android/iOS export presets. The project is designed to run locally; no server is required.

## Roadmap
1. Stable vehicle handling and suspension.
2. Damage deformation and detachable parts.
3. Multiple original vehicles and test environments.
4. Mobile performance and device-specific touch layout.
