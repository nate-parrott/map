#!/usr/bin/env python3
"""Reads motion.csv: per frame, how far the middle of the screen moved and how fast that changed."""
import csv, math, sys
rows = [[float(v) for v in r] for r in csv.reader(open(sys.argv[1])) if len(r) == 7]
moves = [i for i in range(1, len(rows)) if rows[i][1:6] != rows[i-1][1:6]]
if not moves: sys.exit('nothing moved')
lo, hi = moves[0], moves[-1]
def step(i):
    a, b = rows[i-1], rows[i]; s = 512 * 2 ** b[1]
    return math.hypot((b[2]-a[2])*s, (b[3]-a[3])*s), b[1]-a[1], b[4]-a[4], b[0]-a[0]
px = [step(i) for i in range(lo, hi+1)]
release = [i for i in range(lo, hi+1) if rows[i][6] == 0 and rows[i-1][6] == 1]
print(f'{hi-lo+1} frames over {rows[hi][0]-rows[lo-1][0]:.2f}s; zoom {rows[lo-1][1]:.3f} -> {rows[hi][1]:.3f}; tilt {rows[lo-1][5]:.1f} -> {rows[hi][5]:.1f}; bearing {rows[hi][4]:.1f}')
print(f'largest frame: {max(p[0] for p in px):.1f} px, {max(abs(p[1]) for p in px):.4f} zoom; largest change of speed between frames: {max(abs(px[i][0]/px[i][3]-px[i-1][0]/px[i-1][3]) for i in range(1,len(px))):.0f} px/s')
if release: r = release[-1]; print(f'released at zoom {rows[r][1]:.3f}; coasted {rows[hi][1]-rows[r][1]:+.3f} zoom over {rows[hi][0]-rows[r][0]:.2f}s')
