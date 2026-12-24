"""Export the traffic sign detector's ONNX weights for the in-browser convolution engine.

The detector in https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml is a chain of 3x3
convolutions with SiLU activations (batch normalization is already folded into the exported weights)
and a 1x1 prediction head. This script checks that structure and writes:

    site/assets/models/traffic-cnn.bin   float32 little-endian weights and biases
    site/assets/models/traffic-cnn.json  layer shapes, strides and byte offsets

    python scripts/export-traffic-weights.py   # needs: pip install onnx numpy
"""
import hashlib
import json
from pathlib import Path

import numpy as np
import onnx
from onnx import numpy_helper

MODELS = Path(__file__).resolve().parents[1] / "site" / "assets" / "models"


def main():
    source = MODELS / "traffic.onnx"
    graph = onnx.load(source).graph
    weights = {item.name: numpy_helper.to_array(item).astype("<f4") for item in graph.initializer}
    nodes = list(graph.node)
    layers, chunks, offset = [], [], 0
    for index, node in enumerate(nodes):
        if node.op_type != "Conv":
            continue
        attributes = {a.name: onnx.helper.get_attribute_value(a) for a in node.attribute}
        kernel, bias = weights[node.input[1]], weights[node.input[2]]
        assert attributes.get("group", 1) == 1 and attributes.get("dilations", [1, 1]) == [1, 1]
        stride, = set(attributes["strides"])
        pad, = set(attributes["pads"])
        following = [n.op_type for n in nodes[index + 1:index + 3]]
        activation = "silu" if following == ["Sigmoid", "Mul"] else "none"
        layers.append({"out": int(kernel.shape[0]), "in": int(kernel.shape[1]), "kernel": int(kernel.shape[2]),
                       "stride": int(stride), "pad": int(pad), "activation": activation,
                       "weights": offset, "bias": offset + kernel.size * 4})
        chunks += [kernel.ravel(), bias.ravel()]
        offset += (kernel.size + bias.size) * 4
    ops = {node.op_type for node in nodes}
    assert ops <= {"Conv", "Sigmoid", "Mul"}, f"unsupported operators: {ops}"
    assert layers[-1]["activation"] == "none" and all(layer["activation"] == "silu" for layer in layers[:-1])
    data = np.concatenate(chunks).astype("<f4").tobytes()
    (MODELS / "traffic-cnn.bin").write_bytes(data)
    manifest = {"source": "traffic.onnx", "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
                "input": [3, 224, 384], "output": [layers[-1]["out"], 28, 48], "bytes": len(data), "layers": layers}
    (MODELS / "traffic-cnn.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"{len(layers)} layers, {len(data):,} bytes")


if __name__ == "__main__":
    main()
