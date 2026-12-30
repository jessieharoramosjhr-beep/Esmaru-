"""python3 export.py [out folder] [--quick]: the deer's files, made by the goat's tool (../goat/export.py) with the deer's bones, body, antlers, paint and coat from this folder."""
import os,sys,runpy
d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[d,os.path.join(d,'../goat')];runpy.run_path(os.path.join(d,'../goat/export.py'),run_name='__main__')
