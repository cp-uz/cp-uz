export type Edge = { a: number; b: number; weight: number };
export const starMap = [
  [224, 130],
  [304, 137],
  [386, 137],
  [455, 92],
  [522, 54],
  [158, 90],
  [75, 55],
  [148, 171],
  [76, 206],
  [319, 200],
  [250, 231],
  [177, 245],
  [302, 74],
  [237, 45],
  [161, 29],
  [429, 188],
  [485, 220],
  [547, 254],
  [382, 76],
  [422, 28],
  [490, 25],
];
export const pineMap = [
  [300, 21],
  [300, 75],
  [300, 128],
  [300, 207],
  [300, 258],
  [255, 57],
  [218, 88],
  [345, 57],
  [382, 88],
  [259, 102],
  [217, 127],
  [180, 150],
  [341, 102],
  [383, 127],
  [420, 150],
  [245, 163],
  [193, 197],
  [145, 226],
  [355, 163],
  [407, 197],
  [455, 226],
];
export const plan = [
  [0, 1, 104],
  [1, 2, 91],
  [2, 3, 127],
  [3, 4, 83],
  [0, 5, 115],
  [5, 6, 77],
  [0, 7, 108],
  [7, 8, 98],
  [1, 9, 97],
  [9, 10, 120],
  [10, 11, 78],
  [1, 12, 114],
  [12, 13, 95],
  [13, 14, 105],
  [2, 15, 87],
  [15, 16, 123],
  [16, 17, 85],
  [2, 18, 109],
  [18, 19, 94],
  [19, 20, 117],
  [0, 2, 110],
  [7, 10, 125],
  [0, 12, 117],
  [12, 14, 119],
  [3, 15, 132],
  [5, 7, 123],
  [6, 11, 124],
  [1, 3, 135],
  [12, 18, 131],
  [8, 11, 133],
  [0, 9, 111],
  [9, 15, 106],
  [4, 16, 138],
  [3, 20, 139],
  [15, 17, 124],
  [1, 18, 116],
  [0, 13, 118],
];
export function kruskal<T extends Edge>(edges: T[], vertices: number) {
  const parent = Array.from({ length: vertices }, (_, i) => i);
  function find(x: number): number {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  const run = [];
  let length = 0,
    count = 0;
  for (const e of edges.slice().sort((a, b) => a.weight - b.weight)) {
    const a = find(e.a),
      b = find(e.b);
    const accepted = a !== b;
    if (accepted) {
      parent[a] = b;
      length += e.weight;
      count++;
    }
    run.push({ e, accepted, count, length });
    if (count === vertices - 1) break;
  }
  return run;
}
