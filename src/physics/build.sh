#!/bin/sh
# builds car.wasm from car.cpp with clang's wasm32 target (needs clang and wasm-ld, no emscripten)
cd "$(dirname "$0")" && clang++ --target=wasm32 -O2 -nostdlib -fno-exceptions -fno-rtti -Wl,--no-entry -Wl,--export-all -o car.wasm car.cpp && echo built car.wasm
