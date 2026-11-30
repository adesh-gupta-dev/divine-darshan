Place properly licensed, tradition-reviewed recordings here:
- `om-namah-shivaya.mp3`: clear authentic pronunciation of the invocation.
- `shiva-aarti.mp3`: a verified Shiva Aarti recording.
The UI checks availability and enables controls only when audio is present. No chant or song recording is bundled. Bell/water ambience is synthesized locally. Timed lyric rendering accepts `aarti-cues.json`, an array of objects with `start` and `end` in seconds and `text` containing verified Devanagari lyrics. The bundled array is intentionally empty. Prepare cues against the specific approved recording rather than assuming a universal recording or timing.


For the other shrines, use a separate folder named `ganesh`, `vishnu`, `lakshmi`, `durga`, `hanuman`, `krishna`, or `ram`. Each folder accepts:
- `mantra.mp3`
- `aarti.mp3`
- `aarti-cues.json` in the same start/end/text format.

The selected shrine only plays its own files. `/api/audio?deity=ganesh` (and the other IDs) reports recording availability and reads that shrine's cues; absent files leave playback disabled without failed media requests. No recordings for the new shrines are bundled.
