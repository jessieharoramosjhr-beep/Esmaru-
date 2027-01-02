"""Pictures of the museum from Blender, before it is baked: python look.py OUT.png view [samples] [width]   (MUSEUM_TEX: the stone pictures)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scene, bpy
VIEWS = {'porch': ((22.6, -5.1, 7.35), (24.6, 2.0, 8.75), 21), 'hall': ((21.2, 25.5, 8.0), (26.5, 6, 3.2), 21), 'court': ((13.6, 21.6, 1.6), (30, 8, 4.4), 20), 'stair': ((31, 9, 1.65), (39, 17.5, 3.4), 20), 'arrive': ((24, 1.2, 7.65), (24, 20, 7.3), 20),
 'sea': ((24, 4.5, 7.65), (23, -6, 7.6), 20), 'out': ((24, -40, 9), (24, 0, 8), 30), 'lobby': ((24, 11, 1.65), (24, 32, 2.6), 20), 'read': ((11.2, 19.5, 1.65), (2, 11, 1.7), 20), 'rail': ((22, -2.0, 7.62), (23.5, -20, 6.2), 22), 'plan': ((24, 16, 60), (24, 16.01, 0), 40)}
def main(out, view, n=48, w=960):
    import building, exhibits; s = scene.fresh(int(n)); K = building.build(); scene.put(K, s); scene.sky(s); scene.ground(s); a, b, l = VIEWS[view]; scene.camera(s, a, b, l, (int(w), int(int(w) * 9 / 16)))
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = float(os.environ.get('EV', '0.6')); s.render.filepath = out; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__': main(*sys.argv[1:])
