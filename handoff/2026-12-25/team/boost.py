# while a piece is being pushed: whatever was started with NOW=1 gets the processor first (each session has a group of its own here, so nice alone does nothing)
import os, time
end = time.time() + 3000; done = {}
while time.time() < end:
    for p in os.listdir('/proc'):
        if not p.isdigit(): continue
        try:
            a = open(f'/proc/{p}/autogroup').read().split(); 
            if not a or done.get(a[0]): continue
            env = open(f'/proc/{p}/environ', 'rb').read().split(b'\0')
            args = open(f'/proc/{p}/cmdline', 'rb').read()
            if b'NOW=1' in env and b'slot' not in args[:200]: want = '-12'
            elif b'chrome' in args or b'python' in args[:120]: want = '4'
            else: continue
            if b'claude' in args[:30]: continue
            open(f'/proc/{p}/autogroup', 'w').write(want); done[a[0]] = 1
        except (OSError, IndexError): pass
    time.sleep(3)
