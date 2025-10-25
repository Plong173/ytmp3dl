function extractVideoID(input) {
            if (!input || typeof input !== 'string') return null;
            input = input.trim();
            const patterns = [
                /(?:youtube(?:-nocookie)?\.com\/.*[?&]v=)([A-Za-z0-9_-]{11})/,
                /(?:youtube(?:-nocookie)?\.com\/(?:embed|v|shorts)\/)([A-Za-z0-9_-]{11})/,
                /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/
            ];
            for (const re of patterns) {
                const m = input.match(re);
                if (m) return m[1];
            }
            try {
                const u = new URL(input);
                if (u.hostname.includes('youtube') || u.hostname === 'youtu.be') {
                    const v = u.searchParams.get('v');
                    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
                    const parts = u.pathname.split('/').filter(Boolean);
                    const last = parts[parts.length - 1];
                    if (last && /^[A-Za-z0-9_-]{11}$/.test(last)) return last;
                }
            } catch (e) {
                const direct = input.match(/^[A-Za-z0-9_-]{11}$/);
                if (direct) return direct[0];
            }
            return null;
        }

        document.getElementById('ytForm').addEventListener('submit', function (e) {
            e.preventDefault();
            const urlEl = document.getElementById('ytUrl');
            const url = urlEl.value;
            const msg = document.getElementById('message');
            const players = document.getElementById('players');
            msg.textContent = '';
            players.innerHTML = '';

            const id = extractVideoID(url);
            if (!id) {
                msg.textContent = 'Could not extract a valid YouTube video ID. Please check the link.';
                urlEl.focus();
                return;
            }

            const mp3Src = 'https://mp3api.ytjar.info/?id=' + encodeURIComponent(id);

            const card = document.createElement('div');
            card.className = 'frame-card';
            const f = document.createElement('iframe');
            f.src = mp3Src;
            f.title = 'MP3 player for ' + id;
            f.loading = 'lazy';
            f.allow = 'autoplay; fullscreen';
            f.setAttribute('allowfullscreen', '');
            card.appendChild(f);
            players.appendChild(card);

            // assist mobile UX: close keyboard and scroll iframe into view
            if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
            setTimeout(() => { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
        });

        // Optional: allow quick paste from clipboard on supported devices (permission prompt)
        if (navigator.clipboard && 'readText' in navigator.clipboard) {
            // On first focus, try to suggest clipboard content (safe & unobtrusive)
            const input = document.getElementById('ytUrl');
            let suggested = false;
            input.addEventListener('focus', async () => {
                if (suggested) return;
                try {
                    const text = (await navigator.clipboard.readText()).trim();
                    if (text && /youtu/i.test(text)) {
                        input.value = text;
                        suggested = true;
                    }
                } catch (e) {
                    // ignore clipboard errors silently
                }
            }, { once: true });
        }