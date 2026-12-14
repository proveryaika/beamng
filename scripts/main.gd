extends Node3D

# RoadLab: offline mobile driving sandbox.
# Four independent raycast suspension points provide spring, damper and tire forces.
# This is a lightweight arcade/simulation hybrid, not a full soft-body solver.

const ENGINE_FORCE := 9200.0
const BRAKE_FORCE := 12500.0
const MAX_SPEED := 48.0
const SUSPENSION_REST := 0.48
const SUSPENSION_TRAVEL := 0.62
const SPRING_STIFFNESS := 42000.0
const DAMPER_STIFFNESS := 5200.0
const LATERAL_GRIP := 7200.0
const MAX_DAMAGE := 100.0

var car: RigidBody3D
var camera: Camera3D
var throttle := 0.0
var brake := 0.0
var steering := 0.0
var speed_label: Label
var damage_label: Label
var body_mesh: MeshInstance3D
var wheel_meshes: Array[MeshInstance3D] = []
var wheel_offsets: Array[Vector3] = []
var wheel_lengths: Array[float] = [SUSPENSION_REST, SUSPENSION_REST, SUSPENSION_REST, SUSPENSION_REST]
var damage := 0.0
var impact_cooldown := 0.0

func _ready() -> void:
	_build_world()
	_build_vehicle()
	_build_camera()
	_build_hud()
	car.body_entered.connect(_on_vehicle_collision)

func _build_world() -> void:
	var world := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.72, 0.78, 0.88)
	environment.ambient_light_energy = 0.7
	world.environment = environment
	add_child(world)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48.0, -28.0, 0.0)
	sun.light_energy = 1.15
	add_child(sun)

	var ground := StaticBody3D.new()
	ground.name = "Ground"
	var ground_mesh := MeshInstance3D.new()
	var plane := BoxMesh.new()
	plane.size = Vector3(500.0, 1.0, 500.0)
	ground_mesh.mesh = plane
	var ground_mat := StandardMaterial3D.new()
	ground_mat.albedo_color = Color(0.19, 0.25, 0.20)
	ground_mat.roughness = 1.0
	ground_mesh.material_override = ground_mat
	ground.add_child(ground_mesh)
	var ground_collision := CollisionShape3D.new()
	var ground_shape := BoxShape3D.new()
	ground_shape.size = plane.size
	ground_collision.shape = ground_shape
	ground.add_child(ground_collision)
	ground.position.y = -0.5
	add_child(ground)

	# Test track markers and a few low obstacles to test suspension and crashes.
	for i in range(-4, 5):
		var marker := MeshInstance3D.new()
		var marker_mesh := BoxMesh.new()
		marker_mesh.size = Vector3(0.12, 0.025, 12.0)
		marker.mesh = marker_mesh
		var marker_mat := StandardMaterial3D.new()
		marker_mat.albedo_color = Color(0.85, 0.82, 0.66)
		marker.material_override = marker_mat
		marker.position = Vector3(float(i) * 3.5, 0.02, -10.0)
		add_child(marker)

	_add_obstacle(Vector3(4.0, 0.65, -17.0), Vector3(1.3, 1.3, 1.3))
	_add_obstacle(Vector3(-4.5, 0.45, -25.0), Vector3(2.0, 0.9, 1.0))

func _add_obstacle(pos: Vector3, dimensions: Vector3) -> void:
	var obstacle := StaticBody3D.new()
	obstacle.position = pos
	var mesh := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = dimensions
	mesh.mesh = box
	var material := StandardMaterial3D.new()
	material.albedo_color = Color(0.72, 0.25, 0.12)
	mesh.material_override = material
	obstacle.add_child(mesh)
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = dimensions
	collision.shape = shape
	obstacle.add_child(collision)
	add_child(obstacle)

func _build_vehicle() -> void:
	car = RigidBody3D.new()
	car.name = "PlayerVehicle"
	car.position = Vector3(0.0, 0.9, 0.0)
	car.mass = 1150.0
	car.linear_damp = 0.06
	car.angular_damp = 1.25
	car.continuous_cd = true
	car.contact_monitor = true
	car.max_contacts_reported = 8
	car.can_sleep = false
	car.center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	car.center_of_mass = Vector3(0.0, -0.42, 0.0)

	body_mesh = MeshInstance3D.new()
	var body_box := BoxMesh.new()
	body_box.size = Vector3(1.85, 0.62, 4.0)
	body_mesh.mesh = body_box
	var body_mat := StandardMaterial3D.new()
	body_mat.albedo_color = Color(0.12, 0.42, 0.78)
	body_mat.metallic = 0.35
	body_mat.roughness = 0.32
	body_mesh.material_override = body_mat
	body_mesh.position.y = 0.35
	car.add_child(body_mesh)

	var cabin := MeshInstance3D.new()
	var cabin_box := BoxMesh.new()
	cabin_box.size = Vector3(1.5, 0.62, 1.8)
	cabin.mesh = cabin_box
	var glass_mat := StandardMaterial3D.new()
	glass_mat.albedo_color = Color(0.10, 0.16, 0.21)
	glass_mat.metallic = 0.2
	glass_mat.roughness = 0.18
	cabin.material_override = glass_mat
	cabin.position = Vector3(0.0, 0.92, -0.25)
	car.add_child(cabin)

	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(1.82, 0.82, 3.9)
	collision.shape = shape
	collision.position.y = 0.42
	car.add_child(collision)

	var tire_mat := StandardMaterial3D.new()
	tire_mat.albedo_color = Color(0.035, 0.04, 0.045)
	tire_mat.roughness = 0.95
	for x in [-0.98, 0.98]:
		for z in [-1.28, 1.28]:
			var offset := Vector3(x, -0.12, z)
			wheel_offsets.append(offset)
			var wheel := MeshInstance3D.new()
			var cylinder := CylinderMesh.new()
			cylinder.top_radius = 0.39
			cylinder.bottom_radius = 0.39
			cylinder.height = 0.24
			wheel.mesh = cylinder
			wheel.material_override = tire_mat
			wheel.rotation_degrees.z = 90.0
			wheel.position = offset
			car.add_child(wheel)
			wheel_meshes.append(wheel)

	add_child(car)

func _build_camera() -> void:
	camera = Camera3D.new()
	camera.current = true
	camera.fov = 72.0
	add_child(camera)
	camera.global_position = Vector3(0.0, 5.0, 9.0)
	camera.look_at(car.global_position, Vector3.UP)

func _build_hud() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	speed_label = Label.new()
	speed_label.position = Vector2(24.0, 22.0)
	speed_label.add_theme_font_size_override("font_size", 28)
	speed_label.add_theme_color_override("font_color", Color.WHITE)
	layer.add_child(speed_label)

	damage_label = Label.new()
	damage_label.position = Vector2(24.0, 58.0)
	damage_label.add_theme_font_size_override("font_size", 18)
	damage_label.add_theme_color_override("font_color", Color(1.0, 0.78, 0.58))
	layer.add_child(damage_label)

	var hint := Label.new()
	hint.text = "WASD / arrows • touch controls"
	hint.position = Vector2(24.0, 86.0)
	hint.add_theme_font_size_override("font_size", 16)
	hint.add_theme_color_override("font_color", Color(0.9, 0.94, 1.0))
	layer.add_child(hint)

	_add_hold_button(layer, "◀", Vector2(28, -116), "steer_left")
	_add_hold_button(layer, "▶", Vector2(112, -116), "steer_right")
	_add_hold_button(layer, "BRAKE", Vector2(-226, -116), "brake")
	_add_hold_button(layer, "GAS", Vector2(-116, -116), "gas")

func _add_hold_button(layer: CanvasLayer, caption: String, offset: Vector2, action: String) -> void:
	var button := Button.new()
	button.text = caption
	button.custom_minimum_size = Vector2(92.0, 76.0)
	button.add_theme_font_size_override("font_size", 20)
	button.modulate = Color(1.0, 1.0, 1.0, 0.88)
	layer.add_child(button)
	button.set_anchors_preset(Control.PRESET_BOTTOM_LEFT if offset.x >= 0.0 else Control.PRESET_BOTTOM_RIGHT)
	button.position = offset
	button.button_down.connect(_set_action.bind(action, true))
	button.button_up.connect(_set_action.bind(action, false))

func _set_action(action: String, active: bool) -> void:
	var value := 1.0 if active else 0.0
	match action:
		"gas":
			throttle = value
		"brake":
			brake = value
		"steer_left":
			steering = -value if active else 0.0
		"steer_right":
			steering = value if active else 0.0

func _get_inputs() -> Array[float]:
	var gas_input := maxf(throttle, 1.0 if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP) else 0.0)
	var brake_input := maxf(brake, 1.0 if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN) else 0.0)
	var steer_input := steering
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		steer_input = -1.0
	elif Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		steer_input = 1.0
	return [gas_input, brake_input, steer_input]

func _physics_process(delta: float) -> void:
	if not is_instance_valid(car):
		return
	impact_cooldown = maxf(0.0, impact_cooldown - delta)
	var inputs := _get_inputs()
	_simulate_suspension_and_tires(inputs[0], inputs[1], inputs[2], delta)

func _simulate_suspension_and_tires(gas_input: float, brake_input: float, steer_input: float, delta: float) -> void:
	var space := get_world_3d().direct_space_state
	var forward_speed := car.linear_velocity.dot(-car.global_basis.z)
	for i in range(wheel_offsets.size()):
		var local_offset: Vector3 = wheel_offsets[i]
		var ray_start := car.global_transform * local_offset
		var ray_end := ray_start + Vector3.DOWN * (SUSPENSION_REST + SUSPENSION_TRAVEL + 0.39)
		var query := PhysicsRayQueryParameters3D.create(ray_start, ray_end)
		query.exclude = [car.get_rid()]
		var hit := space.intersect_ray(query)
		var wheel := wheel_meshes[i]
		var suspension_length := SUSPENSION_TRAVEL
		if not hit.is_empty():
			var hit_point: Vector3 = hit.position
			suspension_length = ray_start.distance_to(hit_point) - 0.39
			var compression := clampf(SUSPENSION_REST - suspension_length, 0.0, SUSPENSION_TRAVEL)
			var point_velocity := car.get_velocity_at_local_position(local_offset)
			var spring_force := maxf(0.0, compression * SPRING_STIFFNESS - point_velocity.y * DAMPER_STIFFNESS)
			car.apply_force(Vector3.UP * spring_force, local_offset)

			var steer_angle := steer_input * 0.48 if i < 2 else 0.0
			var wheel_basis := car.global_basis * Basis(Vector3.UP, steer_angle)
			var side_axis := wheel_basis.x
			var forward_axis := -wheel_basis.z
			var lateral_speed := point_velocity.dot(side_axis)
			var grip_scale := clampf(1.0 - absf(lateral_speed) / 18.0, 0.18, 1.0)
			car.apply_force(-side_axis * lateral_speed * LATERAL_GRIP * grip_scale, local_offset)

			if i >= 2 and gas_input > 0.0 and absf(forward_speed) < MAX_SPEED:
				car.apply_force(forward_axis * ENGINE_FORCE * gas_input * 0.5, local_offset)
			if brake_input > 0.0:
				var longitudinal_speed := point_velocity.dot(forward_axis)
				car.apply_force(-forward_axis * signf(longitudinal_speed) * BRAKE_FORCE * brake_input * 0.25, local_offset)

			wheel.position = local_offset + Vector3.DOWN * (SUSPENSION_REST - compression)
		else:
			wheel.position = local_offset + Vector3.DOWN * SUSPENSION_TRAVEL
		wheel.rotate_object_local(Vector3.RIGHT, forward_speed * delta / 0.39)
		wheel_lengths[i] = suspension_length

func _process(delta: float) -> void:
	if not is_instance_valid(car):
		return
	var desired := car.global_position + car.global_basis * Vector3(0.0, 4.4, 8.5)
	camera.global_position = camera.global_position.lerp(desired, minf(delta * 4.0, 1.0))
	camera.look_at(car.global_position + Vector3.UP * 0.6, Vector3.UP)
	var kmh := car.linear_velocity.length() * 3.6
	speed_label.text = "%03d km/h" % int(kmh)
	damage_label.text = "BODY DAMAGE  %d%%" % int(damage)

func _on_vehicle_collision(other: Node) -> void:
	if impact_cooldown > 0.0 or not other is PhysicsBody3D:
		return
	var impact_speed := car.linear_velocity.length()
	if impact_speed < 4.0:
		return
	impact_cooldown = 0.45
	var impact_damage := clampf((impact_speed - 3.0) * 1.15, 0.0, 28.0)
	damage = minf(MAX_DAMAGE, damage + impact_damage)
	_apply_visual_damage()

func _apply_visual_damage() -> void:
	var ratio := damage / MAX_DAMAGE
	body_mesh.scale = Vector3(1.0 - ratio * 0.12, 1.0 - ratio * 0.08, 1.0 - ratio * 0.10)
	var material := body_mesh.material_override as StandardMaterial3D
	if material:
		material.albedo_color = Color(0.12 + ratio * 0.28, 0.42 - ratio * 0.22, 0.78 - ratio * 0.48)
