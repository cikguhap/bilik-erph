# Model pentas konsert Bilik Bahasa (Sir Azwan), dijana dengan Blender tanpa paparan.
# Guna: python3 alat/bina-pentas.py aset/pentas.glb   (perlukan `pip install bpy`)
# Koordinat ditulis seperti Three.js (x kanan, y atas, z ke hadapan); P() menukarnya kepada Blender.
import math
import sys

import bpy  # mesti diimport sebelum bmesh dan mathutils
import bmesh
from mathutils import Matrix, Vector

TAU = math.tau
bpy.ops.wm.read_factory_settings(use_empty=True)

# nama bahan: (warna linear, kekasaran, logam). Bahan "led-*" dilukis tanpa bayang dalam portal.
BAHAN = {
    'dek': ((0.035, 0.045, 0.062), 0.30, 0.45),
    'tepi': ((0.012, 0.016, 0.026), 0.42, 0.65),
    'logam': ((0.30, 0.33, 0.37), 0.32, 0.90),
    'gelap': ((0.010, 0.012, 0.016), 0.55, 0.40),
    'gril': ((0.050, 0.055, 0.065), 0.45, 0.75),
    'led-cyan': ((0.016, 0.65, 0.85), 0.5, 0.0),
    'led-oren': ((0.96, 0.29, 0.045), 0.5, 0.0),
    'led-pink': ((0.90, 0.17, 0.47), 0.5, 0.0),
}
M = {}
for nama, (warna, kasar, logam) in BAHAN.items():
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*warna, 1)
    b.inputs['Roughness'].default_value = kasar
    b.inputs['Metallic'].default_value = logam
    M[nama] = m


def P(x, y, z):
    return Vector((x, -z, y))


bahagian = {}  # (kumpulan, bahan) -> bmesh


def bm_untuk(kumpulan, bahan):
    return bahagian.setdefault((kumpulan, bahan), bmesh.new())


def salin(kumpulan, bahan, sumber, matriks):
    """Gabungkan sumber (bmesh) ke dalam bahagian selepas ditransformasi."""
    sumber.transform(matriks)
    me = bpy.data.meshes.new('t')
    sumber.to_mesh(me)
    sumber.free()
    bm_untuk(kumpulan, bahan).from_mesh(me)
    bpy.data.meshes.remove(me)


def kotak(kumpulan, bahan, saiz, pusat, putar_y=0.0, serong=0.012, condong=0.0):
    sx, sy, sz = saiz
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sz, sy), verts=bm.verts)
    if serong:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(serong, min(saiz) * 0.3), segments=1, affect='EDGES')
    mat = Matrix.Translation(P(*pusat)) @ Matrix.Rotation(putar_y, 4, 'Z') @ Matrix.Rotation(condong, 4, 'X')
    salin(kumpulan, bahan, bm, mat)


def rod(kumpulan, bahan, a, b, r, sisi=6):
    a, b = P(*a), P(*b)
    d = b - a
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=sisi, radius1=r, radius2=r, depth=d.length)
    salin(kumpulan, bahan, bm, Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())


def cakera(kumpulan, bahan, r, pusat, tebal, paksi='z', sisi=20, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=sisi, radius1=r, radius2=r if r2 is None else r2, depth=tebal)
    mat = Matrix.Translation(P(*pusat))
    if paksi == 'z':  # menghadap hadapan
        mat = mat @ Matrix.Rotation(math.pi / 2, 4, 'X')
    salin(kumpulan, bahan, bm, mat)


def pusing(kumpulan, bahan, profil, sisi=72, a0=0.0, a1=TAU):
    """Permukaan putaran: profil = [(jejari, tinggi), ...] dari luar-bawah ke dalam-atas."""
    bm = bmesh.new()
    penuh = abs(a1 - a0 - TAU) < 1e-6
    n = sisi if penuh else sisi + 1
    lajur = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / sisi
        lajur.append([bm.verts.new(P(math.sin(a) * r, y, math.cos(a) * r)) for r, y in profil])
    for i in range(sisi):
        L, R = lajur[i], lajur[(i + 1) % n]
        for j in range(len(profil) - 1):
            bm.faces.new((L[j], R[j], R[j + 1], L[j + 1]))
    salin(kumpulan, bahan, bm, Matrix.Identity(4))


def jalur(kumpulan, bahan, r0, r1, y, sisi=96, a0=0.0, a1=TAU):
    pusing(kumpulan, bahan, [(r1, y), (r0, y)], sisi, a0, a1)


# ---------- Pelantar: dua tingkat, panel dek, jalur LED dan monitor kaki ----------
pusing('tapak', 'tepi', [(2.82, 0.0), (2.82, 0.22), (2.78, 0.26), (2.62, 0.26)])
pusing('tapak', 'tepi', [(2.62, 0.26), (2.62, 0.66), (2.57, 0.71), (0.0, 0.71)])
# panel dek berasingan dengan alur di antaranya
for r0, r1, bil in ((0.18, 0.86, 8), (0.96, 1.66, 14), (1.78, 2.46, 22)):
    for i in range(bil):
        a = i * TAU / bil
        celah = 0.012 / r1
        jalur('tapak', 'dek', r0, r1, 0.722, 6, a + celah, a + TAU / bil - celah)
jalur('tapak', 'led-pink', 0.89, 0.925, 0.724)
jalur('tapak', 'led-cyan', 1.70, 1.735, 0.724)
jalur('tapak', 'led-oren', 2.50, 2.555, 0.724)
pusing('tapak', 'led-cyan', [(2.835, 0.10), (2.835, 0.135)], 96)
pusing('tapak', 'logam', [(2.63, 0.62), (2.645, 0.64), (2.63, 0.66)], 96)
# rusuk menegak dan celah cahaya pada dinding pelantar
for i in range(40):
    a = i * TAU / 40
    s, c = math.sin(a), math.cos(a)
    kotak('tapak', 'logam', (0.05, 0.38, 0.05), (s * 2.625, 0.45, c * 2.625), a, 0.01)
    b = a + TAU / 80
    kotak('tapak', 'led-oren' if i % 2 else 'led-pink', (0.20, 0.03, 0.02),
          (math.sin(b) * 2.622, 0.45, math.cos(b) * 2.622), b, 0)
# monitor baji di tepi hadapan (penyanyi berdiri di tengah)
for a in (-0.78, -0.26, 0.26, 0.78):
    s, c = math.sin(a), math.cos(a)
    kotak('tapak', 'gelap', (0.50, 0.17, 0.30), (s * 2.24, 0.80, c * 2.24), a, 0.03)
    kotak('tapak', 'gril', (0.42, 0.012, 0.22), (s * 2.22, 0.892, c * 2.22), a, 0)
    kotak('tapak', 'led-cyan', (0.16, 0.018, 0.012), (s * 2.395, 0.775, c * 2.395), a, 0)


# ---------- Kekuda segi empat lurus ----------
def kekuda(kumpulan, a, b, lebar, n, r=0.028):
    a, b = Vector(a), Vector(b)
    arah = (b - a).normalized()
    u = Vector((0, 0, 1)) if abs(arah.z) < 0.9 else Vector((1, 0, 0))
    u = (u - arah * u.dot(arah)).normalized()
    v = arah.cross(u)
    h = lebar / 2
    penjuru = [u * h + v * h, -u * h + v * h, -u * h - v * h, u * h - v * h]
    for p in penjuru:
        rod(kumpulan, 'logam', a + p, b + p, r, 8)
    for i in range(n + 1):
        q = a.lerp(b, i / n)
        for j in range(4):
            rod(kumpulan, 'logam', q + penjuru[j], q + penjuru[(j + 1) % 4], r * 0.55, 5)
            if i < n:
                q2 = a.lerp(b, (i + 1) / n)
                k = (i + j) % 2
                rod(kumpulan, 'logam', q + penjuru[(j + k) % 4], q2 + penjuru[(j + 1 - k) % 4], r * 0.55, 5)


# ---------- Menara lampu (asal di kaki; diletak pada x = +-5) ----------
kekuda('menara', (0, 0.12, 0), (0, 5.5, 0), 0.34, 11)
kotak('menara', 'gelap', (0.74, 0.12, 0.74), (0, 0.06, 0), 0, 0.03)
kotak('menara', 'tepi', (0.46, 0.12, 0.46), (0, 5.56, 0), 0, 0.02)
for k in range(5):
    y = 1.1 + k * 1.05
    kotak('menara', 'gelap', (0.36, 0.36, 0.06), (0, y, 0.19), 0, 0.02)
    cakera('menara', 'logam', 0.17, (0, y, 0.228), 0.02)
    cakera('menara', 'gelap', 0.142, (0, y, 0.236), 0.012)
    kotak('menara', 'gelap', (0.38, 0.03, 0.16), (0, y + 0.2, 0.27), 0, 0.006, -0.25)


# ---------- Latar: bingkai skrin, tiang LED, kekuda atas, pembesar suara ----------
for y, t in ((4.79, 0.18), (0.91, 0.18)):
    kotak('latar', 'tepi', (8.5, t, 0.22), (0, y, -0.04), 0, 0.035)
for x in (-4.16, 4.16):
    kotak('latar', 'tepi', (0.18, 4.06, 0.22), (x, 2.85, -0.04), 0, 0.035)
kotak('latar', 'gelap', (8.5, 4.06, 0.08), (0, 2.85, -0.14), 0, 0)
kotak('latar', 'led-cyan', (8.04, 0.025, 0.02), (0, 4.715, 0.075), 0, 0)
kotak('latar', 'led-oren', (8.04, 0.025, 0.02), (0, 0.985, 0.075), 0, 0)
for x in (-4.045, 4.045):
    kotak('latar', 'led-pink', (0.022, 3.7, 0.02), (x, 2.85, 0.075), 0, 0)
kekuda('latar', (-4.35, 5.12, -0.05), (4.35, 5.12, -0.05), 0.28, 20, 0.022)
# lampu kecil tergantung pada kekuda atas
for i in range(9):
    x = -3.6 + i * 0.9
    rod('latar', 'logam', (x, 5.0, 0.04), (x, 4.93, 0.1), 0.018)
    cakera('latar', 'gelap', 0.085, (x, 4.91, 0.13), 0.14, 'z', 16, 0.06)
    cakera('latar', ('led-cyan', 'led-pink', 'led-oren')[i % 3], 0.045, (x, 4.91, 0.206), 0.008)
# skirt pentas belakang bertingkat di bawah skrin
kotak('latar', 'tepi', (8.5, 0.62, 0.34), (0, 0.31, -0.05), 0, 0.05)
for i in range(34):
    x = -4.0 + i * (8.0 / 33)
    kotak('latar', ('led-oren', 'led-pink', 'led-cyan')[i % 3], (0.045, 0.34, 0.015), (x, 0.33, 0.128), 0, 0)
# tindanan pembesar suara di kiri dan kanan
for sisi in (-1, 1):
    x = sisi * 4.3
    pz = 0.55
    y = 0.0
    for tinggi, lebar, r in ((0.78, 0.82, 0.29), (0.62, 0.74, 0.22), (0.50, 0.66, 0.15)):
        ry = -sisi * 0.22
        kotak('latar', 'gelap', (lebar, tinggi - 0.02, 0.52), (x, y + tinggi / 2, pz), ry, 0.04)
        n = Vector((math.sin(ry), 0, math.cos(ry)))
        c = Vector((x, y + tinggi / 2, pz)) + n * 0.262
        for rr, d, mat in ((r, 0.0, 'logam'), (r * 0.9, 0.006, 'gril'), (r * 0.56, 0.012, 'gelap'), (r * 0.2, 0.018, 'logam')):
            bm = bmesh.new()
            bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=rr, radius2=rr, depth=0.012)
            salin('latar', mat, bm, Matrix.Translation(P(*(c + n * d))) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        y += tinggi


# ---------- Gelang kekuda di atas pentas (asal di pusat gelang) ----------
def titik(a, r, y):
    return Vector((math.sin(a) * r, y, math.cos(a) * r))


N = 36
for i in range(N):
    a, b = i * TAU / N, (i + 1) * TAU / N
    for r in (3.17, 3.43):
        for y in (-0.12, 0.12):
            rod('gelang', 'logam', titik(a, r, y), titik(b, r, y), 0.024, 7)
    for y in (-0.12, 0.12):
        rod('gelang', 'logam', titik(a, 3.17, y), titik(a, 3.43, y), 0.013, 5)
        rod('gelang', 'logam', titik(a, 3.17 if i % 2 else 3.43, y), titik(b, 3.43 if i % 2 else 3.17, y), 0.013, 5)
    for r in (3.17, 3.43):
        rod('gelang', 'logam', titik(a, r, -0.12), titik(a, r, 0.12), 0.013, 5)
        rod('gelang', 'logam', titik(a, r, -0.12 if i % 2 else 0.12), titik(b, r, 0.12 if i % 2 else -0.12), 0.013, 5)
for i in range(12):
    a = i * TAU / 12 + 0.13
    c = titik(a, 3.3, -0.2)
    kotak('gelang', 'gelap', (0.2, 0.08, 0.2), c, a, 0.02)
    cakera('gelang', 'tepi', 0.09, c + Vector((0, -0.13, 0)), 0.16, 'y', 14, 0.11)
    cakera('gelang', ('led-cyan', 'led-pink', 'led-oren')[i % 3], 0.055, c + Vector((0, -0.215, 0)), 0.008, 'y', 14)

# ---------- Cantum mengikut kumpulan dan eksport ----------
jumlah = 0
for kumpulan in ('tapak', 'latar', 'menara', 'gelang'):
    obj = []
    for (k, bahan), bm in bahagian.items():
        if k != kumpulan:
            continue
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if bahan in ('gelap', 'logam') else None
        me = bpy.data.meshes.new(f'{k}-{bahan}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(M[bahan])
        me.calc_loop_triangles()
        jumlah += len(me.loop_triangles)
        o = bpy.data.objects.new(f'{k}-{bahan}', me)
        bpy.context.collection.objects.link(o)
        obj.append(o)
    induk = bpy.data.objects.new(kumpulan, None)
    bpy.context.collection.objects.link(induk)
    for o in obj:
        o.parent = induk
print('segi tiga:', jumlah)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format='GLB', export_yup=True, export_texcoords=False,
                          export_apply=False, export_animations=False)
