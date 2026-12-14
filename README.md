# RoadLab Mobile

An original **3D** offline driving sandbox for Android and iOS, built with Godot 4.

## Non-negotiable project rules
- **3D only:** the driving world, vehicles, wheels, suspension, collisions, camera and environments are three-dimensional. The HUD is a 2D overlay only.
- **Repository-only workflow:** project source, scripts, scenes, configuration and original game assets live in this GitHub repository. Changes are made directly here.
- **No external game services:** no multiplayer server, backend, cloud database, account system, analytics SDK or runtime network dependency.
- **Offline play:** gameplay and physics run locally on the device.
- **Original work:** no BeamNG.drive source code, proprietary assets, vehicle models, maps, branding or extracted content. RoadLab is an independent project in the vehicle-simulation genre.

## Current prototype
- Procedural 3D test ground, obstacles and vehicle geometry.
- A 3D rigid-body chassis with four raycast suspension points, spring/damper forces and basic tire grip.
- Rear-wheel drive, braking and steering forces.
- Follow camera, speed and body-damage HUD.
- Touch controls and desktop keyboard controls.
- Basic collision-triggered visual damage.

The suspension and damage systems are early prototypes. Damage is currently a visual approximation, not a soft-body deformation solver. The project has not yet been validated in the Godot editor or on physical phones.

## Project structure
- `project.godot` — engine/project configuration.
- `main.tscn` — 3D entry scene.
- `scripts/main.gd` — procedural world, vehicle, physics, camera and HUD.

## Build and run
Open this repository folder in Godot 4.3 or newer and run `main.tscn`. Godot is the engine required to build/run the project; the game itself does not require an online service. Android/iOS export templates and platform signing are needed to produce installable mobile builds.

## Roadmap
1. Validate and tune suspension, grip and mobile controls.
2. Add more convincing deformation and detachable parts using original implementation.
3. Add more original 3D vehicles and environments.
4. Optimize rendering and physics for a range of phones.
5. Produce and test Android and iOS builds.
