"""Record Python reference outputs that tests/demos.test.mjs compares with the in-browser models.

Run from the portfolio repository with a checkout of https://github.com/FarhanAli-98/medic:

    python scripts/make-demo-fixtures.py --medic ../medic

Requires the applied-ml requirements (numpy, Pillow, onnxruntime). It also writes the prepared detector input
(tests/fixtures/traffic-input.f32). Crop and energy parity is checked
against the examples stored in the model JSON files themselves, so they need no fixture.
"""
import argparse
import json
import sys
from pathlib import Path

from PIL import Image

SITE = Path(__file__).resolve().parents[1] / "site"
OUTPUT = Path(__file__).resolve().parents[1] / "tests" / "fixtures" / "demo-parity.json"
QUESTIONS = [
    "Where can I download my donation receipt?",
    "What does a pending bank transfer mean?",
    "How do I track a support request?",
    "How do I report suspicious account activity?",
    "How can I get a receipt for my donation?",
    "I have a request reference. How do I track its status?",
    "I noticed suspicious activity on my account. What should I do?",
    "My bank transfer is still pending. What should I check?",
    "Can you help with a transfer and a donation?",
    "What's the status?",
    "How do I tune a carburetor on a 1974 motorcycle?",
    "I was charged twice for one donation",
    "Can I cancel a scheduled donation?",
    "",
    "x" * 501,
]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--medic", type=Path, help="medic checkout; implies the two paths below")
    parser.add_argument("--applied-ml", type=Path, help="folder containing the ml_suite package")
    parser.add_argument("--support", type=Path, help="folder containing support.py and knowledge.json")
    args = parser.parse_args()
    applied = args.applied_ml or args.medic / "projects" / "applied-ml"
    support_dir = args.support or args.medic / "projects" / "support-assistant"
    sys.path[:0] = [str(applied), str(support_dir)]
    from ml_suite import fashion, traffic  # noqa: E402
    from support import SupportAssistant  # noqa: E402

    model = json.loads((SITE / "assets/models/fashion.json").read_text(encoding="utf-8"))
    items = list(model["items"])
    histories = [[items[0]], [items[5]], [items[0], items[1]], [items[10], items[20], items[30]],
                 [items[3], "not-in-catalog", items[3]], items[:14], []]
    fashion_cases = [{"history": history, "popularity_only": only, "expected": fashion.rank(model, history, popularity_only=only)}
                     for history in histories for only in (False, True)]

    assistant = SupportAssistant.from_file(support_dir / "knowledge.json")
    support_cases = []
    for question in QUESTIONS:
        answer = assistant.answer(question)
        support_cases.append({"question": question, "supported": answer.supported, "text": answer.text,
                              "sources": [source.id for source in answer.sources]})

    session = traffic.session(Path(SITE / "assets/models/traffic.onnx"))
    with Image.open(SITE / "assets/gallery/traffic-input.webp") as image:
        raw, = session.run(None, {"image": traffic.prepare(image)[None]})
        detections = traffic.detect(image, SITE / "assets/models/traffic.onnx", threshold=0.25)
    grid = raw[0]
    with Image.open(SITE / "assets/gallery/traffic-input.webp") as image:
        traffic.prepare(image).astype("<f4").tofile(OUTPUT.parent / "traffic-input.f32")
    traffic_case = {"shape": list(grid.shape), "prediction": [round(float(v), 7) for v in grid.ravel()],
                    "decoded": {str(t): traffic.decode(grid, t) for t in (0.25, 0.45)}, "detections": detections}

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({"fashion": fashion_cases, "support": support_cases, "traffic": traffic_case},
                                 ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(Path.cwd()) if OUTPUT.is_relative_to(Path.cwd()) else OUTPUT}")


if __name__ == "__main__":
    main()
