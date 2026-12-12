set -e
mkdir -p ses && cd ses
curl -sfL -A "Mozilla/5.0" -o alafasy_002255.mp3 https://everyayah.com/data/Alafasy_128kbps/002255.mp3 || curl -sfL -o alafasy_002255.mp3 https://mirrors.quranicaudio.com/everyayah/Alafasy_128kbps/002255.mp3
ls -la
cd .. && git config user.name "github-actions[bot]" && git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add ses && git commit -qm "ses [skip ci]" && git push -q origin HEAD:probe2
