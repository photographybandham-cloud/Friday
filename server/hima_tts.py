import sys
from pathlib import Path

model_dir = Path(sys.argv[1])
output_path = sys.argv[2]

sys.path.insert(0, str(model_dir))

from hima_onnx import OnnxTTS

text = sys.stdin.read().strip()

if not text:
    raise ValueError("Speech text cannot be empty.")

tts = OnnxTTS(str(model_dir), precision="int8", threads=2)
audio = tts.say(text, voice="Bhavana", seed=42)
tts.save(audio, output_path)

print("Hima Bhavana speech generated successfully.")
