/* Cloth for tools/wear, compiled by cut.py the first time it is needed (g++ -O3 -march=native -fopenmp -shared -fPIC).
   What it does: threads that hardly stretch, that shear, and that bend with the stiffness of the real cloth; seams that close; every layer resting on the
   skin and on the layer under it with friction; creases that stay when a limb has been bent for a while (the rest angle of a fold drifts).
   How: small time steps with one pass over the constraints in each (extended position-based dynamics). Contacts are looked up once a frame with a tree of
   boxes and solved in every small step. The same tree gives the shade (rays to the open air) and the quick pictures. All lengths in metres, kilograms, seconds. */
#include <vector>
#include <cmath>
#include <cstring>
#include <algorithm>
#include <cstdint>
#include <omp.h>
typedef double D;
struct V { D x, y, z; V() {} V(D a, D b, D c) : x(a), y(b), z(c) {} };
static inline V operator+(V a, V b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V operator-(V a, V b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V operator*(V a, D s) { return V(a.x * s, a.y * s, a.z * s); }
static inline D dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline D len(V a) { return std::sqrt(dot(a, a)); }
static inline V unit(V a) { D l = len(a); return l > 1e-30 ? a * (1 / l) : V(0, 0, 0); }

/* ---------- a tree of boxes over triangles: nearest point, all within a distance, rays ---------- */
struct Tree {
  struct N { float lo[3], hi[3]; int a, n; };          /* n > 0: a leaf of n triangles from a; else children a, a + 1 */
  std::vector<N> nd; std::vector<int> id; const int* T = 0; const V* P = 0; int nt = 0;
  void build(const V* p, const int* t, int m) {
    P = p; T = t; nt = m; id.resize(m); std::vector<V> c(m); for (int i = 0; i < m; i++) { id[i] = i; c[i] = (p[t[3 * i]] + p[t[3 * i + 1]] + p[t[3 * i + 2]]) * (1 / 3.); }
    nd.clear(); nd.reserve(2 * m + 2); if (!m) return; nd.push_back(N()); split(0, 0, m, c); refit(p);
  }
  void split(int k, int a, int n, std::vector<V>& c) {
    if (n <= 4) { nd[k].a = a; nd[k].n = n; return; }
    V lo(1e9, 1e9, 1e9), hi(-1e9, -1e9, -1e9); for (int i = a; i < a + n; i++) { V q = c[id[i]]; lo = V(std::min(lo.x, q.x), std::min(lo.y, q.y), std::min(lo.z, q.z)); hi = V(std::max(hi.x, q.x), std::max(hi.y, q.y), std::max(hi.z, q.z)); }
    V e = hi - lo; int ax = e.x > e.y ? (e.x > e.z ? 0 : 2) : (e.y > e.z ? 1 : 2); int h = n / 2;
    std::nth_element(id.begin() + a, id.begin() + a + h, id.begin() + a + n, [&](int i, int j) { return (&c[i].x)[ax] < (&c[j].x)[ax]; });
    int ch = nd.size(); nd.push_back(N()); nd.push_back(N()); nd[k].a = ch; nd[k].n = 0; split(ch, a, h, c); split(ch + 1, a + h, n - h, c);
  }
  void refit(const V* p) {
    P = p; for (int k = (int)nd.size() - 1; k >= 0; k--) { N& q = nd[k]; for (int d = 0; d < 3; d++) { q.lo[d] = 1e9; q.hi[d] = -1e9; }
      if (q.n) for (int i = q.a; i < q.a + q.n; i++) for (int j = 0; j < 3; j++) { const D* v = &p[T[3 * id[i] + j]].x; for (int d = 0; d < 3; d++) { q.lo[d] = std::min(q.lo[d], (float)(v[d] - 1e-6)); q.hi[d] = std::max(q.hi[d], (float)(v[d] + 1e-6)); } }
      else for (int j = 0; j < 2; j++) { N& c = nd[q.a + j]; for (int d = 0; d < 3; d++) { q.lo[d] = std::min(q.lo[d], c.lo[d]); q.hi[d] = std::max(q.hi[d], c.hi[d]); } } } }
  static D box2(const N& q, V p) { D s = 0; const D* v = &p.x; for (int d = 0; d < 3; d++) { D e = v[d] < q.lo[d] ? q.lo[d] - v[d] : v[d] > q.hi[d] ? v[d] - q.hi[d] : 0; s += e * e; } return s; }
  static V closest(V p, V a, V b, V c, D* w) {
    V ab = b - a, ac = c - a, ap = p - a; D d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) { w[0] = 1; w[1] = w[2] = 0; return a; }
    V bp = p - b; D d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) { w[1] = 1; w[0] = w[2] = 0; return b; }
    D vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { D t = d1 / (d1 - d3); w[0] = 1 - t; w[1] = t; w[2] = 0; return a + ab * t; }
    V cp = p - c; D d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) { w[2] = 1; w[0] = w[1] = 0; return c; }
    D vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { D t = d2 / (d2 - d6); w[0] = 1 - t; w[1] = 0; w[2] = t; return a + ac * t; }
    D va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { D t = (d4 - d3) / ((d4 - d3) + (d5 - d6)); w[0] = 0; w[1] = 1 - t; w[2] = t; return b + (c - b) * t; }
    D s = 1 / (va + vb + vc), v = vb * s, u = vc * s; w[0] = 1 - v - u; w[1] = v; w[2] = u; return a + ab * v + ac * u;
  }
  template <class F> void within(V p, D r, F f) const {          /* f(triangle, squared distance, weights) returns the distance to go on looking within */
    if (nd.empty()) return; int st[96], n = 0; st[n++] = 0; D r2 = r * r;
    while (n) { const N& q = nd[st[--n]]; if (box2(q, p) > r2) continue;
      if (q.n) for (int i = q.a; i < q.a + q.n; i++) { int t = id[i]; D w[3]; V c = closest(p, P[T[3 * t]], P[T[3 * t + 1]], P[T[3 * t + 2]], w); V e = p - c; D d2 = dot(e, e); if (d2 <= r2) { D nr = f(t, d2, w); r2 = nr * nr; } }
      else { D a = box2(nd[q.a], p), b = box2(nd[q.a + 1], p); if (a < b) { st[n++] = q.a + 1; st[n++] = q.a; } else { st[n++] = q.a; st[n++] = q.a + 1; } } } }
  int ray(V o, V d, D far, D* tt, D* w, bool any, int skip = -1) const {
    if (nd.empty()) return -1; int st[96], n = 0, best = -1; st[n++] = 0; V inv(1 / (std::fabs(d.x) > 1e-12 ? d.x : 1e-12), 1 / (std::fabs(d.y) > 1e-12 ? d.y : 1e-12), 1 / (std::fabs(d.z) > 1e-12 ? d.z : 1e-12));
    auto hit = [&](const N& q) { D a = 0, b = far; const D* oo = &o.x, * ii = &inv.x; for (int k = 0; k < 3; k++) { D u = (q.lo[k] - oo[k]) * ii[k], v = (q.hi[k] - oo[k]) * ii[k]; if (u > v) std::swap(u, v); a = std::max(a, u); b = std::min(b, v); } return a <= b ? a : 1e30; };
    while (n) { const N& q = nd[st[--n]]; if (hit(q) > far) continue;
      if (q.n) for (int i = q.a; i < q.a + q.n; i++) { int t = id[i]; if (t == skip) continue; V a = P[T[3 * t]], e1 = P[T[3 * t + 1]] - a, e2 = P[T[3 * t + 2]] - a, h = cross(d, e2); D det = dot(e1, h); if (std::fabs(det) < 1e-18) continue; D f = 1 / det; V s = o - a; D u = f * dot(s, h); if (u < 0 || u > 1) continue; V g = cross(s, e1); D v = f * dot(d, g); if (v < 0 || u + v > 1) continue; D z = f * dot(e2, g); if (z > 1e-7 && z < far) { far = z; best = t; w[0] = 1 - u - v; w[1] = u; w[2] = v; if (any) { *tt = far; return best; } } }
      else { D a = hit(nd[q.a]), b = hit(nd[q.a + 1]); if (a < b) { if (b < 1e29) st[n++] = q.a + 1; st[n++] = q.a; } else { if (a < 1e29) st[n++] = q.a; if (b < 1e29) st[n++] = q.a + 1; } } }
    *tt = far; return best; }
};

/* ---------- the cloth ---------- */
struct Cloth {
  int n, nt; std::vector<V> x, xp, v; std::vector<D> w, off, press, mu; std::vector<int> T, layer, region, tl, tr;    /* tl, tr: layer and region of a triangle */
  std::vector<int> ei, ek; std::vector<D> eL, ea;                 /* threads: two points; length, give; ek 1 = only holds against pulling */
  std::vector<int> bi; std::vector<D> b0, bk, bst;                /* folds: four points; rest angle, stiffness */
  std::vector<int> si; std::vector<D> sL;                         /* seams being closed */
  std::vector<int> near_; std::vector<int> nearAt;                /* points not to be treated as strangers (neighbours in the cloth) */
  std::vector<V> b, bA, bB, bn; std::vector<int> bT; Tree body, self; std::vector<int> bR;
  struct C { int p, t; D a[3], th; }; std::vector<C> cb; struct S { int p, t; D a[3], th, sg; }; std::vector<S> cs;
  D slip = 1;                                                      /* how much of the friction there is (little while the seams are drawn together) */
};
extern "C" {
void* cl_new(int n, const D* x, const D* mass, const D* off, const D* mu, const int* layer, const int* region, int nt, const int* T) {
  Cloth* c = new Cloth; c->n = n; c->nt = nt; c->x.resize(n); std::memcpy((void*)c->x.data(), x, n * 24); c->xp = c->x; c->v.assign(n, V(0, 0, 0)); c->w.resize(n); for (int i = 0; i < n; i++) c->w[i] = mass[i] > 0 ? 1 / mass[i] : 0;
  c->off.assign(off, off + n); c->mu.assign(mu, mu + n); c->press.assign(n, 0); c->layer.assign(layer, layer + n); c->region.assign(region, region + n); c->T.assign(T, T + 3 * nt); c->tl.resize(nt); c->tr.resize(nt);
  for (int t = 0; t < nt; t++) { c->tl[t] = layer[T[3 * t]]; c->tr[t] = region[T[3 * t]]; for (int j = 1; j < 3; j++) if (layer[T[3 * t + j]] < c->tl[t]) c->tl[t] = layer[T[3 * t + j]]; } c->self.build(c->x.data(), c->T.data(), nt); return c; }
void cl_slip(void* h, D f) { ((Cloth*)h)->slip = f; }
void cl_free(void* h) { delete (Cloth*)h; }
void cl_threads(void* h, int m, const int* ij, const D* L, const D* give, const int* kind) { Cloth* c = (Cloth*)h; c->ei.assign(ij, ij + 2 * m); c->eL.assign(L, L + m); c->ea.assign(give, give + m); c->ek.assign(kind, kind + m); }
void cl_folds(void* h, int m, const int* q, const D* rest, const D* k) { Cloth* c = (Cloth*)h; c->bi.assign(q, q + 4 * m); c->b0.assign(rest, rest + m); c->bk.assign(k, k + m); }
void cl_seams(void* h, int m, const int* ij, const D* L) { Cloth* c = (Cloth*)h; c->si.assign(ij, ij + 2 * m); c->sL.assign(L, L + m); }
void cl_around(void* h, const int* at, const int* list, int m) { Cloth* c = (Cloth*)h; c->nearAt.assign(at, at + c->n + 1); c->near_.assign(list, list + m); }
void cl_press(void* h, const D* p) { Cloth* c = (Cloth*)h; c->press.assign(p, p + c->n); }
void cl_body(void* h, int n, const D* p, int nt, const int* T) { Cloth* c = (Cloth*)h; c->bB.resize(n); std::memcpy((void*)c->bB.data(), p, n * 24); c->bA = c->bB; c->bT.assign(T, T + 3 * nt); c->bn.resize(n); c->body.build(c->bB.data(), c->bT.data(), nt); }
void cl_get(void* h, D* x) { Cloth* c = (Cloth*)h; std::memcpy(x, c->x.data(), c->n * 24); }
void cl_set(void* h, const D* x, int still) { Cloth* c = (Cloth*)h; std::memcpy((void*)c->x.data(), x, c->n * 24); if (still) std::fill(c->v.begin(), c->v.end(), V(0, 0, 0)); }
void cl_rest(void* h, D* r) { Cloth* c = (Cloth*)h; std::memcpy(r, c->b0.data(), c->b0.size() * 8); }
static D angle(const V* x, const int* q, V* g) {                /* the angle a fold is bent by (0 = flat), and which way each of its four points changes it */
  V e = x[q[1]] - x[q[0]]; D l = len(e); V a = x[q[2]], b = x[q[3]]; V n1 = cross(x[q[0]] - a, x[q[1]] - a), n2 = cross(x[q[1]] - b, x[q[0]] - b); D A = dot(n1, n1), B = dot(n2, n2); if (l < 1e-9 || A < 1e-20 || B < 1e-20) return 1e9;
  g[2] = n1 * (l / A); g[3] = n2 * (l / B); g[0] = n1 * (dot(a - x[q[1]], e) / (l * A)) + n2 * (dot(b - x[q[1]], e) / (l * B)); g[1] = n1 * (dot(x[q[0]] - a, e) / (l * A)) + n2 * (dot(x[q[0]] - b, e) / (l * B));
  V u = n1 * (1 / std::sqrt(A)), w = n2 * (1 / std::sqrt(B)); D co = dot(u, w); co = co > 1 ? 1 : co < -1 ? -1 : co; D t = std::atan2(dot(cross(u, w), e) / l, co); return -t; }
/* one picture-frame's time: the body goes from where it was to `to`. set: how fast folds take a set (1 / s), yieldA: from which angle on */
void cl_step(void* h, const D* to, D dt, int sub, D gx, D gy, D gz, D damp, D set, D yieldA, D reach, int selfc, D seam, D vmax) {
  Cloth& c = *(Cloth*)h; int n = c.n; c.bA = c.bB; std::memcpy((void*)c.bB.data(), to, c.bB.size() * 24); std::vector<V> mid(c.bB.size()); for (size_t i = 0; i < mid.size(); i++) mid[i] = (c.bA[i] + c.bB[i]) * .5;
  c.body.refit(c.bB.data()); std::fill(c.bn.begin(), c.bn.end(), V(0, 0, 0)); for (size_t t = 0; t < c.bT.size(); t += 3) { int i = c.bT[t], j = c.bT[t + 1], k = c.bT[t + 2]; V m = cross(c.bB[j] - c.bB[i], c.bB[k] - c.bB[i]); c.bn[i] = c.bn[i] + m; c.bn[j] = c.bn[j] + m; c.bn[k] = c.bn[k] + m; } for (auto& m : c.bn) m = unit(m);
  /* who touches the skin */
  std::vector<std::vector<Cloth::C>> tb(omp_get_max_threads()); std::vector<std::vector<Cloth::S>> ts(omp_get_max_threads());
  if (selfc == 1) c.self.refit(c.x.data());
  #pragma omp parallel for schedule(dynamic, 256)
  for (int i = 0; i < n; i++) { int me = omp_get_thread_num(); Cloth::C k; k.t = -1; D best = reach; c.body.within(c.x[i], reach, [&](int t, D d2, const D* w) { D d = std::sqrt(d2); if (d < best || k.t < 0) { best = d; k.t = t; k.a[0] = w[0]; k.a[1] = w[1]; k.a[2] = w[2]; } return best; });
    if (k.t >= 0) { k.p = i; k.th = c.off[i]; tb[me].push_back(k); }
    if (selfc != 1) continue; const int* na = &c.near_[c.nearAt[i]]; int nn = c.nearAt[i + 1] - c.nearAt[i]; Cloth::S got[4]; D gd[4]; int m = 0; D look = .0125;
    c.self.within(c.x[i], look, [&](int t, D d2, const D* w) { const int* q = &c.T[3 * t]; for (int j = 0; j < 3; j++) { if (q[j] == i) return look; if (std::binary_search(na, na + nn, q[j])) return look; }
      D th = c.off[i] + (c.off[q[0]] + c.off[q[1]] + c.off[q[2]]) / 3; D d = std::sqrt(d2); bool ord = c.region[i] == c.tr[t] && c.layer[i] != c.tl[t]; if (!ord && d > th + .004) return look; V nm = unit(cross(c.x[q[1]] - c.x[q[0]], c.x[q[2]] - c.x[q[0]])); V p = c.x[q[0]] * w[0] + c.x[q[1]] * w[1] + c.x[q[2]] * w[2]; D s = dot(c.x[i] - p, nm);
      Cloth::S a; a.p = i; a.t = t; a.a[0] = w[0]; a.a[1] = w[1]; a.a[2] = w[2]; a.th = th; a.sg = s >= 0 ? 1 : -1; if (ord) a.sg = c.layer[i] > c.tl[t] ? 1 : -1; else if (std::fabs(s) < .5 * d) return look;
      if (m == 4 && gd[3] <= d) return look; int k = m < 4 ? m++ : 3; while (k > 0 && gd[k - 1] > d) { gd[k] = gd[k - 1]; got[k] = got[k - 1]; k--; } gd[k] = d; got[k] = a; return look; });
    for (int k2 = 0; k2 < m; k2++) ts[me].push_back(got[k2]); }
  c.cb.clear(); if (selfc != 2) c.cs.clear();      /* 2: go on with the contacts between layers found a frame ago */  for (auto& q : tb) c.cb.insert(c.cb.end(), q.begin(), q.end()); if (selfc == 1) for (auto& q : ts) c.cs.insert(c.cs.end(), q.begin(), q.end());
  std::vector<V> pn(n, V(0, 0, 0)); for (auto& k : c.cb) { const int* q = &c.bT[3 * k.t]; pn[k.p] = unit(c.bn[q[0]] * k.a[0] + c.bn[q[1]] * k.a[1] + c.bn[q[2]] * k.a[2]); }
  D hd = dt / sub, ih2 = 1 / (hd * hd), keep = std::exp(-damp * hd), vm = vmax * hd; V G(gx, gy, gz); V* x = c.x.data(); const D* w = c.w.data();
  /* area each point stands for, for pressing */
  std::vector<D> ar; bool pr = false; for (D p : c.press) if (p != 0) { pr = true; break; } if (pr) { ar.assign(n, 0); for (int t = 0; t < c.nt; t++) { const int* q = &c.T[3 * t]; D a = len(cross(x[q[1]] - x[q[0]], x[q[2]] - x[q[0]])) / 6; ar[q[0]] += a; ar[q[1]] += a; ar[q[2]] += a; } }
  for (int s = 0; s < sub; s++) { D f0 = (D)s / sub, f1 = (D)(s + 1) / sub;
    for (int i = 0; i < n; i++) { c.xp[i] = x[i]; if (w[i] <= 0) continue; V a = G; if (pr && c.press[i] != 0) a = a - pn[i] * (c.press[i] * ar[i] * w[i]); V d = (c.v[i] + a * hd) * hd; D l = len(d); if (l > vm) d = d * (vm / l); x[i] = x[i] + d; }
    for (size_t k = 0; k < c.sL.size(); k++) { int i = c.si[2 * k], j = c.si[2 * k + 1]; V d = x[j] - x[i]; D l = len(d), g = l - c.sL[k] * seam, W = w[i] + w[j]; if (g <= 0 || W <= 0) continue; D mv = std::min(g, vm * 2); d = d * (mv / (l * W)); x[i] = x[i] + d * w[i]; x[j] = x[j] - d * w[j]; }
    size_t me = c.eL.size(); for (size_t kk = 0; kk < me; kk++) { size_t k = (s & 1) ? me - 1 - kk : kk; int i = c.ei[2 * k], j = c.ei[2 * k + 1]; V d = x[j] - x[i]; D l2 = dot(d, d), L = c.eL[k]; if (c.ek[k] == 1 && l2 <= L * L) continue; D l = std::sqrt(l2), W = w[i] + w[j] + c.ea[k] * ih2; if (l < 1e-9 || W <= 0) continue; d = d * ((l - L) / (l * W)); x[i] = x[i] + d * w[i]; x[j] = x[j] - d * w[j]; }
    size_t mb = c.b0.size(); for (size_t kk = 0; kk < mb; kk++) { size_t k = (s & 1) ? mb - 1 - kk : kk; if (c.bk[k] <= 0) continue; const int* q = &c.bi[4 * k]; V g[4]; D t = angle(x, q, g); if (t > 100) continue; D C = t - c.b0[k]; if (C > M_PI) C -= 2 * M_PI; if (C < -M_PI) C += 2 * M_PI;
      D sum = 0; for (int j = 0; j < 4; j++) sum += w[q[j]] * dot(g[j], g[j]); D lam = -C / (sum + ih2 / c.bk[k]); for (int j = 0; j < 4; j++) x[q[j]] = x[q[j]] + g[j] * (lam * w[q[j]]);
      if (set > 0 && s == sub - 1 && std::fabs(C) > yieldA) c.b0[k] += (C > 0 ? C - yieldA : C + yieldA) * (1 - std::exp(-set * dt)); }
    for (auto& k : c.cs) { const int* q = &c.T[3 * k.t]; V a = x[q[0]], b = x[q[1]], d = x[q[2]], nm = unit(cross(b - a, d - a)) * k.sg, p = a * k.a[0] + b * k.a[1] + d * k.a[2]; V r = x[k.p] - p; D C = dot(r, nm) - k.th; if (C >= 0) continue; if (C < -.0025) C = -.0025; D W = w[k.p] + w[q[0]] * k.a[0] * k.a[0] + w[q[1]] * k.a[1] * k.a[1] + w[q[2]] * k.a[2] * k.a[2]; if (W <= 0) continue; D l = -C / W;
      x[k.p] = x[k.p] + nm * (l * w[k.p]); for (int j = 0; j < 3; j++) x[q[j]] = x[q[j]] - nm * (l * k.a[j] * w[q[j]]);
      /* friction between two layers */ V mv = (x[k.p] - c.xp[k.p]) - ((x[q[0]] - c.xp[q[0]]) * k.a[0] + (x[q[1]] - c.xp[q[1]]) * k.a[1] + (x[q[2]] - c.xp[q[2]]) * k.a[2]); mv = mv - nm * dot(mv, nm); D m = len(mv); if (m > 1e-12) { D g = std::min(m, .35 * c.slip * -C) / (m * W); x[k.p] = x[k.p] - mv * (g * w[k.p]); for (int j = 0; j < 3; j++) x[q[j]] = x[q[j]] + mv * (g * k.a[j] * w[q[j]]); } }
    for (auto& k : c.cb) { if (w[k.p] <= 0) continue; const int* q = &c.bT[3 * k.t]; V p0(0, 0, 0), p1(0, 0, 0); for (int j = 0; j < 3; j++) { V d = c.bB[q[j]] - c.bA[q[j]], a = c.bA[q[j]]; p0 = p0 + (a + d * f0) * k.a[j]; p1 = p1 + (a + d * f1) * k.a[j]; }
      V nm = pn[k.p]; D C = dot(x[k.p] - p1, nm) - k.th; if (C >= 0) continue; D push = std::min(-C, vm * 1.5); x[k.p] = x[k.p] + nm * push; V mv = (x[k.p] - c.xp[k.p]) - (p1 - p0); mv = mv - nm * dot(mv, nm); D m = len(mv); if (m > 1e-12) x[k.p] = x[k.p] - mv * (std::min(m, c.slip * c.mu[k.p] * push) / m); }
    for (int i = 0; i < n; i++) c.v[i] = (x[i] - c.xp[i]) * (keep / hd);
  } }
/* ---------- questions about shapes ---------- */
void q_nearest(int n, const D* p, int nv, const D* P, int nt, const int* T, D reach, int* tri, D* bary, D* dist) {      /* signed: below 0 = inside, by the smooth normal */
  Tree t; t.build((const V*)P, T, nt); const V* Q = (const V*)P; std::vector<V> nm(nv, V(0, 0, 0)); for (int k = 0; k < nt; k++) { V m = cross(Q[T[3 * k + 1]] - Q[T[3 * k]], Q[T[3 * k + 2]] - Q[T[3 * k]]); for (int j = 0; j < 3; j++) nm[T[3 * k + j]] = nm[T[3 * k + j]] + m; } for (auto& m : nm) m = unit(m);
  #pragma omp parallel for schedule(dynamic, 256)
  for (int i = 0; i < n; i++) { V q = ((const V*)p)[i]; D best = reach; tri[i] = -1; dist[i] = reach; t.within(q, reach, [&](int k, D d2, const D* w) { D d = std::sqrt(d2); if (d < best || tri[i] < 0) { best = d; tri[i] = k; for (int j = 0; j < 3; j++) bary[3 * i + j] = w[j]; } return best; });
    if (tri[i] >= 0) { const int* a = &T[3 * tri[i]]; V c(0, 0, 0), m(0, 0, 0); for (int j = 0; j < 3; j++) { c = c + Q[a[j]] * bary[3 * i + j]; m = m + nm[a[j]] * bary[3 * i + j]; } dist[i] = dot(q - c, m) < 0 ? -best : best; } } }
void q_rays(int n, const D* o, const D* d, const D* P, int nt, const int* T, D far, int* tri, D* bary, D* t) { Tree q; q.build((const V*)P, T, nt);
  #pragma omp parallel for schedule(dynamic, 256)
  for (int i = 0; i < n; i++) tri[i] = q.ray(((const V*)o)[i], ((const V*)d)[i], far, &t[i], &bary[3 * i], false); }
void q_open(int n, const D* p, const D* nrm, const D* P, int nt, const int* T, D far, int rays, D* open) {              /* how much of the open air each point sees, nearer things counting more */
  Tree q; q.build((const V*)P, T, nt); std::vector<V> dir(rays); for (int k = 0; k < rays; k++) { D z = std::sqrt((k + .5) / rays), a = k * 2.399963, r = std::sqrt(1 - z * z); dir[k] = V(r * std::cos(a), r * std::sin(a), z); }
  #pragma omp parallel for schedule(dynamic, 128)
  for (int i = 0; i < n; i++) { V m = unit(((const V*)nrm)[i]), a = unit(std::fabs(m.x) < .7 ? cross(m, V(1, 0, 0)) : cross(m, V(0, 1, 0))), b = cross(m, a), o = ((const V*)p)[i] + m * 4e-4; D s = 0; for (int k = 0; k < rays; k++) { D t, w[3]; int h = q.ray(o, a * dir[k].x + b * dir[k].y + m * dir[k].z, far, &t, w, false); s += h < 0 ? 1 : std::pow(t / far, .6); } open[i] = s / rays; } }
/* a quick picture: every triangle with its colour, sun with shadow, sky with shade. cam: eye, right, up, forward, half height at distance 1 */
void q_picture(int W, int H, const D* cam, int nv, const D* P, const D* N, const D* col, const D* air, int nt, const int* T, const D* sun, int aa, float* out) {
  Tree q; q.build((const V*)P, T, nt); const V* p = (const V*)P, * nn = (const V*)N, * cc = (const V*)col; V E(cam[0], cam[1], cam[2]), R(cam[3], cam[4], cam[5]), U(cam[6], cam[7], cam[8]), F(cam[9], cam[10], cam[11]), L = unit(V(sun[0], sun[1], sun[2])); D hh = cam[12];
  #pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { V sum(0, 0, 0); for (int s = 0; s < aa; s++) { D jx = (s * .618034 + .5), jy = (s + .5) / aa; jx -= std::floor(jx); V d = unit(F + R * ((x + jx - W * .5) / (H * .5) * hh) + U * ((H * .5 - y - jy) / (H * .5) * hh)); D t, w[3]; int h = q.ray(E, d, 50, &t, w, false);
      if (h < 0) { D g = .17 + .06 * (1 - (D)y / H); sum = sum + V(g, g * .97, g * .92); continue; } const int* a = &T[3 * h]; V m(0, 0, 0), c(0, 0, 0); for (int j = 0; j < 3; j++) { m = m + nn[a[j]] * w[j]; c = c + cc[a[j]] * w[j]; } m = unit(m); V gm = unit(cross(p[a[1]] - p[a[0]], p[a[2]] - p[a[0]])); if (dot(gm, d) > 0) { gm = gm * -1; } if (dot(m, gm) < 0) m = m * -1; V o = E + d * t + gm * 3e-4; D tt, ww[3];
      D sh = std::max(0., dot(m, L)); if (sh > 0 && q.ray(o, L, 5, &tt, ww, true) >= 0) sh = 0; D sky = 0; for (int j = 0; j < 3; j++) sky += air[a[j]] * w[j]; sky *= .72 + .28 * m.y; D li = 1.25 * sh; V k(c.x * (li * 1.05 + .55 * sky), c.y * (li + .57 * sky), c.z * (li * .9 + .62 * sky)); sum = sum + k; }
    for (int j = 0; j < 3; j++) { D v = (&sum.x)[j] / aa; v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14); out[3 * (y * W + x) + j] = (float)std::pow(std::min(1., std::max(0., v)), 1 / 2.2); } } }

/* triangles into a picture: which triangle each texel belongs to (-1 none), and where in it */
void q_raster(int W, int H, int nv, const D* uv, int nt, const int* T, int* tri, float* w) {
  std::fill(tri, tri + (size_t)W * H, -1);
  for (int t = 0; t < nt; t++) { const D* a = uv + 2 * T[3 * t], * b = uv + 2 * T[3 * t + 1], * c = uv + 2 * T[3 * t + 2]; D ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (std::fabs(ar) < 1e-12) continue; D e = .02;
    int x0 = std::max(0, (int)std::floor(std::min(a[0], std::min(b[0], c[0])) - .5)), x1 = std::min(W - 1, (int)std::ceil(std::max(a[0], std::max(b[0], c[0])) - .5)), y0 = std::max(0, (int)std::floor(std::min(a[1], std::min(b[1], c[1])) - .5)), y1 = std::min(H - 1, (int)std::ceil(std::max(a[1], std::max(b[1], c[1])) - .5));
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { D px = x + .5, py = y + .5; D v = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / ar, u = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / ar, q = 1 - u - v; if (u < -e || v < -e || q < -e) continue; size_t i = (size_t)y * W + x; tri[i] = t; w[3 * i] = (float)q; w[3 * i + 1] = (float)v; w[3 * i + 2] = (float)u; } } }
}
