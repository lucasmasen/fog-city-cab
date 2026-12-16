"""Generate varied passenger dialogue from templates and write riders.json (no network, no keys).

Run: python3 gen_riders.py   (build.py also runs it when riders.json is missing)
Output shape: { "hi": {pers: [...]}, "small": {pers: [...]}, "bye": {pers: {good, meh, bad}} }
The game merges these into its built-in line pools, so riders say far more than the handwritten lines.
"""
import itertools, json, os, random

HERE = os.path.dirname(os.path.abspath(__file__))

# each personality: openers, subjects they talk about, and how they sign off
VOICES = {
    'chatty': {
        'hi': ['oh hi! {thing}', 'hey driver, {thing}', 'good timing, {thing}'],
        'small': ['{q}', 'so, {q}', 'random thought: {q}'],
        'bye': {'good': ['{wow}, thanks for the lovely ride!', 'you are the best, {wow}'],
                'meh': ['well, {wow}. take care!', 'thanks, {wow}'],
                'bad': ['{wow}. i have notes, but bye', 'that was something. bye now']},
    },
    'quiet': {
        'hi': ['{thing}', 'hello. {thing}', 'hi. {thing}'],
        'small': ['{q}', '...{q}'],
        'bye': {'good': ['thank you.', 'good ride. thanks.'], 'meh': ['thanks.', 'okay.'], 'bad': ['...', 'bye.']},
    },
    'hurried': {
        'hi': ['{thing} please go fast', 'no time, {thing}', 'hi, {thing}. let us move!'],
        'small': ['{q} sorry, in a rush', 'can we talk later? {q}'],
        'bye': {'good': ['perfect timing, thank you!', 'you made it. thank you!'], 'meh': ['gotta run, thanks', 'thanks, bye'],
                'bad': ['i am so late now', 'that cost me time. bye']},
    },
    'tourist': {
        'hi': ['hello! {thing}', 'is this a normal cab? {thing}', 'excuse me, {thing}'],
        'small': ['{q}', 'in my guidebook it says {fact}. is that true?'],
        'bye': {'good': ['what a ride, i will remember this trip!', 'the best part of my holiday, thank you!'],
                'meh': ['thanks, i will find my way from here', 'thank you, the city is big!'],
                'bad': ['next time i will take the tram', 'i did not expect that. bye']},
    },
    'grumpy': {
        'hi': ['{thing}', 'hmph. {thing}', 'ugh. {thing}'],
        'small': ['{grump}', 'honestly, {grump}'],
        'bye': {'good': ['not bad. here.', 'hm. acceptable.'], 'meh': ['fine. bye.', 'whatever.'], 'bad': ['never again.', 'terrible. bye.']},
    },
    'cheery': {
        'hi': ['hi hi! {thing}', 'what a day! {thing}', 'hello! {thing}'],
        'small': ['{happy}', 'oh, {happy}'],
        'bye': {'good': ['that was a joy, thank you so much!', 'you are wonderful, have a great night!'],
                'meh': ['thanks, have a lovely evening!', 'thank you, take care!'],
                'bad': ['oh well, thank you anyway!', 'bumpy, but i still smile. bye!']},
    },
}

FILL = {
    'chatty': {'thing': ['what a night for a ride', 'you would not believe my day', 'the city is buzzing tonight', 'i have so much to tell you'],
               'q': ['do you get a lot of night owls?', 'what is the weirdest fare you ever had?', 'do you ever get tired of the hills?', 'which neighborhood is your favourite?', 'ever pick up someone with a parrot?'],
               'wow': ['wow', 'gosh', 'what a trip', 'phew']},
    'quiet': {'thing': ['to the usual stop, please', 'thanks for stopping', 'whenever you are ready', 'no rush'],
              'q': ['the hills are steep tonight.', 'it is peaceful in here.', 'the fog looks nice.']},
    'hurried': {'thing': ['i am running late', 'the meeting starts soon', 'my train leaves soon', 'the clock is ticking'],
                'q': ['is there a shortcut?', 'can you beat the lights?']},
    'tourist': {'thing': ['is it far?', 'are the hills always this steep?', 'which way is the water?', 'is the fog always like this?'],
                'q': ['what is the best view in town?', 'where do the locals eat?', 'is that a famous street?', 'why are the streets so hilly?'],
                'fact': ['the fog has a name', 'the cable cars are historic', 'the bridge is bright orange']},
    'grumpy': {'thing': ['just drive', 'do not talk', 'keep it quick', 'eyes on the road'],
               'grump': ['this traffic is ridiculous', 'why does everyone honk?', 'the roads here are a mess', 'the fog gets everywhere']},
    'cheery': {'thing': ['lovely cab!', 'so glad you came by!', 'what a pretty evening!', 'i love riding along!'],
               'happy': ['everything looks wonderful from here!', 'i love a night drive!', 'the lights are so pretty!', 'what a friendly city!']},
}

class Safe(dict):
    def __missing__(self, k): return ''

def fill(tpl, pools, rng):
    return ' '.join(tpl.format_map(Safe({k: rng.choice(v) for k, v in pools.items()})).split())

def many(tpls, pools, rng, n):
    out, tries = [], 0
    while len(out) < n and tries < n * 20:
        tries += 1; s = fill(rng.choice(tpls), pools, rng).strip()
        if s and s not in out: out.append(s)
    return out

def generate(seed=7, per=14):
    rng = random.Random(seed)
    res = {'hi': {}, 'small': {}, 'bye': {}}
    for p, v in VOICES.items():
        pools = FILL[p]
        res['hi'][p] = many(v['hi'], pools, rng, per)
        res['small'][p] = many(v['small'], pools, rng, per)
        res['bye'][p] = {k: many(t, pools, rng, max(4, per // 2)) for k, t in v['bye'].items()}
    return res

if __name__ == '__main__':
    data = generate()
    path = os.path.join(HERE, 'riders.json')
    with open(path, 'w') as f: json.dump(data, f, indent=1, sort_keys=True)
    print('wrote', path, sum(len(x) for k in ('hi', 'small') for x in data[k].values()), 'lines')
