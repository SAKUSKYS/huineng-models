"""Encode the local training fixtures. Requires PyAV and Pillow on the authoring PC only."""
import json
from pathlib import Path
import sys

import av
from PIL import Image


def encode(folder):
    frames = json.loads((folder / "tracks.json").read_text("utf-8"))
    assert len(frames) == 144
    videos = Path("public/patrol")
    labels = Path("gateway/patrol")
    for dest in (videos, labels):
        dest.mkdir(parents=True, exist_ok=True)
    target = videos / (folder.name + ".mp4")
    tracks = {}
    with av.open(str(target), "w", options={"movflags": "+faststart"}) as output:
        stream = output.add_stream("libx264", rate=12)
        codec = stream.codec_context
        codec.width, codec.height = 960, 540
        codec.pix_fmt = "yuv420p"
        codec.thread_count = 3
        codec.options = {"crf": "24", "g": "36", "preset": "medium", "profile": "main"}
        for i, frame in enumerate(frames):
            with Image.open(folder / f"{i}.jpg") as picture:
                image = av.VideoFrame.from_image(picture)
                assert (image.width, image.height) == (960, 540)
                output.mux(stream.encode(image))
            for identity, bounds in frame.items():
                assert len(bounds) == 4
                x, y, w, h = bounds
                assert 0 < w <= 10000 and 0 < h <= 10000
                assert w <= 2 * x + 1 <= 20002 - w and h <= 2 * y + 1 <= 20002 - h
                tracks.setdefault(identity, [None] * 144)[i] = bounds
        output.mux(stream.encode())
    # Compact static tracks to a single sample. Units are 1/10000 of the image,
    # YOLO center-x, center-y, width and height. No model scores are invented.
    for key, boxes in tracks.items():
        if all(b == boxes[0] for b in boxes):
            tracks[key] = boxes[:1]
    with av.open(str(target)) as source:
        assert len(source.streams) == 1 and len(list(source.decode(video=0))) == 144
    meta = dict(fps=12, frames=144, width=960, height=540, tracks=tracks)
    (labels / (folder.name + ".json")).write_bytes((json.dumps(meta, separators=(",", ":")) + "\n").encode())
    print(folder.name, ", ".join(tracks), target.stat().st_size)


if __name__ == "__main__":
    root = Path(".qa/patrol-frames")
    for folder in sorted(root.iterdir()):
        if folder.is_dir() and (not sys.argv[1:] or folder.name in sys.argv[1:]):
            encode(folder)
