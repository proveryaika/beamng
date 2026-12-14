extends Node3D

# RoadLab: a small, fully local driving prototype.
# Physics and controls run on-device; there is no networking dependency.

const DRIVE_FORCE := 34.0
const BRAKE_FORCE := 48.0
const STEER_TORQUE := 15.0
const MAX_SPEED := 42.0

var car: RigidBody3D
var camera: Camera3D
var throttle := 0.0
var brake := 0.0
var steering := 0.0
var speed_label: Label

func _ready() -> void:
	_build_world()
	_build_vehicle()
	_build_camera()
	_build_hud()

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

	# Simple visual road strips give the prototype a visible test lane.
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

func _build_vehicle() -> void:
	car = RigidBody3D.new()
	car.name = "PlayerVehicle"
	car.position = Vector3(0.0, 1.2, 0.0)
	car.mass = 1150.0
	car.linear_damp = 0.18
	car.angular_damp = 2.8
	car.continuous_cd = true
	car.can_sleep = false
	car.center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	car.center_of_mass = Vector3(0.0, -0.38, 0.0)

	var body_mesh := MeshInstance3D.new()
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
			var wheel := MeshInstance3D.new()
			var cylinder := CylinderMesh.new()
			cylinder.top_radius = 0.39
			cylinder.bottom_radius = 0.39
			cylinder.height = 0.24
			wheel.mesh = cylinder
			wheel.material_override = tire_mat
			wheel.rotation_degrees.z = 90.0
			wheel.position = Vector3(x, -0.12, z)
			car.add_child(wheel)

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

	var hint := Label.new()
	hint.text = "WASD / arrows • touch controls"
	hint.position = Vector2(24.0, 58.0)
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

func _process(delta: float) -> void:
	if not is_instance_valid(car):
		return
	var desired := car.global_position + car.global_basis * Vector3(0.0, 4.4, 8.5)
	camera.global_position = camera.global_position.lerp(desired, min(delta * 4.0, 1.0))
	camera.look_at(car.global_position + Vector3.UP * 0.6, Vector3.UP)
	var kmh := car.linear_velocity.length() * 3.6
	speed_label.text = "%03d km/h" % int(kmh)

func _physics_process(_delta: float) -> void:
	var gas_input := maxf(throttle, 1.0 if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP) else 0.0)
	var brake_input := maxf(brake, 1.0 if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN) else 0.0)
	var steer_input := steering
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		steer_input = -1.0
	elif Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		steer_input = 1.0

	var forward := -car.global_basis.z
	var forward_speed := car.linear_velocity.dot(forward)
	if gas_input > 0.0 and absf(forward_speed) < MAX_SPEED:
		car.apply_central_force(forward * DRIVE_FORCE * car.mass * gas_input)
	if brake_input > 0.0:
		car.apply_central_force(-car.linear_velocity.normalized() * BRAKE_FORCE * car.mass * brake_input)
	if absf(forward_speed) > 1.0:
		var steer_strength := clampf(absf(forward_speed) / 9.0, 0.0, 1.0)
		var direction := 1.0 if forward_speed >= 0.0 else -1.0
		car.apply_torque(Vector3.UP * -steer_input * STEER_TORQUE * car.mass * 0.08 * steer_strength * direction)
