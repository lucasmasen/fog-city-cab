# car physics in c++

Why c++: the car step runs every frame, and c++ compiled to wasm is fast and gives the same numbers on every machine (deterministic).
Built with plain `clang --target=wasm32` (no emscripten, no libc): run `./build.sh`. `node test.mjs` checks the wasm against the js formula.
Lives here so far: the lateral grip rate (`lat_rate`), the damped spring step used for body pitch, roll and ride height (`spring_v`), and braking weight transfer (`wt_grip`: hard braking lightens the rear tyres, softer tunes transfer more). The game loads `car.wasm` and uses the js copies (`latRateJS`, `springVJS`, `wtGripJS`) if loading fails.
Also: the drift slip rate (`slip_rate`) and drift payout (`drift_pay`), with js copies `slipRateJS` and `driftPayJS`.

Also: the tuning shop sliders. `tune_fx` turns the sliders (final drive, camber, stiffness, ride height, dampers, tyre pressure, wing) into the driving coefficients the physics reads (pull, drag, grip, roll, bump harshness, ride height, damping, spring rate). JS copy: `tuneCoefJS`.
Next: the tuning shop values.
