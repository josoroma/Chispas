"""Pinta ilustraciones con FLUX.2 klein 4B en Apple Silicon (mflux / MLX).

Uso: .venv/bin/python ia/pinta.py trabajos.json
trabajos.json: { "modelo": "/ruta/a/FLUX.2-klein-4B", "trabajos": [ { "prompt", "semilla", "ancho", "alto",
                 "pasos", "referencias": ["a.png", ...], "salida": "x.png" }, ... ] }

Carga el modelo una sola vez por modo (con referencias / solo texto) y recorre los trabajos.
La misma semilla, el mismo prompt y las mismas referencias dan la misma imagen.
"""
import gc
import json
import sys
import time
from pathlib import Path

import tempfile

import mlx.core as mx
from PIL import Image
from mflux.models.common.config import ModelConfig
from mflux.models.flux2.variants import Flux2Klein, Flux2KleinEdit


fallas = []
LADO_REFERENCIA = 640  # px del lado mayor; más grande que esto y la GPU descarta el trabajo en un M3 Pro


def reduce(ruta, lado=LADO_REFERENCIA):
    """Devuelve una copia de la referencia en RGB sobre blanco y con el lado mayor acotado."""
    img = Image.open(ruta)
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        fondo = Image.new("RGBA", img.size, (255, 255, 255, 255))
        img = Image.alpha_composite(fondo, img)
    img = img.convert("RGB")
    k = lado / max(img.size)
    if k < 1:
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    tmp = Path(tempfile.mkdtemp(prefix="chispas-ref-")) / (Path(ruta).stem + ".png")
    img.save(tmp)
    return str(tmp)



def pinta(clase, modelo, trabajos, con_referencias):
    if not trabajos:
        return
    t0 = time.time()
    motor = clase(model_path=modelo, model_config=ModelConfig.flux2_klein_4b())
    print(f"[modelo cargado en {time.time() - t0:.0f} s: {clase.__name__}]", flush=True)
    for t in trabajos:
        salida = Path(t["salida"])
        if salida.exists() and not t.get("rehacer"):
            print(f"YA {salida} (ya existe; use --rehacer para pintarla de nuevo)", flush=True)
            continue
        extra = {"image_paths": [reduce(r, int(t.get("ladoReferencia", LADO_REFERENCIA))) for r in t["referencias"]]} if con_referencias else {}
        # Metal a veces descarta un trabajo de GPU; un segundo intento casi siempre pasa.
        for intento in (1, 2, 3):
            t1 = time.time()
            try:
                imagen = motor.generate_image(
                    seed=int(t["semilla"]),
                    prompt=t["prompt"],
                    num_inference_steps=int(t.get("pasos", 4)),
                    width=int(t.get("ancho", 1024)),
                    height=int(t.get("alto", 1024)),
                    **extra,
                )
                salida.parent.mkdir(parents=True, exist_ok=True)
                imagen.save(path=str(salida), overwrite=True)
                print(f"OK {salida} ({time.time() - t1:.0f} s, semilla {t['semilla']})", flush=True)
                break
            except RuntimeError as e:
                print(f"REINTENTO {salida.name}: {str(e)[:110]}", flush=True)
                mx.clear_cache()
                time.sleep(4)
        else:
            fallas.append(str(salida))
            print(f"FALLO {salida}", flush=True)
    del motor
    gc.collect()
    mx.clear_cache()


def main():
    datos = json.loads(Path(sys.argv[1]).read_text())
    modelo = datos["modelo"]
    trabajos = datos["trabajos"]
    con = [t for t in trabajos if t.get("referencias")]
    sin = [t for t in trabajos if not t.get("referencias")]
    pinta(Flux2KleinEdit, modelo, con, True)
    pinta(Flux2Klein, modelo, sin, False)
    if fallas:
        print(f"{len(fallas)} sin pintar: " + ", ".join(fallas), flush=True)
        sys.exit(2)


if __name__ == "__main__":
    main()
