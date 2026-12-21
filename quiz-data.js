/* =========================================================
   Spot the Sensor: question bank
   ---------------------------------------------------------
   To use your own questions, edit or replace the list below.
   Each question needs:
     t : what the robot is doing (the question)
     r : what the robot actually receives (shown as a signal)
     a : the correct answer
     o : three wrong answers
     e : explanation shown after answering
     s : where it comes from (e.g. a slide number), optional
   The order of questions and options is shuffled every round.
   Slide numbers refer to CSC4702 Chapter 2: Sensors.
   ========================================================= */
const QUIZ = [
  { t: 'A robot car turns towards a torch shone on its left side.',
    r: 'Resistance: 4.7 kΩ → 1.2 kΩ (current rises)',
    a: 'Light sensor (photoresistor)', o: ['Sound sensor', 'Temperature sensor', 'Tilt sensor'],
    e: 'A photoresistor lowers its resistance when more light falls on it, so more current flows.', s: 'Slide 12' },

  { t: 'A solar-powered robot turns sunlight straight into electrical energy.',
    r: 'Output: 0 V → 5.8 V in bright sun',
    a: 'Photovoltaic cell', o: ['Photoresistor', 'Thermistor', 'Microphone'],
    e: 'Photovoltaic cells change solar radiation into electrical energy, which is why they are used in solar robots. A photoresistor only changes its resistance.', s: 'Slide 12' },

  { t: 'A robot stops and waits when you clap twice.',
    r: 'Electrical signal: spike … spike',
    a: 'Sound sensor', o: ['Light sensor', 'Tactile sensor', 'IMU'],
    e: 'A sound sensor detects sound and converts it into an electrical signal, so a robot can respond to specific sounds.', s: 'Slide 13' },

  { t: 'A gripper holds an egg firmly without crushing it.',
    r: 'Force: 0.4 N (limit 0.5 N)',
    a: 'Tactile / pressure sensor', o: ['Ultrasonic distance sensor', 'Light sensor', 'GPS'],
    e: 'Tactile and pressure sensors measure applied force and help stop a gripper crushing fragile objects.', s: 'Slides 14, 19' },

  { t: 'A robot finds edges and objects in a grid of pixels and works out where they are.',
    r: 'Pixel matrix 640×480 → object at (X, Y, Z)',
    a: 'Vision (camera / LiDAR)', o: ['Sound sensor', 'Tilt sensor', 'Temperature sensor'],
    e: 'Light becomes a pixel matrix (2D) or a point cloud (3D), then software finds edges, objects and position.', s: 'Slide 15' },

  { t: 'A motor is overheating, so the robot switches on a fan.',
    r: 'if (sensorValue > 750) turn_on_fan()',
    a: 'Temperature sensor', o: ['Light sensor', 'Proximity sensor', 'IMU'],
    e: 'A thermistor changes its electrical property with temperature, giving a voltage or resistance signal.', s: 'Slide 16' },

  { t: 'A robot vacuum notices a chair leg just ahead and steers around it without touching it.',
    r: 'Object detected: yes (no contact)',
    a: 'Proximity sensor', o: ['Tactile sensor', 'Temperature sensor', 'Tilt sensor'],
    e: 'A proximity sensor detects nearby objects without physical contact, for safety and navigation. A tactile sensor would need to touch it first.', s: 'Slide 17' },

  { t: 'A robot stops 5 cm before a wall by timing an echo.',
    r: 'Echo time: 0.29 ms',
    a: 'Ultrasonic distance sensor', o: ['Light sensor', 'Tactile sensor', 'GPS'],
    e: 'An ultrasonic sensor sends a sound wave and times the echo (time of flight) to calculate distance: 343 × 0.00029 ÷ 2 ≈ 5 cm.', s: 'Slide 18' },

  { t: 'A delivery robot crossing an open field needs a position that does not drift over long distances.',
    r: 'Lat 2.9990°, Lon 101.7070° (±2 m)',
    a: 'GPS / GNSS', o: ['IMU on its own', 'Tilt sensor', 'Sound sensor'],
    e: 'GPS is an external aiding sensor that gives an absolute, non-drifting position, which is critical for long-range navigation.', s: 'Slide 20' },

  { t: 'A drone loses GPS and must work out how it has moved since its last known position.',
    r: 'Acceleration + rotation rate',
    a: 'IMU', o: ['GPS', 'Light sensor', 'Proximity sensor'],
    e: 'The IMU (accelerometers, gyroscopes, sometimes magnetometers) does relative localization, or dead reckoning.', s: 'Slide 21' },

  { t: 'Which of these is an internal (proprioceptive) sensor, measuring the robot itself rather than the world?',
    r: 'Measures: the robot’s own motion',
    a: 'IMU', o: ['Camera', 'Microphone', 'Proximity sensor'],
    e: 'Proprioceptive sensors monitor the robot’s own condition. The IMU and tilt sensor are internal; cameras, microphones and proximity sensors look outwards.', s: 'Slides 8, 11' },

  { t: 'A robot checks whether it is standing on a slope.',
    r: 'Pitch: 12°, Roll: 1°',
    a: 'Tilt sensor', o: ['Ultrasonic distance sensor', 'Sound sensor', 'GPS'],
    e: 'A tilt sensor uses an accelerometer to sense the direction of gravity, giving pitch and roll.', s: 'Slide 22' },

  { t: 'A warehouse robot merges IMU, GPS and LiDAR into one better estimate of its position.',
    r: 'IMU + GPS + LiDAR → one pose',
    a: 'Sensor fusion', o: ['Tilt sensor', 'Light sensor', 'Tactile sensor'],
    e: 'Sensor fusion combines several sensors into a single, more accurate estimate, using fast IMU data while correcting its drift with GPS or LiDAR. Often done with Kalman or particle filters.', s: 'Slide 23' }
];
