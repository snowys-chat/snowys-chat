export const routes = {
  harbor: [
    [-12, 21],
    [19, 9],
    [0, -35],
  ],
  foundry: [
    [-7, 24],
    [15, -10],
    [-13, -17],
  ],
  outpost: [
    [-9, 18],
    [19, 1],
    [0, -32],
  ],
  metro: [
    [-9, 19],
    [15, -9],
    [0, -32],
  ],
};
export const radius = 4,
  hold = 5;
export const names = ['Alpha', 'Bravo', 'Charlie'];
export function newRelay(id) {
  return {
    points: routes[id],
    index: 0,
    progress: 0,
    status: 'MOVE',
    inside: false,
    done: false,
  };
}
export function advanceRelay(state, dt, player, defenders) {
  if (state.done) return false;
  const [x, z] = state.points[state.index];
  const within = (p) => Math.hypot(p.x - x, p.z - z) <= radius;
  state.inside = within(player);
  state.status = !state.inside
    ? 'MOVE'
    : defenders.some(within)
      ? 'CONTESTED'
      : 'CAPTURING';
  if (state.status === 'CAPTURING') state.progress += dt;
  if (!state.inside) state.progress = Math.max(0, state.progress - dt * 0.45);
  if (state.progress < hold - 1e-8) return false;
  state.index++;
  state.done = state.index === state.points.length;
  state.status = state.done ? 'SECURED' : 'MOVE';
  state.inside = false;
  state.progress = 0;
  return true;
}
