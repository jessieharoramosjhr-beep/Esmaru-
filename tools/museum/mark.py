"""Her father's mark. One place for all of it: the bone piece, the necklaces in the shop, the boundary stone and the flag take it from here.
Jessie has still to choose it. Three ideas, each a few straight cuts in bone, each plainly wrong when it hangs upside down (python mark.py OUT.png draws them, right way up and upside down):
  peak   the mountain and its smaller brother over the line of the sea (used until Jessie says otherwise). Upside down the mountain hangs under the water
  horns  a goat's head: two horns up from one cut. Upside down it is only a hook
  door   the round house with its door, a bow over a short cut. Upside down it is a bowl with something standing in it
The pictures Jessie sent show three strokes in a ring. That is the sign of a car maker, and with one stroke more a misused rune, so it stands on nothing here."""
import math
IDEAS = {'peak': [[(-.78, -.16), (-.22, .78), (.10, .22), (.34, .50), (.78, -.16)], [(-.78, -.54), (.78, -.54)]],
 'horns': [[(0, -.78), (0, -.10)], [(0, -.10), (-.34, .10), (-.56, .42), (-.50, .78)], [(0, -.10), (.34, .10), (.56, .42), (.50, .78)]],
 'door': [[(-.70, -.55), (-.62, .10), (-.34, .52), (0, .66), (.34, .52), (.62, .10), (.70, -.55)], [(0, -.55), (0, .10)]]}
MARK = IDEAS['peak']
def strokes(r=1.0, down=True): s = -r if down else r; return [[(x * s, y * s) for x, y in l] for l in MARK]
if __name__ == '__main__':
    import sys; from PIL import Image, ImageDraw
    im = Image.new('RGB', (1500, 1000), (58, 50, 44)); d = ImageDraw.Draw(im)
    for i, l in enumerate(IDEAS.values()):
        for j, s in enumerate((1, -1)):
            cx, cy = 250 + i * 500, 250 + j * 500; d.ellipse((cx - 190, cy - 215, cx + 190, cy + 215), fill=(214, 200, 168))
            for p in l: q = [(cx + x * 130 * s, cy - y * 130 * s) for x, y in p]; d.line(q, fill=(70, 46, 30), width=15, joint='curve'); [d.ellipse((a - 7, b - 7, a + 7, b + 7), fill=(70, 46, 30)) for a, b in q]
    im.save(sys.argv[1])
