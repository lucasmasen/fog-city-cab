# car physics in c++

Why c++: the car step runs every frame, and c++ compiled to wasm is fast and gives the same numbers on every machine (deterministic).
Built with plain `clang --target=wasm32` (no emscripten, no libc): run `./build.sh`. `node test.mjs` checks the wasm against the js formula.
So far only the lateral grip rate (`lat_rate`) lives here. The game loads `car.wasm` and uses the js copy (`latRateJS`) if loading fails.
Next: weight transfer, suspension and drift, fed by the tuning shop values.
