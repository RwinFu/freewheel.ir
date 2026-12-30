import * as T from "three";

// Raised, bevelled rubber diamonds. The pattern wraps continuously across
// the angular seam. The first and last half rows end flush with the shoulders.
export function drumLagging(width: number, radius: number) {
  const segments = 22;
  const rows = 16;
  const pitch = width / rows;
  const step = Math.PI / segments;
  const vertices: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  function vertex(x: number, theta: number, height: number) {
    const crown = 0.016 * (1 - ((2 * x) / width) ** 2);
    const r = radius + height + crown;
    vertices.push(x, r * Math.cos(theta), r * Math.sin(theta));
    return vertices.length / 3 - 1;
  }
  for (let row = 0; row <= rows; row++) {
    const x = row * pitch - width / 2;
    for (let i = 0; i < segments; i++) {
      const theta = (i * 2 + (row % 2)) * step;
      // Clockwise in unwrapped axial / angular coordinates.
      const corners = [
        [1, 0],
        [0, -1],
        [-1, 0],
        [0, 1],
      ].filter(([u]) => !(row === 0 && u < 0) && !(row === rows && u > 0));
      const section = (scale: number, height: number) =>
        corners.map(([u, v]) =>
          vertex(x + u * pitch * scale, theta + v * step * scale, height),
        );
      const foot = section(0.962, -0.023);
      const edge = section(0.915, 0.022);
      const lip = section(0.858, 0.032);
      const face = section(0.858, 0.032);
      const center = vertex(
        x + (row === 0 ? 0.34 : row === rows ? -0.34 : 0) * pitch,
        theta,
        0.033,
      );
      for (let j = 0; j < corners.length; j++) {
        const k = (j + 1) % corners.length;
        indices.push(
          foot[j],
          foot[k],
          edge[k],
          foot[j],
          edge[k],
          edge[j],
          edge[j],
          edge[k],
          lip[k],
          edge[j],
          lip[k],
          lip[j],
          face[j],
          face[k],
          center,
        );
      }
      normals.push(...face, center);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      new Float32Array((vertices.length / 3) * 2),
      2,
    ),
  );
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Smooth the contact surfaces without rounding the cut edges of each groove.
  const n = geo.getAttribute("normal");
  for (const id of normals) {
    const y = vertices[id * 3 + 1],
      z = vertices[id * 3 + 2],
      r = Math.hypot(y, z);
    n.setXYZ(id, 0, y / r, z / r);
  }
  return geo;
}
