import json,gzip,glob,sys
d={};[d.update(json.load(open(f))) for f in glob.glob('parts/**/*.json',recursive=True)]
print('ayet',len(d))
open(sys.argv[1],'wb').write(gzip.compress(json.dumps(d,separators=(',',':')).encode(),9))
