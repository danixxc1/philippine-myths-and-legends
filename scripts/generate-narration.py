"""Generate story narration and word timings for the read-along reader.

Uses free Microsoft Edge neural voices through the `edge-tts` package
(pip install edge-tts). For each published story and language it writes:

  content/media/<slug>-<lang>.mp3      the narration audio
  content/timings/<slug>-<lang>.json   start/end seconds for every word token

Word tokens match the reader: each paragraph split on whitespace.

Usage:
  python scripts/generate-narration.py            # every story
  python scripts/generate-narration.py sun-and-moon lake-lanao
"""
import asyncio
import json
import re
import sys
import unicodedata
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
STORIES = ROOT / 'content' / 'stories'
MEDIA = ROOT / 'content' / 'media'
TIMINGS = ROOT / 'content' / 'timings'

VOICES = {
    'en': {'voice': 'en-US-EmmaMultilingualNeural', 'rate': '-8%', 'pitch': '+0Hz'},
    'fil': {'voice': 'fil-PH-BlessicaNeural', 'rate': '-6%', 'pitch': '+0Hz'},
}


def normalize(word: str) -> str:
    text = unicodedata.normalize('NFD', word.lower())
    text = ''.join(ch for ch in text if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', text)


def tokens_for(body):
    return [token for paragraph in body for token in paragraph.split()]


def align(tokens, boundaries):
    """Match each text token to the spoken word boundaries, in order."""
    keys = [normalize(token) for token in tokens]
    times = [None] * len(tokens)
    cursor = 0
    for start, end, spoken in boundaries:
        key = normalize(spoken)
        if not key:
            continue
        # Look a few tokens ahead so skipped or merged words do not derail the match.
        for index in range(cursor, min(cursor + 6, len(tokens))):
            token = keys[index]
            if token and (token == key or token.startswith(key) or key.startswith(token)):
                if times[index] is None:
                    times[index] = [start, end]
                else:
                    times[index][1] = end
                # A hyphenated token can be spoken as several boundaries.
                cursor = index if token != key and token.startswith(key) and len(token) > len(key) else index + 1
                break
    # Fill gaps (punctuation-only tokens or missed matches) from their neighbours.
    for index, value in enumerate(times):
        if value is not None:
            continue
        previous = next((times[i] for i in range(index - 1, -1, -1) if times[i]), None)
        following = next((times[i] for i in range(index + 1, len(times)) if times[i]), None)
        start = previous[1] if previous else (following[0] if following else 0)
        end = following[0] if following else start + .2
        times[index] = [start, max(start, end)]
    return [[round(start, 3), round(end, 3)] for start, end in times]


async def narrate(story, lang):
    content = story[lang]
    settings = VOICES[lang]
    text = '\n\n'.join(content['body'])
    communicate = edge_tts.Communicate(text, settings['voice'], rate=settings['rate'], pitch=settings['pitch'], boundary='WordBoundary')
    audio = bytearray()
    boundaries = []
    async for chunk in communicate.stream():
        if chunk['type'] == 'audio':
            audio.extend(chunk['data'])
        elif chunk['type'] == 'WordBoundary':
            start = chunk['offset'] / 1e7
            boundaries.append((start, start + chunk['duration'] / 1e7, chunk['text']))
    tokens = tokens_for(content['body'])
    timings = align(tokens, boundaries)
    matched = sum(1 for token in tokens if normalize(token))
    (MEDIA / content['audio']).write_bytes(bytes(audio))
    out = TIMINGS / f"{Path(content['audio']).stem}.json"
    out.write_text(json.dumps({'voice': settings['voice'], 'words': timings}, separators=(',', ':')), encoding='utf-8')
    print(f"{story['slug']} {lang}: {len(tokens)} words, {len(boundaries)} spoken, {len(audio) // 1024} KB")
    return matched


async def main(slugs):
    TIMINGS.mkdir(parents=True, exist_ok=True)
    for path in sorted(STORIES.glob('*.json')):
        story = json.loads(path.read_text(encoding='utf-8'))
        if not story.get('published') or (slugs and story['slug'] not in slugs):
            continue
        for lang in ('en', 'fil'):
            for attempt in range(3):
                try:
                    await narrate(story, lang)
                    break
                except Exception as error:  # Network hiccups: retry a couple of times.
                    print(f"retry {story['slug']} {lang}: {error}")
                    await asyncio.sleep(2 + attempt * 3)


if __name__ == '__main__':
    asyncio.run(main(set(sys.argv[1:])))
