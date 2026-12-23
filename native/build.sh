#!/bin/sh
# Clang and wasm-ld from LLVM 15 or later, or Zig 0.12 with ZIG set to it.
# Run from the repository root. Names after the command build only those.
set -eu
obj=$(mktemp)
trap 'rm -f "$obj"' EXIT
if [ -n "${ZIG:-}" ];then cc="$ZIG cc -target wasm32-freestanding";ld="$ZIG wasm-ld";else cc='clang --target=wasm32';ld=wasm-ld;fi
build(){
 $cc -O3 -mnontrapping-fptoint -ffp-contract=off -nostdlib -c "native/$1.c" -o "$obj"
 $ld --no-entry --export-memory --export=__heap_base --strip-all "$obj" -o "dist/$2.wasm"
}
[ $# -gt 0 ]||set -- render surface
for part;do case $part in render)build render raster;;surface)build surface surface;;esac;done
