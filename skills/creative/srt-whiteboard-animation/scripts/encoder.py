"""Stream BGR frames to one FFmpeg process without an intermediate movie."""

import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path


class FrameWriter:
    def __init__(self, pipe):
        self.pipe = pipe

    def write(self, frame):
        self.pipe.write(memoryview(frame))


@contextmanager
def encode(binary, output, width, height, fps):
    if output.exists():
        raise FileExistsError(output)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        part = Path(tmp) / "scene.mp4"
        cmd = [
            binary,
            "-nostdin",
            "-loglevel",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-s",
            f"{width}x{height}",
            "-r",
            str(fps),
            "-i",
            "pipe:0",
            "-c:v",
            "libx264",
            "-threads",
            "2",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "20",
            "-movflags",
            "+faststart",
            part,
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            assert proc.stdin is not None
            with proc.stdin as pipe:
                yield FrameWriter(pipe)
        if proc.returncode:
            raise subprocess.CalledProcessError(proc.returncode, cmd)
        part.rename(output)
