import sys, json, datetime; sys.path.insert(0, '.')
import synth as S, voicepack_maker as vm
L = json.load(open('public/voice/index.json'))
rows = []
for f in sys.argv[2:]:
    rows += [r for r in vm.read_lines(f) if r['key'] not in L['lines']]
print(len(rows), 'lines to make', flush=True)
idx, files, failed = vm.make_pack(rows, S.american, sys.argv[1], 'af_heart', made=datetime.date.today().isoformat(), log=lambda *a: print(*a, flush=True))
