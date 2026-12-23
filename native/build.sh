#!/bin/sh
# Use Zig 0.12 as a freestanding Clang/wasm-ld toolchain.
# Run from the repository root with ZIG pointing to the compiler if needed.
set -eu
obj=$(mktemp)
trap 'rm -f "$obj"' EXIT
build(){
 "${ZIG:-zig}" cc -target wasm32-freestanding -O3 -mnontrapping-fptoint -ffp-contract=off -nostdlib -c "native/$1.c" -o "$obj"
 "${ZIG:-zig}" wasm-ld --no-entry --export-memory --export=__heap_base --strip-all "$obj" -o "dist/$2.wasm"
}
build render raster
build surface surface
