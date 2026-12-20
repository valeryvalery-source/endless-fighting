"""Rebuild the seven original 640x360 arena plates with Python 3, Pillow & NumPy.

Everything is painted at 1:1, with a separate palette per stage. No input images.
Run python tools/arena_art.py to regenerate both lossless sprite sheets.
"""
from math import cos, sin, radians, sqrt, pi
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
W, H = 640, 360
Y, X = np.mgrid[:H, :W]
# The threshold map softens boundaries between two hand-picked inks.
BAYER = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6],
                          [3, 11, 1, 9], [15, 7, 13, 5]]), (90, 160))
DITHER = (BAYER - 7.5) / 16
rng = Random()
rand, pick, chance = rng.randint, rng.choice, rng.random


def inks(colors):
    return [bytes.fromhex(c) for c in colors.split()]


def rgb(c):
    return tuple(c)


def points(coords):
    return [(round(x), round(y)) for x, y in zip(coords[::2], coords[1::2])]


def dot(c, x, y):
    pen.point((round(x), round(y)), rgb(c))


def box(c, x, y, w, h):
    if w > 0 and h > 0:
        pen.rectangle((round(x), round(y), round(x+w-1), round(y+h-1)), rgb(c))


def line(c, *coords, n=1):
    pen.line(points(coords), rgb(c), width=n)


def poly(c, *coords):
    pen.polygon(points(coords), rgb(c))


def oval(c, x, y, rx, ry, outline=False):
    bounds = (round(x-rx), round(y-ry), round(x+rx), round(y+ry))
    pen.ellipse(bounds, None if outline else rgb(c), rgb(c))


def loop(c, x, y, rx, ry, rot=0, start=0, end=360, n=1):
    a, b = cos(radians(rot)), sin(radians(rot))
    coords = []
    for t in range(start, end+1):
        u, v = rx*cos(radians(t)), ry*sin(radians(t))
        coords += [x+u*a-v*b, y+v*a+u*b]
    line(c, *coords, n=n)


def cable(c, x, y, u, v, sag, n=1):
    path = []
    for i in range(57):
        f = i/56
        path += [x+(u-x)*f, y+(v-y)*f+4*sag*f*(1-f)]
    line(c, *path, n=n)


def noise(x, y):
    # Continuous value noise, sampled in the artist's choice of coordinates.
    a, b = np.floor(x).astype(int), np.floor(y).astype(int)
    s, t = x-a, y-b
    a, b = a % 127, b % 127
    s, t = s*s*(3-2*s), t*t*(3-2*t)
    return ((field[b,a]*(1-s) + field[b,a+1]*s)*(1-t)
            + (field[b+1,a]*(1-s) + field[b+1,a+1]*s)*t)


def fbm(x, y):
    return (.53*noise(x,y)+.27*noise(x*2.14,y*2.14)
            +.14*noise(x*4.3+3,y*4.3)+.06*noise(x*9,y*9))


def shade(colors, value, mask=None, grain=.35):
    idx = np.clip(np.floor(value+.5+DITHER*grain), 0, len(colors)-1).astype(int)
    layer = Image.fromarray(np.array([list(c) for c in colors], dtype=np.uint8)[idx])
    image.paste(layer, (0, 0), None if mask is None else Image.fromarray(mask))


def stars(colors, count, depth=225):
    for _ in range(count):
        x, y = rand(0,639), rand(0,depth)
        dot(pick(colors[:-1]), x, y)
        if chance() < .032:
            line(colors[0], x-2,y,x+2,y)
            line(colors[0], x,y-3,x,y+3)
            box(colors[-1],x,y,2,1)


def rail(y, x=0, w=W, step=40):
    for i in range(x, x+w, step):
        box(M[0],i,y,4,24)
        box(M[3],i+1,y,1,20)
        box(M[1],i-2,y+16,8,6)
        box(M[4],i-1,y+16,6,1)
    for j in [y,y+9]:
        box(M[0],x,j,w,3)
        box(M[3],x,j,w,1)


def truss(x, y, w, h, c, pitch=23):
    for j in (y,y+h):
        box(c[0],x,j,w,4)
        box(c[2],x,j,w,1)
    for i in range(x,x+w-pitch+1,pitch):
        line(c[0],i,y+3,i+pitch//2,y+h,i+pitch,y+3,n=3)
        line(c[1],i+1,y+3,i+pitch//2,y+h-1)
        box(c[1],i,y,3,3)


def deck(stage):
    """Perspective paving, recessed seams and the undercarriage of the runway."""
    p = M
    box(p[0],0,287,W,73)
    box(p[5],0,287,W,1)
    box(p[3],0,288,W,2)
    start = (0,18,32,18,0,18,0)[stage]
    pitch = (80,104,92,100,80,112,96)[stage]
    for j,(y,ht) in enumerate([(291,5),(297,10),(308,14),(323,10)]):
        for i in range(-6,6):
            x0 = (i+(j%2)*.5)*pitch+start
            x = 320+round(x0*(.74+(y-291)*.014))
            w = round(pitch*(.74+(y-291)*.014))
            v = round(.014*ht*x0)
            d = v+round(.014*ht*pitch)
            poly(p[3+(i+j+stage)%2], x+1,y,x+w-1,y,x+w+d-1,y+ht-1,x+v+1,y+ht-1)
            poly(p[2],x+1,y+1,x+w*.72,y+1,x+v+7,y+ht-2,x+v+1,y+ht-2)
            line(p[5],x+1,y,x+w-3,y)
            line(p[1],x+v+2,y+ht-1,x+w+d-2,y+ht-1)
            line(p[5],x+w-1,y,x+w+d-1,y+ht-1)
            if ht > 8:
                for dx in [7,w-9]:
                    box(p[0],x+dx,y+2,3,1)
                    dot(p[5],x+dx+1,y+3)
                if (i+j)%3==0:
                    for k in range(4):
                        line(p[1],x+16+k*5,y+2,x+v*.6+16+k*5,y+ht-3,n=2)
            for _ in range(5):
                box(pick(p[2:5]),x+rand(6,w-12),y+rand(1,ht-2),rand(1,7),1)
    for x in range(0,640,32):
        box(p[1],x,291,30,1)
        box(p[4],x+1,292,27,1)
        box(p[3],x+3,286,25,1)
        if x%96==0:
            box(L[0],x+4,292,13,1)
        for j in range(4):
            box(pick(p[2:5]),x+rand(-17,9),rand(294,324),rand(3,11),1)
    for x in range(0,640,64):
        box(p[0],x+2,286,61,3)
        box(p[3],x+3,286,59,1)
        box(p[1],x+8,290,48,1)
        box(L[0],x+18,287,28,1)
        if stage in (0,2):
            for j in range(7):
                line(L[0],x+5+j*8,329,x+10+j*8,325,n=2)
        elif stage in (1,4,6):
            for i in range(2):
                line(L[0],x+8,328+i*2,x+45,328+i*2,x+50,325+i*2,x+62,325+i*2)
            box(L[1],x+17,328,16,1)
        else:
            line(p[4],x+1,325,x+11,325,x+17,329,x+37,329)
            line(p[0],x+3,325,x+12,325,x+17,328,x+42,328)
            box(L[0],x+7,325,9,1)
            box(p[1],x+23,325,15,1)
    box(p[0],0,333,W,27)
    for x in range(-40,640,80):
        for j in range(4):
            box(p[1],x+19,341+4*j,49,3)
            box(p[2],x+20,341+4*j,48,1)
        for xx in [x+1,x+65]:
            box(p[2],xx,337,14,24)
            box(p[3],xx,338,3,21)
            for k in (340,354):
                box(p[0],xx+5,k,5,4)
                box(p[4],xx+6,k,3,2)
        poly(p[2],x,334,x+78,334,x+72,341,x+56,341,x+51,347,x+24,347,x+17,341,x,341)
        box(p[5],x,334,78,1)
        box(p[3],x+2,335,74,2)
        box(p[1],x+20,338,38,3)
        box(p[0],x+22,339,34,6)
        if (x//80)%2 or stage==4:
            box(L[0],x+24,340,30,4)
            box(L[1],x+25,340,28,2)
            box(L[2],x+27,340,24,1)
        else:
            for k in range(5):
                box(p[3],x+25+k*6,340,3,4)


def rock(x, y, r, c, side=1):
    pts = []
    for i in range(11):
        u = rand(72,115)*r/100
        pts += [x+u*cos(i*.571)*side,y+u*sin(i*.571)*.87]
    poly(c[1],*pts)
    poly(c[0],x,y,*pts[4:16],x+r*.23*side,y-r*.45)
    poly(c[2],x+r*.23*side,y-r*.45,*pts[16:],*pts[:4],x+r*.5*side,y+r*.21)
    line(c[3],*pts[16:],*pts[:2])
    if r>=7:
        for _ in range(r):
            u,v = rand(-r//2,r//2),rand(-r//2,r//2)
            line(pick(c[:3]),x+u,y+v,x+u+rand(-3,2),y+v+rand(1,3))


def ark():
    s = inks('100e28 19153a 271c51 44275f 593068 863e71 ba5777 da6a6c ff9877')
    g = inks('902343 b6323f da3a2e f65d32 ff8240 ffb646 ffe676 fff6bb')
    # A dying sun behind the wreck and the sparkling debris trail.
    r = np.hypot(X-531,Y-37)
    dust = fbm(X/92,Y/43)
    shade(s,Y/46+3*dust+2*fbm(X/42,Y/19+dust*5)-2+2.8*np.exp(-(r-111)/40))
    stars([s[4],s[5],s[7],g[-1]],860,262)
    surface = fbm(X/25,Y/25)
    flare = fbm(X/21+surface*4,Y/20+surface*3)
    shade(g,flare*6+(surface-.5)*6.5+(r-82)/28 + 4*np.exp((r-114)/2.4),r<115+3*(surface-.5))
    for i in range(11):
        a = rand(85,196)*pi/180
        x,y = 531+113*cos(a),37+113*sin(a)
        loop(pick(g[2:6]),x,y,rand(3,16),rand(3,10),rand(0,180),0,280)
    for i in range(105):
        x = rand(92,545)
        rock(x,rand(63,235),pick([1,2,3,4,6]),[s[1],s[2],s[4],g[4]])
    # Each wedge of the Ark is individually plated. The four thrusters are cold.
    a = inks('0d0e24 1a1734 2c2545 423054 654363 986075 c47e71 fcad75')
    poly(a[1],146,135,172,120,216,115,240,105,278,103,308,90,360,84,375,89,423,85,
         467,91,432,111,404,120,338,135,305,153,228,160,195,174,167,174,179,161,150,160)
    poly(a[3],187,132,307,102,423,85,467,91,417,101,310,120)
    poly(a[4],226,113,247,80,272,72,263,95,307,89,290,103)
    poly(a[1],229,114,249,82,261,80,244,107)
    poly(a[5],272,104,291,64,312,60,306,80,340,86)
    poly(a[1],274,104,293,66,305,64,297,86,328,87)
    for x,y,w in [(314,79,28),(332,73,11),(357,82,9),(249,95,22)]:
        box(a[2],x,y,w,10)
        box(a[5],x,y,w,2)
        box(L[1],x+2,y+4,w-5,1)
        line(a[2],x+3,y,x+3,y-14)
        dot(L[2],x+3,y-14)
    for i in range(115):
        x = rand(175,412)
        y = 126-round(.17*(x-180))+rand(0,19)
        length = rand(3,26)
        line(pick(a[:4]),x,y,x+length,y-length*.17,n=rand(1,4))
        if i%3==0:
            box(pick([L[0],L[1],a[5]]),x+3,y+2,rand(1,5),1)
    for i in range(7):
        x,y = 174+34*i,116-5*i
        poly(a[4-i%2],x,y,x+31,y-4,x+38,y+2,x+28,y+10,x+6,y+13)
        line(a[i%3+5],x,y,x+31,y-4,x+38,y+2)
        line(a[2],x+4,y+4,x+25,y+1)
    for x,y in [(167,126),(164,147),(196,147),(201,128)]:
        poly(a[0],x-16,y,x+28,y-7,x+40,y-2,x+30,y+8,x-14,y+14)
        line(a[5],x-16,y,x+28,y-7,x+40,y-2)
        for k in range(4):
            line(a[3],x-8+5*k,y+1-k,x-5+5*k,y+10-k,n=2)
        oval(a[4],x-14,y+7,5,7)
        oval(a[0],x-14,y+7,4,6)
        oval(a[3],x-14,y+7,2,4,True)
    # Distinctive break in the forward hull, revealing the empty hangar.
    poly(a[0],372,105,395,99,428,96,413,105,405,106,400,112,381,114)
    for i in range(4):
        line(a[4],380+9*i,105-i*2,385+9*i,112-2*i)
        line(g[4],381+8*i,104-2*i,385+8*i,103-2*i)
    line(a[6],356,92,390,87,430,86,440,88)
    poly(a[2],212,143,288,125,334,118,311,137,252,166,217,173,251,148)
    line(a[6],216,143,288,125,335,118,310,139)
    poly(a[3],228,165,268,138,297,133,266,155)
    line(a[6],420,86,467,91,433,110)
    for j in range(19):
        x,y=224+j*10,139-j*2
        box(pick(a[1:4]),x,y,9,4)
        if j not in [4,5,6,9,13]:
            box(pick([a[5],L[1],L[0]]),x,y,6,1)
    for j in range(8):
        x,y=238+18*j,110-3*j
        line(a[6],x,y,x+9,y-2)
        line(a[1],x,y+2,x+2,y+6)
        box(a[1],x+6,y+2,6,2)
    line(a[2],271,146,316,128,262,156,239,160,n=2)
    for i in range(6):
        line(a[1],351+12*i,130-i*3,347+12*i,145-i*3)
    cable(a[1],345,124,399,117,21)
    # Oblique dry dock, gantries and broken catwalks.
    for j in range(3):
        for x in range(0,640,19):
            y = int(242+j*18-abs(x-337)*.17)+rand(-12,20)
            box(a[4-j],x,y,21,300-y)
            box(a[4-j],x+8,y-rand(4,27),3,32)
            box(a[5-j],x+2,y+2,17,1)
            for k in range(3):
                box(pick([a[3-j],a[5-j],L[0]]),x+3,y+6+k*7,rand(2,12),2)
    truss(0,220,244,13,a,19)
    truss(413,221,233,13,a,19)
    for x in [16,67,119,177,223,425,462,528,603]:
        box(a[1],x,232,10,60)
        box(a[3],x+7,232,2,60)
        line(a[1],x,251,x+21,234,n=4)
    for x,h,w in [(3,0,51),(57,0,36),(104,0,17),(143,0,8),(574,0,26),(605,0,44)]:
        box(M[0],x,h,w,288-h)
        box(M[2],x+4,h,w*.3,287)
        box(M[4],x+w-2,h,2,287)
        for y in range(0,289,39):
            box(M[1],x-3,y,w+6,7)
            box(M[4],x-3,y,w+6,2)
            box(L[0],x+w-6,y+9,4,8)
            box(L[2],x+w-4,y+9,2,6)
    truss(-20,2,709,32,M,36)
    truss(-10,153,160,19,M)
    rail(134,0,149,20)
    truss(489,179,171,20,M)
    rail(160,494,150,20)
    for x in [18,53,105,576,611]:
        for j in range(6):
            y=13+j*34
            box(M[1],x-5,y,10,21)
            box(M[2],x-5,y,3,20)
            line(M[0],x-4,y+4,x+2,y+14)
            for v in range(4):
                box(M[3],x-1,y+2+3*v,4,1)
        for v in (62,160,213):
            cable(M[0],x-15,v,x+12,v+21,21,3)
    for x,y,d in [(62,124,1),(125,73,1),(591,96,-1)]:
        line(M[0],x,y,x+d*y*.83,12,n=16)
        line(M[3],x,y+5,x+d*y*.83,17,n=2)
        for k in range(7):
            u = x+d*(11+k*6)
            box(L[0],u,y-13-6*k,4,4)
    for x,y,b,u,v in [(-32,0,92,171,15),(97,17,51,220,9),(129,8,80,206,2),
                      (177,12,32,359,1),(235,0,38,250,18),(315,0,26,517,13),(529,0,73,631,6)]:
        cable(M[0],x,y,u,v,b,4)
        cable(M[3],x,y,u,v,b-2)
        cable(M[0],x+5,y,u+10,v,b+7,2)
    for x,y in [(101,95),(201,100),(516,73),(545,137)]:
        line(M[0],x-5,31,x-1,y,x+3,y,x+8,31,n=2)
        box(M[0],x-8,y-5,16,12)
        for i in range(3):
            line(L[0],x-8+5*i,y-3,x-5+5*i,y+1,n=2)
        line(M[0],x,y+6,x,y+12,x-4,y+15,x-4,y+19,x+2,y+20,x+5,y+16,n=3)
    rail(266)
    for x,y in [(23,249),(65,249),(43,214),(557,246),(596,246)]:
        box(M[0],x,y,43,46)
        box(M[2],x+2,y+2,38,40)
        box(M[1],x+4,y+5,33,32)
        for j in range(3):
            line(L[0],x+5+9*j,y+20,x+15+9*j,y+7,n=5)
        line(M[3],x+2,y+3,x+39,y+3)
        box(M[3],x+4,y+31,13,4)
        box(M[0],x+25,y+25,10,9)
        box(M[4],x+25,y+32,10,1)
        line(M[4],x+38,y+3,x+38,y+31)
        box(M[2],x+6,y+25,14,4)
        box(M[4],x+7,y+25,5,1)
        box(L[0],x+28,y+27,4,1)
    for x,y in [(38,64),(98,122),(153,43),(483,44),(595,146),(563,228),(148,266)]:
        box(M[0],x-6,y-6,13,13)
        box(L[0],x-4,y-5,9,10)
        box(L[1],x-3,y-4,7,8)
        box(L[2],x-2,y-3,5,5)


def trench():
    t = inks('081334 0a2148 0b3360 0d4676 0d5984 117597 1391aa 20b2c1 36d7da 72eeea befff1')
    p = inks('140e37 282053 492665 733680 aa4596 f571b4 ffb2d0')
    g = inks('855079 d07c87 f8b78b ffe2a2')
    # Refraction, caustics and shafts of light in the sunken city.
    d = (X-339)/(140+Y)
    rays = noise(d*12,0)+.76*noise(d*37,0)+.33*noise(d*91,0)
    ripples = fbm(X/28,Y/3)
    shade(t,6.4-Y/49-np.abs(d)*2.6+rays*1.5+fbm(X/41,Y/32)
          +(ripples-.38)*12*np.clip(1-Y/48,0,1))
    for _ in range(480):
        dot(pick(t[5:8]),rand(0,638),rand(17,251))

    def ray(x,y,z,c):
        def shape(color,*coords):
            poly(color,*[v*z+(x if i%2==0 else y) for i,v in enumerate(coords)])
        shape(c[1],-81,-27,-25,-14,23,-9,42,-18,49,-17,42,-7,51,-6,70,-11,53,1,
              42,5,24,9,-9,32,-34,60,-31,36,-18,11,-42,4)
        shape(c[0],-81,-27,-37,-11,-25,-1,-11,7,37,-2,51,-6,70,-11,53,2,28,10,-11,40,-34,60,-31,35,-17,11,-42,4)
        shape(c[2],-78,-26,-30,-16,26,-10,42,-18,38,-11,25,-6,-30,-9)
        shape(c[2],-27,29,-14,11,15,6,-18,20,-32,52)
        shape(c[3],-29,-5,3,-9,38,-6,27,-2,-7,3)
        shape(c[2],-30,48,-17,18,23,7,11,12,-14,25)
        shape(c[3],-46,-11,-80,-26,-34,-13,-12,-10)
        shape(c[1],39,-6,53,-6,67,-10,47,2)
        shape(c[1],-35,-5,-56,-7,-76,-20,-43,-11)
        shape(c[2],-26,3,-6,6,17,3,-13,10,-26,6)
        path = []
        for i in range(24):
            path += [x+(-33-i*4)*z,y+(.14*i*i-1.6*i+5*sin(i/3))*z]
        line(c[0],*path,n=max(1,round(2*z)))
        for i in range(28):
            u = rand(-40,22)
            dot(pick(c[2:]),x+u*z,y+rand(-10,-2)*z)
        dot(c[-1],x+42*z,y-3*z)

    ray(404,77,1.12,[t[1],t[2],t[3],t[4],t[9]])
    ray(258,104,.55,t[4:9])
    ray(185,58,.39,t[4:9])
    for x,y in [(241,92),(440,136),(102,76),(300,158)]:
        for i in range(19):
            u,v = x+rand(-54,50),y+rand(-12,12)
            w = rand(2,5)
            col = pick(t[2:5])
            poly(col,u-w-1,v-2,u-w+3,v,u-w-1,v+1)
            oval(col,u,v,w//2,1)
    # Spires and brass ribbed observatories with lantern galleries.
    for k in range(62):
        x = rand(48,595)
        y = 95+rand(0,101)+int(64*abs(sin((x-150)/62)))
        c = pick(t[2:5])
        w = rand(5,14)
        box(c,x,y,w,267-y)
        poly(c,x-1,y+3,x+w//2,y-rand(9,45),x+w,y+3)
        box(t[5],x+2,y+2,1,43)
        for j in range(7):
            box(pick([t[5],t[6],g[0]]),x+w-3,y+j*8,2,3)
    for x,y,r in [(244,183,24),(374,189,29),(529,127,23),(143,151,42),(470,156,49),(63,168,32)]:
        box(t[1],x-r+5,y,r*2-10,273-y)
        for i in range(6):
            a = x-r+6+(r*2-10)*i/6
            box(t[2],a,y+6,4,87)
            box(t[4],a,y+6,1,71)
        box(t[3],x-2,y-r*.85-15,5,30)
        oval(g[1],x,y-r*.85-14,2,2)
        oval(t[1],x,y,r,r*.82)
        oval(t[5],x,y-2,r-2,r*.78)
        oval(t[3],x+4,y,r-6,r*.77)
        oval(t[4],x-r*.32,y-r*.43,r*.34,r*.24)
        oval(t[5],x-r*.34,y-r*.49,r*.22,r*.16)
        oval(t[7],x-r*.32,y-r*.54,r*.12,r*.04)
        for i in (.25,.62,.92):
            loop(t[1],x,y,r*i,r*.81,0,180,360,n=2)
            loop(t[6],x+1,y,r*i,r*.81,0,180,360)
        loop(t[2],x,y-r*.31,r*.94,r*.07)
        loop(t[6],x,y-r*.33,r*.92,r*.07)
        box(t[1],x-r-3,y-5,2*r+7,19)
        box(t[5],x-r,y-4,2*r,1)
        box(t[4],x-r-5,y+9,2*r+10,2)
        for i in range(x-r+3,x+r-5,6):
            box(t[3],i,y+12,3,4)
            box(t[5],i,y+10,2,3)
            box(pick(g[:3]),i,y-2,4,8)
            box(pick(g[1:]),i+1,y-2,2,5)
        for k in range(3):
            for i in range(x-r+9,x+r-10,8):
                box(pick([t[3],t[4],g[0]]),i,y+18+k*11,2,4)
    for x in range(0,W,34):
        box(t[1],x,211,35,8)
        box(t[4],x,211,35,2)
        box(t[2],x+27,217,8,65)
        loop(t[1],x+13,236,14,17,0,180,360,n=4)
        loop(t[4],x+13,236,12,15,0,180,360)
    shade(t,3.2+2*fbm(X/40,Y/6)-.043*(Y-235),Y>233+6*np.sin(X/30)+fbm(X/19,Y/12)*11)

    def coral(x,y,length,a,w,col):
        u,v = x+cos(a)*length,y-sin(a)*length
        line(col[0],x,y,u,v,n=w+2)
        line(col[1],x+1,y,u+1,v,n=w)
        line(col[2],x+1,y,u+1,v)
        if w>1:
            for angle in [-.71,.3]:
                coral(u,v,length*.73,a+angle+chance()*.27,w-1,col)
        else:
            oval(col[2],u,v,1,1)

    for side in (1,-1):
        for i in range(3):
            for j in reversed(range(0,38)):
                x=320+side*(320-6*j)
                y=132+i*43+round(3.1*j+11*sin(j*.4))+rand(-7,7)
                oval(p[2-i],x,y+65,17,68)
                for k in range(3):
                    oval(pick(p[:4-i]),x+rand(-6,5),y+rand(-3,9),rand(3,9),rand(2,7))
                if j%4==0:
                    coral(x,y+3,rand(8,20),1.7*side+(-pi if side<0 else 0),4,p[3:6] if i==1 else t[2:5])
                if j%5==0:
                    for k in range(6):
                        u,v=x+rand(-17,16),y-rand(9,34)
                        poly(p[3-i],x-5,y,u,v,x+2,y+9)
                        line(p[4-i],x,y,u,v)
    for rx,col,width in [(315,M[0],37),(315,M[2],26),(323,M[4],2),(306,M[0],5),(300,t[8],2)]:
        loop(col,320,213,rx,290,0,160,380,n=width)
    for x in (25,615):
        box(M[0],x-9,186,19,103)
        box(M[3],x-6,186,12,100)
        box(t[8],x-1,193,3,72)
    for j in [3,25,36]:
        for a in [180+j,360-j]:
            loop(M[0],320,213,316,291,0,a-1,a+1,n=32)
            loop(M[3],320,213,315,291,0,a-1,a+1,n=22)
            loop(t[5],320,213,314,291,0,a-1,a+1,n=13)
            loop(t[8],320,213,311,291,0,a,a+1,n=6)


def industries():
    s = inks('2a1a52 4b2562 723165 963967 bc4677 e0607b ef827b ff9c76 ffb96e ffda7b fff3a0')
    t = inks('241533 39193d 582349 743352 9c485d bd5c5b ec8257 fdb762')
    d = np.hypot(X-283,Y-128)
    vapour = fbm(X/117,(Y+X*.15)/22)+.51*fbm(X/26,(Y+X*.15)/15)
    glow = np.exp(-d/146)
    shade(s, Y/32 + 6*glow - 1 + np.where(vapour>.83,1.4+(vapour-.83)*5,0))
    shade(s,10-(Y-80)/56, d<61)
    for _ in range(61):
        x,y = rand(116,390),rand(89,179)
        ink=pick(s[4:9])
        box(ink,x,y,rand(12,76),pick([1,1,1,2,3]))
    # Layers of foundries and winding pipelines beneath the city.
    for i in range(3):
        for x in range(-5,647,9):
            y=149+i*28-int(40*abs(sin((x-294)/117)))+rand(-13,31)
            box(t[5-i],x,y,12,252-y)
            box(t[5-i],x+2,y-rand(6,42),4,65)
            for k in range(8):
                box(pick(t[5-i:]),x+rand(1,7),y+rand(4,84),rand(1,3),rand(1,4))
    for x,y,w in [(395,96,17),(507,78,29),(548,95,28),(453,48,39),(427,70,19),(487,85,12)]:
        poly(t[2],x-w,y+134,x-w+4,y+35,x-6,y,x+5,y,x+w-3,y+48,x+w,y+123)
        box(t[3],x-7,y,10,120)
        box(t[2],x-2,y-21,4,25)
        line(t[5],x-w+5,y+35,x-6,y)
        for i in range(7):
            box(t[4],x-w*.41+i*3,y+20+rand(-2,8),1,83)
        for i in range(45):
            box(pick(t[4:]),x+rand(-w//3,w//3),y+rand(10,108),2,2)
        dot(t[7],x,y-21)
    box(t[3],0,229,640,40)
    for x,y,r in [(433,144,31),(517,127,40),(471,164,39)]:
        oval(t[3],x,y,r,r//3)
        box(t[2],x-r,y,r*2,70)
        box(t[1],x-r-6,y+4,r*2+12,6)
        for i in range(x-r,x+r-2,5):
            box(t[6],i,y+5,3,3)
            if chance()>.46:
                box(t[5],i,y+15,1,9)
                box(t[4],i,y+16,4,17)
                box(t[6],i+1,y+22,1,4)
    truss(127,202,382,11,t[1:])
    for x in range(176,491,61):
        box(t[1],x,213,6,65)
        box(t[4],x+5,213,2,65)
        line(t[1],x-15,218,x+2,234,x+20,218,n=3)

    def plume(x,y,w):
        values=[]
        for i in range(97 if x==191 else 69):
            u=x+i*3+rand(-4,3)
            v=y-round(sqrt(i)*(9.7 if x==191 else 6.5)+i*(1.11 if x==191 else .8)+sin(i*.42+x)*5)+rand(-6,5)
            r=w+rand(1,6)+i//6
            values.append((u,v,r))
            values.append((u+rand(-r,r),v+rand(-r,r),r//2))
        for dx,dy,shade,t in [(0,0,7,0),(-2,-1,5,1),(-4,-4,4,2),(-5,-7,3,3)]:
            for u,v,r in values:
                if r>t:oval(s[shade],u+dx,v+dy,r-t,r-t)
        for u,v,r in values[::3]:
            if r<4:continue
            oval(s[4],u-r//2,v-r//3,r//2,r//2)
            oval(s[5],u-r//2+2,v-r//3+3,r//3,r//3)
            oval(s[3],u-r//2-2,v-r//3-1,r//3,r//4)
            line(s[6],u-r//3,v+2,u+1,v+2,u+2,v+1)
            box(s[6],u+r//2,v+r//3,2,1)

    for x,y,w in [(54,82,6),(117,43,8),(191,145,5),(574,109,7),(362,194,4),(616,61,8),
                  (30,113,8),(142,74,11),(167,179,5),(405,172,6),(593,89,10)]:
        if x in (54,117,191,362,574):
            plume(x,y,5)
        box(t[0],x-w,y,w*2,284-y)
        for i in [1,2,3,5]:
            box(t[i],x-w+2+i,y,w//2,284-y)
        for j in range(y+3,257,19):
            box(t[1],x-w-2,j,w*2+4,6)
            box(t[4],x-w-1,j+1,w+3,2)
            if j%2:
                box(t[7],x+w,j,2,2)
        box(t[7],x-w+1,y,2*w-2,2)
        line(t[0],x-w-4,y+26,x-w-4,257)
        for j in range(y+27,256,5):
            box(t[1],x-w-4,j,5,1)
    for x,y,r in [(206,258,24),(486,232,35),(564,196,45),(80,177,56)]:
        box(t[0],x-r,y,r*2,288-y)
        oval(t[0],x,y,r+1,r)
        for i in range(1,6):
            oval(t[i],x-r*.12*i,y-r*.1*i,r*.97-r*i*.152,r*.98-r*i*.152)
        for i in [.26,.56,.85,1]:
            loop(t[1],x,y,r*i,r,0,180,360,n=2)
            loop(t[4],x+1,y,r*i,r,0,180,360)
        box(t[0],x-r,y,r*2,67)
        box(t[3],x-r+3,y,r*1.2,67)
        box(t[4],x-r+4,y,r*.44,67)
        for i in (y,y+34,y+51):
            box(t[0],x-r-3,i,r*2+7,5)
            box(t[5],x-r-3,i,r+7,1)
        for i in range(32):
            box(t[2],x+rand(-r+2,r-5),y+rand(0,56),2,rand(2,8))
        box(t[1],x-5,y-r-6,11,6)
        for j in range(3):
            box(t[0],x+r-6-j*4,y+3,2,94)
        for j in range(7):
            box(t[4],x+r-14,y+5+j*7,10,2)
        if r==56:
            # Enamel XU initials, broken bars and superscript star.
            for d in (-1,1):
                line(t[6],x-13+9*d,y+8,x-13-9*d,y+28,n=5)
            line(t[6],x+2,y+8,x+2,y+24,x+6,y+28,x+16,y+28,x+19,y+24,x+19,y+8,n=5)
            poly(t[7],x+25,y+7,x+29,y+11,x+25,y+15,x+21,y+11)
    for x in [0,133,224,317,456,587]:
        y=rand(232,262)
        for dx in range(0,25,9):
            line(t[0],x+dx,y+42,x+dx,y+6,x+6+dx,y,x+36+dx,y,x+58+dx,y+19,x+58+dx,286,n=8)
            line(t[3],x+dx,y+42,x+dx,y+6,x+6+dx,y,x+36+dx,y,x+58+dx,y+19,x+58+dx,286,n=3)
        box(t[1],x+9,y+20,41,61)
        for i in range(6):
            box(pick(t[2:6]),x+15+i*5,y+24,3,6)
    truss(0,262,646,18,t,22)
    for i in range(150):
        box(pick(t[2:]),rand(0,W),rand(231,268),rand(1,4),2)
    rail(269)


def moon(x,y,r,c):
    u,v=(X-x)/r,(Y-y)/r
    h=np.hypot(u,v)
    value=fbm(u*5,v*6)
    ice=fbm(u*9+value*4,v*11+value*6)
    fog=fbm(u*3-v*2+value,v*14+value)
    surface=4*(ice-.4)+2*(fog-.3)+np.clip((fog-.52)*16,0,2)
    shade(c, surface-(u+v)*1.97+np.exp((h-1)*18)*4,h<1)
    loop(c[-1],x,y,r,r,0,127,316,n=2)


def gate():
    b = inks('060c25 0e1334 131c4c 232866 283b90 295cc8 3083e1 3dacff 77e8fc d5ffff')
    steel = inks('090d25 121936 1e254a 313761 404e7e 596998 7692c2 aabfd8')
    dust=fbm(X/111,Y/54)
    lane=fbm(X/82+dust*3,Y/61+dust*3)
    shade(b,.5+np.abs(np.sin(X/139+Y/98+lane*4))*2
          +np.maximum(0,lane-.54)*9 + np.exp(-((Y-197+25*np.sin(X/87))/43)**2)*4)
    stars(b[3:],1150,268)
    moon(632,125,123,b)
    for i in range(152):
        x,y=rand(0,639),rand(96,264)
        rock(x,y,pick([1,2,3,4,6,9]),steel[:4],1 if x<286 else -1)
    # Separate wedges for the exterior armour, fascia, deck and inner track.
    def ring(r,t):
        a,b=cos(radians(t)),sin(radians(t))
        return (309+r*(a*.98-b*.24),177+r*(a*.32+b*.63))

    def wedge(c,r,R,a,b):
        poly(c,*ring(r,a),*ring(R,a),*ring(R,b),*ring(r,b))

    def rim(c,r,a,b,n=1):
        line(c,*ring(r,a),*ring(r,b),n=n)

    for i in range(36):
        if i in [21,22,30,31,32,4]:
            continue
        a=10*i
        wedge(steel[0],137,223,a,a+10)
        wedge(steel[2],154,215,a,a+9.6)
        wedge(steel[3],186,219,a+.4,a+9.6)
        wedge(steel[5],203,219,a+.4,a+9.2)
        wedge(steel[4],195,216,a+.7,a+8.6)
        wedge(steel[1],148,185,a+.5,a+9.1)
        wedge(steel[4],154,174,a+.8,a+8.7)
        wedge(steel[2],152,164,a+1.3,a+8.4)
        wedge(steel[6],175,183,a+1.2,a+9.1)
        rim(steel[7],220,a+.3,a+9.1,2)
        rim(steel[0],201,a+.3,a+9.1,2)
        rim(steel[2],190,a+.5,a+8.5)
        for j in range(6):
            v=a+1.4*j+1
            wedge(steel[1],185,194,v,v+.7)
            wedge(steel[0],147,152,v,v+.7)
            if j%2:
                wedge(b[6],152,154,v,v+.8)
        for j in range(7):
            w=pick([162,208,178])
            v=a+rand(1,7)
            wedge(pick(steel[1:6]),w,w+rand(2,7),v,v+chance()*2)
        if i%3==0:
            wedge(steel[0],129,214,a,a+2.7)
            wedge(steel[3],139,202,a+.2,a+2.15)
            wedge(b[6],137,158,a+.3,a+1.9)
            wedge(b[9],145,167,a+.6,a+1.3)
            wedge(b[6],188,210,a+.3,a+2.1)
        rim(b[6],140,a+.3,a+9.5)
        for j in [3,8]:
            wedge(steel[0],201,215,a+j,a+j+.6)
            wedge(steel[6],202,213,a+j+.7,a+j+.9)
        rim(steel[5],228,a+1.2,a+4)
        wedge(steel[2],219,228,a+1.2,a+3.9)
        rim(steel[7],228,a+1.2,a+4)
        if i in [20,23,29,33]:
            end=a+10 if i in [20,29] else a
            for j in range(13):
                r=rand(140,213)
                line(pick(steel[:6]),*ring(r,end),*ring(r+rand(-4,4),end+(end-a-5)*chance()),n=rand(1,4))
    for x,y,r in [(51,70,13),(275,145,9),(175,198,15),(459,77,7),
                  (482,208,19),(577,127,14),(394,89,9),(26,164,23)]:
        rock(x,y,r,[steel[0],steel[1],steel[3],steel[6]],1 if x<300 else -1)
    for c,n in [(b[4],5),(b[6],3),(b[9],1)]:
        line(c,433,93,445,105,455,98,451,116,458,134,477,138,474,151,475,174,n=n)
        line(c,158,53,171,46,179,50,201,33,216,38,n=n)
    line(b[7],460,133,451,143,442,138,438,148)
    line(b[7],450,115,478,102,492,111,500,103)
    line(b[6],144,85,157,72,177,84,191,66)
    # A few interleaved decks fractured at oblique angles, each with its own
    # pressure compartments, windows and exposed cable ties.
    for i in range(36):
        x=rand(-12,645)
        y=round(152+91*sin(x*pi/640))+rand(-6,29)
        rock(x,y+21,rand(11,31),steel[1:5])
        box(steel[1],x-13,y+35,27,253-y)
    for x,y,w,s in [(39,126,31,-1),(161,168,25,-1),(513,156,23,1),(315,179,19,1),
                     (246,195,16,-1),(632,133,49,1),(73,144,50,-1),(171,203,63,-1),
                     (265,223,31,-1),(392,205,34,1),(451,175,37,1),(551,139,44,1)]:
        # Local axes on the twisted hull.
        def pt(u,v):
            return (x+(u-slope*v)*s,y+v+slope*u)
        slope=.32+(x%16)/18
        def panel(c,u,v,r,h):
            poly(c,*pt(u,v),*pt(u+r,v),*pt(u+r,v+h),*pt(u,v+h))
        panel(steel[0],0,0,w,144)
        panel(steel[1],4,5,w//2,133)
        panel(steel[3],1,1,3,133)
        panel(steel[4],1,1,w-2,2)
        panel(steel[2],w//2+2,4,w//3,59)
        panel(steel[1],w//2+3,7,w//4,56)
        for j in range(0,91,18):
            panel(steel[2],4,j+4,w//2-2,13)
            panel(steel[1],6,j+5,w//2-5,9)
            panel(steel[3],5,j+5,w//2-6,2)
            panel(pick([steel[2],steel[3],b[5]]),w-7,j+2,3,7)
        for j in range(14):
            panel(pick(steel[:4]),rand(0,w-4),rand(3,79),rand(1,4),rand(1,13))
        for j in range(5):
            n=rand(4,19)
            panel(steel[1],rand(0,w-5),-n,rand(1,4),n)
        panel(steel[6],1,1,w//2,1)
        for j in range(9):
            h=rand(5,20)
            u=rand(3,w-3)
            panel(steel[1],u,-h,rand(1,5),h)
            panel(steel[3],u,-h,1,h)
            panel(steel[4],u,-h,3,2)
        if w>35:
            cable(steel[0],*pt(1,0),*pt(w,-7),24,2)
            cable(steel[2],*pt(2,-6),*pt(w,-9),35)
        for i in range(11):
            u,v=pt(rand(1,w-1),rand(7,58))
            rock(u,v,rand(2,7),steel[:4])
        for i in range(3):
            panel(b[6],3,i*3+9,6,1)
    for i in range(49):
        x=rand(-10,650)
        r=rand(6,32)
        rock(x,rand(249,284),r,steel[:4])
    for i in range(204):
        x=rand(0,649)
        rock(x,rand(267,291),rand(3,15),steel[:4])


def orbits():
    jade=inks('02131e 05202b 013235 044638 085d49 117754 139a63 14be7d 46e597 90ff9f bfffe0')
    d=np.abs(X-320)
    shade(jade,5.9-d*.028+Y/112+1.6*fbm(X/12,Y/60))
    # Perspective shelves and diagnostics receding towards the projector.
    for s in [-1,1]:
        for d,w in [(91,24),(116,31),(149,39),(190,54),(246,77)]:
            l,r=sorted((320+s*d,320+s*(d+w)))
            h=155-d*.39
            base=212+d*.23
            poly(M[0],320+s*d,h+7,320+s*(d+w),h-.39*w,320+s*(d+w),base+w*.23,320+s*d,base)
            for x in [l+2,r-5]:
                box(jade[3],x,h+9,3,base-h-9)
                box(jade[6],x,h+9,1,base-h-9)
            for j in range(11):
                y=h+12+j*(base-h-14)/11
                k=(y-182)/d
                x=320+s*d
                def tray(color,a,b,v,t):
                    poly(color,x+s*a,y+k*a+v,x+s*b,y+k*b+v,
                         x+s*b,y+k*b+v+t,x+s*a,y+k*a+v+t)
                ht=max(4,round((base-h-10)/11)-1)
                tray(jade[3],3,w-4,1,ht-2)
                tray(jade[1],5,w-6,3,ht-5)
                tray(jade[4],8,w//2,3,ht-6)
                for i in range(7,w-8,4):
                    tray(pick(jade[3:9]),i,i+1,4,pick([1,2]))
                if ht>10:
                    for i in range(7,w-7,6):
                        tray(pick(jade[3:7]),i,i+2,10,2)
            line(jade[6],320+s*d,base,320+s*(d+w),base+w*.23,n=2)
            line(jade[4],320+s*d,base+3,320+s*(d+w),base+w*.23+4,n=2)
    # Hanging conduits.
    for side in (-1,1):
        for u,v,sag in [(298,122,55),(266,103,71),(222,78,86),(196,91,123)]:
            x=320+side*u
            y=320+side*v
            cable(jade[0],x,-29,y,8,sag,10)
            cable(jade[4],x,-29,y,8,sag-4,2)
            cable(jade[2],x-9,-29,y-4,5,sag-11,3)
    for y,w in [(0,172),(16,148),(33,121),(46,82)]:
        oval(jade[0],320,y,w,24)
        oval(M[2],320,y,w-6,21,True)
        oval(jade[5],320,y,w-10,20,True)
        for j in range(17):
            x=320+round((w-11)*cos(pi*j/16))
            v=y+round(19*sin(pi*j/16))
            box(jade[2],x-4,v-10,9,9)
            box(jade[7],x-2,v-7,5,3)
    box(jade[1],0,278,640,14)
    for i in range(91):
        x=rand(0,639)
        y=rand(int(234+abs(x-320)*.17),289)
        box(pick(jade[2:5]),x,y,rand(3,28),1)
    for y,w in [(270,148),(254,123),(238,103),(222,83),(207,66)]:
        poly(jade[0],320-w,y,334-w,y-13,306+w,y-13,320+w,y,320+w,y+13,320-w,y+13)
        poly(jade[3],321-w,y,334-w,y-11,306+w,y-11,319+w,y)
        box(jade[4],321-w,y,2*w-2,2)
        box(jade[1],321-w,y+4,w*2-2,8)
        for x in range(324-w,315+w,9):
            box(pick(jade[2:6]),x,y+6,5,3)
            box(jade[3],x,y+1,1,5)
            box(jade[3],x,y+11,4,1)
    for s in (-1,1):
        poly(jade[1],320+48*s,205,320+67*s,205,320+120*s,285,320+82*s,285)
        line(jade[5],320+51*s,209,320+86*s,285,n=2)
        line(jade[3],320+58*s,209,320+101*s,285,n=4)
    for s in [-1,1]:
        for y in (247,263,278):
            u=320+s*int((y-197)*.68+45)
            line(jade[7],u,y,u+6*s,y+7,n=2)
            line(jade[3],u-2*s,y+2,u+4*s,y+9)
        for offset in [15,29,56,85,114]:
            x=320+s*offset
            line(jade[4],x,0,x,23)
    for x in range(259,380,19):
        box(jade[2],x,224,13,4)
        box(jade[4],x,224,7,2)
    # Globe cast between the two apertures of the gravity simulator.
    oval(jade[6],320,204,59,8)
    oval(jade[9],320,204,38,4)
    for i in range(57):
        x=rand(267,373)
        box(pick(jade[5:9]),x,rand(44,114),1,rand(26,109))
    r=np.hypot(X-320,Y-125)
    u,v=(X-320)/62,(Y-125)/62
    land=fbm(3*u,3*v)
    grid=(np.cos(29*v)>.933)|(np.cos(30*u+u*v*v*20)>.87)
    shade(jade,3.2+2.3*(land>.485)+1.4*land+grid*1.32+(r/62)**3*2.5,r<62)
    oval(jade[9],320,125,62,62,True)
    for a,rx,ry in [(-23,114,29),(37,86,24),(0,97,17)]:
        loop(jade[8],320,125,rx,ry,a,-29,210)
        loop(jade[8],320,125,rx,ry,a,-38,12)
        loop(jade[8],320,125,rx,ry,a,190,216)
        loop(jade[9],320,125,rx,ry,a,39,106,n=2)


def white_hole():
    a=inks('0e0c26 1e123b 321751 502266 7d246a a72d5d d14060 f35852 ff8a56 ffb567 ffde8b fff5c2 fffdee')
    vio=inks('100d29 21113f 34194f 4f2475 6f3693 8951aa b66cc0 de8bcf f4a5de ffc5ef ffddff fff8ff')
    z=fbm(X/75,Y/54)
    shade(vio, .2+z*2.4+np.maximum(.0,fbm(X/56+z*3,Y/55+z*4)-.47)*9)
    stars(vio[3:],1290,288)
    # Rotate, then squash, and measure the arm density in logarithmic spirals.
    u,v=(X-339)*.958-(Y-131)*.287,(Y-131)*.958+(X-339)*.287
    r=np.hypot(u,v*3.9)
    angle=np.arctan2(v*3.9,u)
    twist=np.log(r+19)*4.8+angle
    warp=fbm(r/43,u/82)
    dust=fbm(np.cos(twist)*4+warp*3,np.sin(twist)*5+r/54)
    lane=np.sin(twist*4+4*warp+8*dust)*.68 + np.sin(twist*9+11*warp)*.4
    heat=11.5-8.1*(r/255)**.72+10*(dust-.5)+3*(z-.5)+2.3*lane
    minor=fbm(X/7,Y/4)
    heat += 3.5*(minor-.5)
    shade(a,heat,(heat>3.9)&(r<389))
    shade(vio,heat+1,(heat>6)&(r<120))
    # The ejection cone pierces all the dust lanes.
    jet=np.abs(u+(z-.5)*13+np.sin(v/11)*1.4)
    k=jet/(5+np.abs(v)*.218)
    shade(vio,12-8*k+3.5*warp+1.8*np.sin(.51*u+.08*v+z*4)+3.8*(minor-.5)-np.abs(v)/48,(k<.88+minor)&(k<.61+warp+z*.43))
    for i in range(46):
        h=rand(-169,150)
        if not h:
            continue
        x=339+h*.29
        line(pick(vio[6:10]),339,131,x+rand(-22,22),131+h)
    for j in range(31):
        r=rand(42,246)
        s=rand(0,354)
        loop(pick(a[7:11] if r>127 else vio[8:]),339,131,r,r*.255,-16,s,s+rand(4,38))
    for j in range(3):
        loop(vio[11-j],339,131,110-j*11,20-j*3,-16,78,243,n=2)
    for r in range(63,3,-2):
        loop(a[12],339,131,r,r*.27,-16,n=3)
    # Framing near the bottom, the two halves of the damaged recovery cradle.
    for i in range(86):
        x = rand(0,639)
        y = rand(25,275)
        if abs(x-320)+abs(y-128)*1.6>200:
            rock(x,y,rand(1,6),[vio[0],vio[1],vio[4],a[8]],1 if x<320 else -1)
    for x,y,r in [(94,97,27),(72,119,7),(121,110,10),(179,63,12),(227,203,13),
                  (146,187,6),(21,161,20),(383,198,9),(543,172,30),(512,187,10),
                  (621,109,18),(455,45,14),(574,67,9)]:
        rock(x,y,r,[vio[0],vio[1],vio[4],a[8]],1 if x<320 else -1)
    shade(vio,1.9 + 2*fbm(X/78,Y/29)-.032*(Y-242),Y>241+10*np.sin(X/38)+z*34)
    for s in [-1,1]:
        x=320+s*320
        poly(M[0],x,161,x-s*62,209,x-s*64,224,x-s*142,247,x-s*159,274,x-s*248,278,x-s*251,289,x,289)
        line(M[4],x,161,x-s*62,209,x-s*64,224,x-s*142,247,x-s*159,274,x-s*248,278)
        for j in range(6):
            u,v=x-s*j*23,179+j*15
            poly(M[1],u,v,u-s*20,v+17,u-s*20,v+85,u,v+73)
            line(M[3],u,v,u-s*20,v+17,u-s*20,v+41,n=2)
            box(M[3],u-18,v+32,14,1)
            for k in range(3):
                box(pick(M[1:5]),u-s*8,v+30+9*k,8,4)
        cable(M[0],x-s*39,219,x-s*200,277,19,4)
        cable(M[1],x-s*60,210,x-s*148,263,28,3)
    # A drifting escape capsule with a dark glass blister and cold RCS bells.
    c=inks('111329 202046 413562 69517b a5738e d4a982 ffeaab')
    poly(c[0],121,155,103,150,117,146,122,133,166,111,185,111,193,117,194,123,175,145,
         184,151,153,157,134,165,126,171)
    poly(c[3],122,139,168,112,187,113,191,120,165,141,131,154)
    poly(c[5],132,134,166,113,183,111,178,116,132,140)
    poly(c[0],146,130,167,117,184,114,184,121,163,131)
    poly(c[2],154,128,169,118,181,116,176,120,165,125)
    line(c[6],161,120,171,115,182,113)
    poly(c[1],123,151,130,157,186,131,176,143,143,158)
    line(c[4],152,147,180,134,166,145,189,148,163,153)
    line(a[8],139,143,144,146,149,144,146,140,n=3)
    for k in [0,12]:
        x,y=117+k//3,143+k
        poly(c[2],x,y,x+11,y-6,x+15,y+4,x+4,y+10)
        line(c[4],x,y,x+4,y+10,n=3)
        line(a[1],x+2,y,x+6,y+9)
    for i in range(3):
        cable(M[0],47+i*41,208+i*20,208+i*87,273+i*9,32-i*3,3)
    for i in range(12):
        x=rand(35,211)
        rock(x,rand(217,281),rand(3,11),M[:4])


def campus():
    sky=inks('185697 1b71b1 238cc3 2aa4cf 53bfdf 7ad4ec 9ee2f1 cdeff4 fff7df')
    city=inks('345495 396ba2 518abc 6bb3d8 a3d9ef d1f5f5 fcf8e6')
    red=inks('361b39 5a233a 7e3141 a13d40 be5241 e56c4b ffad67')
    stone=inks('463450 725169 946664 be876c dda879 f8ce93 ffe8b3')
    slate=inks('14244b 24325e 334575 476795 6594b5 89cee0')
    leaf=inks('07303b 114442 1a5c48 2a794a 4a9543 84b649 c4d951 faec88')
    shade(sky,2+Y/45+fbm(X/89,Y/28)*.69)
    loop(city[5],490,8,185,21,-16,179,361,n=2)
    moon(490,8,81,city[1:])
    for j in (143,156,158,172,177):
        loop(city[5],490,8,j,j*.108,-16,1,179,n=2 if j==158 else 1)
    for x,y,w in [(56,74,125),(165,91,123),(277,103,169),(451,92,93),(566,74,89)]:
        for i in range(w):
            u=x+rand(-w//2,w//2)
            v=y+round(abs(u-x)*.36)+rand(-8,9)
            r=rand(5,21)
            oval(sky[8],u,v,r,r)
            oval(sky[7],u+2,v+2,r-2,r-2)
            oval(sky[6],u+4,v+5,r-4,r-4)
            oval(sky[5],u+5,v+8,r-5,r-5)
            for j in range(3):
                oval(sky[7],u+j*4,v-r+8,rand(2,6),rand(2,6))
            line(sky[8],u+r*.34,v-r+3,u+r*.74,v-r*.74)
    # Towers of the upper city and an elevated guideway, behind the college.
    for i in range(32):
        x=rand(0,639)
        h=rand(28,69)
        box(city[3],x,166-h,11,h)
        box(city[4],x+1,166-h,4,h)
    for x,y,w in [(31,57,24),(182,72,16),(224,45,24),(273,84,16),(371,71,25),
                  (415,86,11),(492,63,24),(581,77,21),(619,43,21)]:
        for k in [0,1,-1,2,-2]:
            u=x+round(k*w*.39)
            h=y+round(abs(k)**.6*39)
            poly(city[1],u-5,183,u-4,h,u,h-19,u+5,h+9,u+6,186)
            box(city[4],u-3,h,w//8,145)
            box(city[3],u,h-3,3,146)
            box(city[6],u-2,h-9,1,36)
            for j in range(h+5,149,6):
                box(city[2],u+2,j,3,2)
        if x in [224,492,31]:
            loop(city[5],x,y+17,w*1.34,5,0,0,360,n=2)
            loop(city[6],x,y+18,w*1.3,4,0,0,180)
    line(city[1],0,106,640,68,n=6)
    line(city[5],0,104,640,66,n=3)
    for x in range(26,640,89):
        y=round(107-.059*x)
        poly(city[2],x,y,x+15,y,x+5,y+17,x+4,172,x-3,172,x-4,y+16,x-15,y)
        box(city[4],x-3,y+9,4,131)
    box(leaf[2],0,208,640,80)
    shade(leaf,1.6+2.5*fbm(X/69,Y/13)+1.8*fbm(X/12,Y/3),Y>236)
    for w,col in [(132,stone[2]),(120,stone[3])]:
        poly(col,271,238,369,238,320+w,291,320-w,291)
    for j in range(380):
        y=rand(247,288)
        w=round(37+1.36*(y-237))
        box(pick(stone[2:5]),rand(320-w,320+w),y,rand(1,5),1)
    for x in [-2,-1,0,1,2]:
        line(stone[2],320+x*19,245,320+x*33,287)
    for y in [247,252,259,269,282]:
        box(stone[2],309-(y-224)*1.5,y,22+3*(y-224),1)
        box(stone[4],309-(y-224)*1.5,y+1,22+3*(y-224),1)

    def brick(x,y,w,h):
        box(red[2],x,y,w,h)
        for v in range(y,y+h-2,4):
            for u in range(x+v%8,v%8+x+w-9,9):
                box(pick([red[2],red[3],red[3],red[3],red[4]]),u,v,8,3)

    def arch(x,y,w,h):
        r=w//2
        oval(stone[4],x,y,r+2,r+3)
        box(stone[3],x-r-2,y,w+5,h)
        oval(slate[0],x,y,r,r)
        box(slate[0],x-r,y,w+1,h)
        box(slate[2],x-r+1,y+1,w-1,h-2)
        box(slate[3],x-r+3,y+2,w-6,h-4)
        box(slate[4],x-r+2,y+2,2,h-6)
        for i in range(4):
            box(pick(slate[2:5]),x+rand(-r+1,r-3),y+rand(2,h-3),rand(1,3),1)
        if w>16:
            for i in (-1,1):
                line(stone[2],x+i*r*.55,y-r*.7,x+i*r*.55,y+h)
                line(stone[3],x,y,x+i*r*.73,y-r*.73)
        if w>24:
            for i in [-1,0,1]:
                box(stone[4],x+i*9-2,y+7,4,4)
                box(stone[5],x+i*9-1,y+6,2,6)
        line(stone[1],x,y-r,x,y+h-1)
        line(stone[2],x-r,y,x+r,y)
        line(stone[2],x-r,y+h//2,x+r,y+h//2)
        box(stone[5],x-r-3,y+h,w+7,2)
        box(red[1],x-r-3,y+h+2,w+7,2)
        box(stone[5],x-1,y-r-4,3,4)

    def roof(x,y,w,h,inset):
        poly(red[0],x-4,y+2,x+inset,y-h,x+w-inset,y-h,x+w+4,y+2)
        for j in range(0,h,3):
            a=inset*j//h
            box(red[2],x+a,y-j-2,w-2*a,3)
            box(red[4],x+a,y-j-2,w-2*a,1)
            for k in range(x+a,x+w-a,5):
                box(pick(red[3:6]),k,y-j-1,2,2)
        box(stone[4],x+inset,y-h-1,w-2*inset,2)
        box(stone[5],x-3,y,w+6,2)
        box(stone[2],x-2,y+2,w+4,4)
        box(red[1],x,y+6,w,4)

    def column(x,y,h):
        box(stone[0],x-3,y+2,12,h)
        box(stone[3],x-5,y,10,h)
        box(stone[5],x-4,y,5,h)
        for d in (-2,0,2):
            box(stone[4],x+d,y+5,1,h-10)
        for v in (y,y+h-7):
            box(stone[5],x-8,v,16,7)
            box(stone[3],x-7,v+2,14,2)
            box(stone[2],x-6,v+5,12,2)

    # Windows on the two long wings use a common module.
    brick(21,136,598,95)
    box(stone[3],21,209,598,26)
    roof(24,138,592,18,17)
    for x in range(34,613,26):
        arch(x,157,12,12)
        arch(x,187,12,10)
        arch(x,216,14,16)
    for y in (173,202,235):
        box(stone[3],18,y,604,4)
        box(stone[5],18,y,604,1)
    for x in [95,545]:
        brick(x-42,116,84,117)
        box(red[1],x+36,120,6,119)
        box(stone[3],x-42,202,84,36)
        for u in (x-28,x,x+28):
            arch(u,138,14,18)
            arch(u,179,14,13)
            arch(u,215,16,20)
        for y in [162,198]:
            box(stone[4],x-44,y,88,4)
            box(stone[5],x-43,y,86,1)
        roof(x-44,111,88,20,35)
        box(slate[1],x-10,84,20,6)
        box(stone[3],x-4,77,8,9)
        poly(city[6],x,49,x+8,69,x,82,x-8,69)
        poly(city[2],x,52,x+6,69,x,79)
        poly(city[4],x,52,x-6,69,x,70)
        loop(city[5],x,70,13,4)
    brick(249,132,142,108)
    box(red[1],256,139,128,98)
    arch(320,169,38,32)
    for x in (281,359):
        arch(x,167,15,29)
    box(stone[3],249,203,142,33)
    for x in (289,320,351):
        arch(x,215,20,18)
        box(red[3],x-12,209,25,6)
        box(red[4],x-9,206,19,5)
        box(red[5],x-7,205,15,3)
        box(stone[2],x-11,221,23,1)
    for x in (259,277,298,342,363,381):
        column(x,136,68)
    for y,w in [(133,152),(139,146),(201,146),(236,148),(240,156),(244,164)]:
        box(stone[2],320-w//2,y,w,4)
        box(stone[5],320-w//2,y,w,2)
    for i,(dy,c) in enumerate([(0,red[0]),(3,stone[5]),(7,stone[2]),(11,stone[4]),(15,stone[3])]):
        poly(c,239+8*i,133,320,85+dy,401-8*i,133)
    box(stone[5],243,132,154,3)
    for r,c in [(16,stone[2]),(14,stone[5]),(12,red[1]),(10,slate[1])]:
        oval(c,320,116,r,r)
    for i in range(12):
        dot(stone[5],320+9*sin(i*pi/6),116+9*cos(i*pi/6))
    line(stone[5],314,113,320,116,325,111,n=2)
    oval(stone[6],320,116,1,1)
    for s in [-1,1]:
        for j in range(6):
            box(stone[1],320+(22+j*5)*s,127-j%2*3,3,3)
            box(stone[5],320+(22+j*5)*s,126-j%2*3,3,2)
        x=320+28*s
        box(red[2],x-5,143,11,27)
        box(red[4],x-4,143,8,24)
        poly(red[4],x-4,167,x,174,x+4,167)
        poly(stone[5],x-3,154,x,149,x+3,154,x,159)
    # Fibre-optic pylons and ornamental gardens flank the steps.
    for x in (235,405):
        for w,r,c in [(12,23,slate[0]),(9,20,slate[4]),(7,19,slate[1]),(4,14,city[2])]:
            oval(c,x,217,w,r)
        poly(city[5],x,203,x+3,217,x,231,x-3,217)
        box(slate[0],x-12,235,25,6)
        box(slate[4],x-10,236,21,2)
        box(slate[0],x-3,190,7,7)
        poly(city[5],x,185,x+4,191,x,196,x-4,191)
        line(city[3],x-3,191,x,193,x+3,191)

    def tree(x,y,r):
        box(red[0],x-4,y-r,9,r)
        for i in range(5):
            u=x+rand(-r,r)
            line(red[0],x,y-8,u,y-r-5,n=4)
            line(red[3],x-2,y-8,u-1,y-r-5)
        # Each bough is painted from shadow upward, in overlapping broad clusters.
        clusters=[]
        for k in range(130):
            u,v=rand(-r,r),rand(-r,r)
            if u*u+v*v>(r-1)**2:
                continue
            clusters.append((x+u*.83,y+v*.81-1.25*r,rand(4,r//3),int(v<-r*.35)))
        for k in range(4):
            for u,v,r0,sun in clusters:
                j=rand(-1,2)
                rr=max(1,r0-k)
                x1,y1=u-k*1.6,v-k*2.2
                oval(leaf[k+sun],x1,y1,rr,rr*.83)
                for i in range(9):
                    box(pick(leaf[k:k+3]),x1+rand(-rr,rr),y1+rand(-rr,rr),rand(1,4),rand(1,3))
        for u,v,rr,sun in clusters:
            if chance()<.33:continue
            for i in range(12):
                col=pick(leaf[4:6+sun] if i<4 else leaf[1:4])
                x1=u+rand(-rr,rr)-i%3
                y1=v+rand(-rr,0)-rr//2+(i>3)*6
                box(col,x1,y1,rand(1,4),rand(1,3))
                dot(col,x1+2,y1-1)
        for u,v,rr,sun in clusters:
            if sun:
                for i in range(5):
                    x1=u-rand(0,rr)-2
                    y1=v-rand(1,rr)-3
                    box(pick(leaf[5:]),x1,y1,rand(1,4),rand(1,2))

    for x in (26,131,181,459,509,614):
        tree(x,245,rand(25,37))
    for x in [0,66,167,371,456,560]:
        oval(leaf[1],x+39,247,38,6)
        for i in range(120):
            u=x+rand(0,75)
            v=rand(239,248)
            oval(pick(leaf[2:5] if v>243 else leaf[3:6]),u,v,rand(1,4),2)
    for x in (4,643):
        tree(x,258,66)
    for x in [49,138,202,438,519,584]:
        for i in range(6):
            u,v=x+rand(-10,10),rand(241,245)
            box(red[4],u,v,2,2)
            dot(red[6],u,v-1)
    for x in [78,119,454,512,575]:
        for i in range(4):
            u,v=x+i*5-3,253+round(sin(i)*2)
            box(leaf[1],u,v,rand(4,17),1)
    for i in range(524):
        x=rand(0,639)
        if abs(x-320)>122:
            box(pick(leaf[2:5]),x,rand(254,286),rand(1,7),1)

# Hand-coloured lighting banks. Each emitter uses the same colour indices
# as the others on its plate, so the palette stays small even in the glows.
def lighting(stage):
    glow = np.zeros((H,W))

    def lamp(x,y,w,h,brightness=1):
        i,j = max(0,x-w),min(W,x+w+1)
        u,v = max(0,y-h),min(H,y+h+1)
        r = np.hypot((X[u:v,i:j]-x)/w,(Y[u:v,i:j]-y)/h)
        glow[u:v,i:j] += np.maximum(0,1-r)**1.77*brightness

    if stage==0:
        for x,y in [(38,64),(98,122),(153,43),(483,44),(595,146),(563,228),(148,266)]:
            lamp(x,y,27,26,1.35)
        lamp(447,101,199,128,1.05)
        lamp(317,236,203,73,.35)
        lamp(324,296,155,37,.39)
    elif stage==1:
        lamp(326,12,282,179,.64)
        lamp(298,238,109,60,.64)
        for x,y,w in [(143,154,62),(470,161,61),(244,186,36),(374,192,39),(529,133,31)]:
            lamp(x,y,w,33,.68)
        for x in (25,615):
            lamp(x,224,34,96,1.12)
    elif stage==2:
        lamp(275,139,242,138,.81)
        lamp(105,92,82,73,.57)
        lamp(537,134,159,105,.71)
        lamp(288,300,118,29,.39)
        for x in (39,135,218,401,501,565,589):
            lamp(x,239,23,33,.69)
            box(L[1],x-2,238,5,2)
    elif stage==3:
        for x,y in [(148,53),(223,36),(429,98),(466,174)]:
            lamp(x,y,68,62,1.06)
        lamp(343,198,168,48,.69)
        lamp(556,33,113,70,.72)
        lamp(329,293,145,40,.43)
    elif stage==4:
        lamp(319,125,169,122,.69)
        lamp(320,204,126,34,1.1)
        lamp(320,295,94,30,.54)
        for x in (32,97,526,606):
            lamp(x,263,58,87,.61)
    elif stage==5:
        lamp(338,129,278,149,.76)
        lamp(174,112,68,42,.71)
        lamp(407,295,105,35,.53)
    else:
        for x in (235,405):
            lamp(x,217,35,39,1.16)
        lamp(366,82,238,109,.73)
        for x in (95,545):
            lamp(x,62,56,59,1.05)
    for x in range(0,640,80):
        if ((x-40)//80)%2 or stage==4:
            lamp(x,340,30,11,.63)

    light=np.array([(60,28,14),(11,56,63),(54,24,9),(15,49,91),
                    (4,61,29),(55,24,44),(28,51,64)])[stage]
    raw=np.array(image,dtype=int)
    lit=np.clip(raw+light,0,255)
    # Screen hand-inked pools of light and preserve the crisp highlights.
    alpha=np.clip(glow*1.65-.46,0,1)
    mask=(alpha>DITHER+.5) & (glow>.26)
    image.paste(Image.fromarray(lit.astype('uint8')),(0,0),Image.fromarray(mask))


PLATES = [
    ('090c21 191831 262640 363558 474165 6f6075','a24d3b ff913b ffe880'),
    ('060e26 101e3e 162e4a 204164 315571 4e8098','127d91 43c5c0 b8fff1'),
    ('140c27 261433 412443 512d52 6a3c5a 975363','984650 fb7357 ffb66e'),
    ('070b21 101932 1d2848 27385d 384e7b 5578a5','1c69ce 39c7ff a4ffff'),
    ('040f20 082533 0f3641 164c50 1b5e61 338274','168457 32df90 adff97'),
    ('100b23 251739 37234e 4a2f62 65396b 95547b','b63f65 f67764 ffd690'),
    ('0c1632 1b2850 30406b 394d79 476290 6990ac','2c95b8 58dffe c5fff6'),
]


def plate(i):
    global image, pen, field, M, L
    M,L = (inks(colors) for colors in PLATES[i])
    image = Image.new('RGB',(W,H))
    pen = ImageDraw.Draw(image)
    rng.seed(i+384)
    field = np.random.default_rng(560+i).random((128,128))
    [ark, trench, industries, gate, orbits, white_hole, campus][i]()
    deck(i)
    lighting(i)
    return image


if __name__ == '__main__':
    atlas = Image.new('RGB',(2*W,3*H))
    for stage in range(6):
        atlas.paste(plate(stage),((stage%2)*W,(stage//2)*H))
    atlas.save(ROOT/'arenas.webp', lossless=True, method=6)
    plate(6).save(ROOT/'campus.webp', lossless=True, method=6)
