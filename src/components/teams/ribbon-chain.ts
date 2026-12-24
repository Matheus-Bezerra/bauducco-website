type Node = { x: number; y: number; velocity: number };

const COUNT = 13;
const STEP = 1 / 120;
const LINK = { stiffness: 420, damping: 20, drag: 1.6 } as const;

export type Grip = { stiffness: number; damping: number };

export function createRibbonChain() {
  const nodes: Node[] = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, velocity: 0 }));
  let held = 0;
  let remainder = 0;

  const layout = (height: number, gripY: number) => {
    const top = -height * 0.08;
    const span = height * 1.16;
    nodes.forEach((node, index) => {
      node.y = top + (span * index) / (COUNT - 1);
    });
    held = Math.round(((gripY - top) / span) * (COUNT - 1));
    nodes[held].y = gripY;
  };

  const place = (x: number) => {
    nodes.forEach((node) => {
      node.x = x;
      node.velocity = 0;
    });
  };

  const pull = (node: Node, x: number, velocity: number, grip: Grip, drag: number) => {
    node.velocity +=
      ((x - node.x) * grip.stiffness + (velocity - node.velocity) * grip.damping) * STEP;
    node.velocity *= 1 - drag * STEP;
  };

  const advance = (seconds: number, x: number, grip: Grip) => {
    remainder += Math.min(seconds, 0.05);
    while (remainder >= STEP) {
      remainder -= STEP;
      pull(nodes[held], x, 0, grip, 0);
      for (let index = held - 1; index >= 0; index--) {
        pull(nodes[index], nodes[index + 1].x, nodes[index + 1].velocity, LINK, LINK.drag);
      }
      for (let index = held + 1; index < COUNT; index++) {
        pull(nodes[index], nodes[index - 1].x, nodes[index - 1].velocity, LINK, LINK.drag);
      }
      nodes.forEach((node) => {
        node.x += node.velocity * STEP;
      });
    }
  };

  const grip = () => {
    const before = nodes[Math.max(0, held - 1)];
    const after = nodes[Math.min(COUNT - 1, held + 1)];
    return {
      x: nodes[held].x,
      velocity: nodes[held].velocity,
      angle: -Math.atan2(after.x - before.x, after.y - before.y),
    };
  };

  return { nodes, layout, place, advance, grip };
}
