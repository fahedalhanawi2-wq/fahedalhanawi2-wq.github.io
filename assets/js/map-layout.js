/*
 * Layout for the mind map. Pure geometry: sizes in, positions out, no DOM.
 *
 * The plan borrows from Baghdad's Round City: a centre, an inner wall that
 * carries the branches like gates, and an outer wall that carries the leaves.
 * Branches are given clockwise from the top of the "end" side (right in
 * English, left in Arabic); the first half sits on that side, the rest on the
 * other, so the whole plan mirrors when the language does.
 *
 * Leaves keep to the left and right arcs of the outer wall. Their labels are
 * horizontal, so the top and bottom of the circle stay free for the text
 * above and below the map, and two labels can never run into each other.
 */
(function (root) {
  'use strict';

  var DEFAULTS = {
    centreRadius: 96,  // disc that holds the name
    dotRadius: 5,      // leaf marker on the outer wall
    pad: 24,           // free space around everything
    rowGap: 12,        // least space between two leaf labels
    groupGap: 34,      // extra space between two branches on one side
    easyAngle: 46,     // leaves stay within this angle of horizontal when they fit
    hardAngle: 64,     // past this the wall grows instead
    minRadius: 210,
    maxRadius: 300,
    spread: 1.6,       // how far the gaps may stretch to fill the arc
    centreClear: 16,   // branch to centre disc
    outerRing: 14,     // decorative ring outside the leaves
    clearance: 8,      // least space between a branch and anything else
    radiusStep: 6,     // the wall grows by this much until nothing touches
    maxGrowth: 240,    // and gives up growing after this much
  };

  /** Sizes for the labels themselves, used by `measure()`. */
  var LABELS = {
    branch: { maxWidth: 132, lineHeight: 24, padX: 16, padY: 10 },
    leaf: { maxWidth: 196, lineHeight: 21, gap: 10, padEnd: 2, minHeight: 24 },
  };

  function rad(degrees) {
    return (degrees * Math.PI) / 180;
  }

  function round(value) {
    return Math.round(value * 10) / 10;
  }

  function clamp(value, low, high) {
    return Math.max(low, Math.min(high, value));
  }

  /** Distance from the origin to the nearest point of a rectangle. */
  function distanceToRect(rect) {
    var x = clamp(0, rect.x, rect.x + rect.w);
    var y = clamp(0, rect.y, rect.y + rect.h);
    return Math.sqrt(x * x + y * y);
  }

  function overlap(a, b, gap) {
    return !(a.x + a.w + gap <= b.x || b.x + b.w + gap <= a.x ||
      a.y + a.h + gap <= b.y || b.y + b.h + gap <= a.y);
  }

  /**
   * Break a label into lines no wider than `maxWidth`, then even the lines
   * out so a two-line label does not end on a single short word.
   *
   * @param {string} text
   * @param {number} maxWidth
   * @param {(text: string) => number} width  measures one line
   * @returns {{lines: string[], width: number}}
   */
  function wrap(text, maxWidth, width) {
    var words = String(text).split(/\s+/).filter(Boolean);

    function fill(limit) {
      var lines = [];
      var current = '';
      words.forEach(function (word) {
        var candidate = current ? current + ' ' + word : word;
        if (current && width(candidate) > limit) {
          lines.push(current);
          current = word;
        } else {
          current = candidate;
        }
      });
      if (current) lines.push(current);
      return lines;
    }

    function widest(lines) {
      return lines.reduce(function (most, line) { return Math.max(most, width(line)); }, 0);
    }

    var lines = fill(maxWidth);
    if (lines.length > 1) {
      // The narrowest limit that still gives the same number of lines.
      var low = 0;
      var high = maxWidth;
      for (var i = 0; i < 12; i += 1) {
        var middle = (low + high) / 2;
        if (fill(middle).length <= lines.length) high = middle;
        else low = middle;
      }
      var even = fill(high);
      if (even.length === lines.length) lines = even;
    }
    return { lines: lines, width: widest(lines) };
  }

  /**
   * Turn the content tree into the sizes `layout()` needs.
   *
   * @param {Array} tree                         from Content.tree()
   * @param {(node: object) => string} labelOf   the text of a node
   * @param {(text: string, kind: 'branch'|'leaf') => number} width  measures one line
   * @param {object} [options]                   overrides for DEFAULTS (dotRadius) and LABELS
   * @returns {Array} branches, each with `w`, `h`, `lines` and `leaves`
   */
  function measure(tree, labelOf, width, options) {
    var dot = options && options.dotRadius !== undefined ? options.dotRadius : DEFAULTS.dotRadius;
    var branchStyle = Object.assign({}, LABELS.branch, options && options.branch);
    var leafStyle = Object.assign({}, LABELS.leaf, options && options.leaf);

    return tree.map(function (branch) {
      var title = wrap(labelOf(branch), branchStyle.maxWidth, function (text) { return width(text, 'branch'); });
      return {
        id: branch.id,
        lines: title.lines,
        textWidth: title.width,
        lineHeight: branchStyle.lineHeight,
        w: Math.ceil(title.width + 2 * branchStyle.padX),
        h: title.lines.length * branchStyle.lineHeight + 2 * branchStyle.padY,
        leaves: branch.children.map(function (leaf) {
          var label = wrap(labelOf(leaf), leafStyle.maxWidth, function (text) { return width(text, 'leaf'); });
          return {
            id: leaf.id,
            lines: label.lines,
            textWidth: label.width,
            lineHeight: leafStyle.lineHeight,
            textOffset: 2 * dot + leafStyle.gap, // from the box edge to the first letter
            w: Math.ceil(2 * dot + leafStyle.gap + label.width + leafStyle.padEnd),
            h: Math.max(leafStyle.minHeight, label.lines.length * leafStyle.lineHeight),
          };
        }),
      };
    });
  }

  /**
   * @param {object} input
   * @param {number} input.width   available width
   * @param {number} input.height  available height (the result may be taller)
   * @param {'ltr'|'rtl'} input.dir
   * @param {Array<{id:string,w:number,h:number,leaves:Array<{id:string,w:number,h:number}>}>} input.branches
   * @param {object} [options] overrides for DEFAULTS
   */
  function layout(input, options) {
    var o = {};
    Object.keys(DEFAULTS).forEach(function (key) {
      o[key] = options && options[key] !== undefined ? options[key] : DEFAULTS[key];
    });

    var branches = input.branches;
    var endCount = Math.ceil(branches.length / 2);
    var endSign = input.dir === 'rtl' ? -1 : 1; // +1 is the right half
    var sides = [
      { sign: endSign, groups: branches.slice(0, endCount) },
      { sign: -endSign, groups: branches.slice(endCount).reverse() },
    ];

    // 1. Stack each side's leaves top to bottom from their measured heights.
    var widest = 0;
    sides.forEach(function (side) {
      var cursor = 0;
      side.rows = [];
      side.groups.forEach(function (group, groupIndex) {
        if (groupIndex > 0) cursor += o.groupGap;
        group.leaves.forEach(function (leaf, leafIndex) {
          if (leafIndex > 0) cursor += o.rowGap;
          side.rows.push({ leaf: leaf, group: group, y: cursor + leaf.h / 2 });
          cursor += leaf.h;
          widest = Math.max(widest, leaf.w);
        });
      });
      side.rows.forEach(function (row) { row.y -= cursor / 2; });
      side.reach = side.rows.reduce(function (most, row) {
        return Math.max(most, Math.abs(row.y));
      }, 0);
    });

    // 2. Choose the radius of the outer wall.
    var reach = Math.max(sides[0].reach, sides[1].reach);
    var roomX = input.width / 2 - o.pad - widest + o.dotRadius;
    var roomY = input.height / 2 - o.pad - o.outerRing;
    var radius = clamp(Math.min(roomX, roomY), o.minRadius, o.maxRadius);
    var sinHard = Math.sin(rad(o.hardAngle));
    if (reach > radius * sinHard) radius = reach / sinHard;

    // 3. Draw the plan, and let the wall grow until no label touches another.
    var limit = radius + o.maxGrowth;
    var result = place(radius);
    while (touching(result).length && radius < limit) {
      radius += o.radiusStep;
      result = place(radius);
    }
    return result;

    function touching(plan) {
      return collisions(plan, o.clearance).filter(function (pair) { return pair[1] !== 'edge'; });
    }

    function place(wall) {
      // Let each side breathe if the arc has room to spare.
      var easyReach = wall * Math.sin(rad(o.easyAngle));
      var placed = sides.map(function (side) {
        var stretch = side.reach > 0 && side.reach < easyReach
          ? Math.min(o.spread, easyReach / side.reach)
          : 1;
        return {
          sign: side.sign,
          groups: side.groups,
          rows: side.rows.map(function (row) {
            return { leaf: row.leaf, group: row.group, y: row.y * stretch };
          }),
        };
      });

      // Put every branch on one inner wall, clear of the centre disc.
      var gates = [];
      placed.forEach(function (side) {
        side.groups.forEach(function (group) {
          var rows = side.rows.filter(function (row) { return row.group === group; });
          var mean = rows.reduce(function (sum, row) { return sum + row.y; }, 0) / (rows.length || 1);
          var angle = Math.asin(clamp(mean / wall, -0.94, 0.94));
          var reachOut = wall * 0.5;
          for (; reachOut < wall; reachOut += 2) {
            var rect = {
              x: side.sign * reachOut * Math.cos(angle) - group.w / 2,
              y: reachOut * Math.sin(angle) - group.h / 2,
              w: group.w,
              h: group.h,
            };
            if (distanceToRect(rect) >= o.centreRadius + o.centreClear) break;
          }
          gates.push({ side: side, group: group, rows: rows, angle: angle, reach: reachOut });
        });
      });
      var innerWall = gates.reduce(function (most, gate) { return Math.max(most, gate.reach); }, 0);

      var neededWidth = 2 * (wall - o.dotRadius + widest + o.pad);
      var width = Math.max(input.width, 0);
      var height = Math.max(input.height, 2 * (wall + o.outerRing + o.pad));
      var cx = width / 2;
      var cy = height / 2;
      var nodes = [];
      var links = [];

      gates.forEach(function (gate) {
        var side = gate.side;
        var group = gate.group;
        var bx = side.sign * innerWall * Math.cos(gate.angle);
        var by = innerWall * Math.sin(gate.angle);

        nodes.push({
          id: group.id,
          kind: 'branch',
          side: side.sign,
          parent: null,
          x: round(cx + bx),
          y: round(cy + by),
          box: { x: round(cx + bx - group.w / 2), y: round(cy + by - group.h / 2), w: group.w, h: group.h },
          dot: null,
        });

        // The road from the centre to its gate, with a slight bow.
        var length = Math.sqrt(bx * bx + by * by) || 1;
        var ux = bx / length;
        var uy = by / length;
        var sx = ux * o.centreRadius;
        var sy = uy * o.centreRadius;
        var bow = 0.09 * (length - o.centreRadius) * (by < 0 ? -1 : 1) * side.sign;
        var mx = (sx + bx) / 2 - uy * bow;
        var my = (sy + by) / 2 + ux * bow;
        links.push({
          from: 'centre',
          to: group.id,
          depth: 1,
          d: 'M' + round(cx + sx) + ' ' + round(cy + sy) +
            ' Q' + round(cx + mx) + ' ' + round(cy + my) +
            ' ' + round(cx + bx) + ' ' + round(cy + by),
        });

        // Leaves on the outer wall, each reached by a curve that leaves the
        // branch heading outward and arrives level.
        gate.rows.forEach(function (row) {
          var leaf = row.leaf;
          var dx = side.sign * Math.sqrt(Math.max(wall * wall - row.y * row.y, 0));
          var dy = row.y;
          var boxX = side.sign > 0 ? dx - o.dotRadius : dx + o.dotRadius - leaf.w;

          nodes.push({
            id: leaf.id,
            kind: 'leaf',
            side: side.sign,
            parent: group.id,
            x: round(cx + dx),
            y: round(cy + dy),
            box: { x: round(cx + boxX), y: round(cy + dy - leaf.h / 2), w: leaf.w, h: leaf.h },
            dot: { x: round(cx + dx), y: round(cy + dy), r: o.dotRadius },
          });

          var span = Math.sqrt((dx - bx) * (dx - bx) + (dy - by) * (dy - by));
          links.push({
            from: group.id,
            to: leaf.id,
            depth: 2,
            d: 'M' + round(cx + bx) + ' ' + round(cy + by) +
              ' C' + round(cx + bx + ux * span * 0.42) + ' ' + round(cy + by + uy * span * 0.42) +
              ' ' + round(cx + dx - side.sign * span * 0.4) + ' ' + round(cy + dy) +
              ' ' + round(cx + dx - side.sign * o.dotRadius) + ' ' + round(cy + dy),
          });
        });
      });

      return {
        width: width,
        height: round(height),
        neededWidth: round(neededWidth),
        fits: neededWidth <= width + 0.5,
        centre: { x: round(cx), y: round(cy), r: o.centreRadius },
        radius: round(wall),
        rings: [round(o.centreRadius + 12), round(innerWall), round(wall), round(wall + o.outerRing)],
        nodes: nodes,
        links: links,
      };
    }
  }

  /**
   * Where each arrow key leads from each node. Up and down walk a side's
   * branches or leaves in the order they appear on screen; the horizontal keys
   * go towards the centre (a leaf's branch, or the facing branch across the
   * centre) and away from it (into a branch's leaves).
   */
  function neighbours(result) {
    var moves = {};
    result.nodes.forEach(function (node) {
      moves[node.id] = { up: null, down: null, left: null, right: null };
    });

    function nearest(from, candidates) {
      var best = null;
      candidates.forEach(function (candidate) {
        if (!best || Math.abs(candidate.y - from.y) < Math.abs(best.y - from.y)) best = candidate;
      });
      return best ? best.id : null;
    }

    [1, -1].forEach(function (sign) {
      ['branch', 'leaf'].forEach(function (kind) {
        var column = result.nodes
          .filter(function (node) { return node.side === sign && node.kind === kind; })
          .sort(function (a, b) { return a.y - b.y; });
        column.forEach(function (node, index) {
          if (index > 0) moves[node.id].up = column[index - 1].id;
          if (index < column.length - 1) moves[node.id].down = column[index + 1].id;
        });
      });
    });

    result.nodes.forEach(function (node) {
      var away = node.side > 0 ? 'right' : 'left';
      var toward = node.side > 0 ? 'left' : 'right';
      if (node.kind === 'branch') {
        moves[node.id][away] = nearest(node, result.nodes.filter(function (other) {
          return other.parent === node.id;
        }));
        moves[node.id][toward] = nearest(node, result.nodes.filter(function (other) {
          return other.kind === 'branch' && other.side !== node.side;
        }));
      } else {
        moves[node.id][toward] = node.parent;
      }
    });

    return moves;
  }

  /**
   * Pairs of things that collide: two nodes, a node and the centre disc, or a
   * node and the edge of the canvas. An empty list means the layout is clean.
   */
  function collisions(result, margin) {
    var gap = margin === undefined ? 2 : margin;
    var found = [];
    var nodes = result.nodes;

    for (var i = 0; i < nodes.length; i += 1) {
      var a = nodes[i].box;
      if (a.x < 0 || a.y < 0 || a.x + a.w > result.width || a.y + a.h > result.height) {
        found.push([nodes[i].id, 'edge']);
      }
      var local = { x: a.x - result.centre.x, y: a.y - result.centre.y, w: a.w, h: a.h };
      if (distanceToRect(local) < result.centre.r + gap) found.push([nodes[i].id, 'centre']);

      for (var j = i + 1; j < nodes.length; j += 1) {
        if (overlap(a, nodes[j].box, gap)) found.push([nodes[i].id, nodes[j].id]);
      }
    }
    return found;
  }

  root.MapLayout = {
    DEFAULTS: DEFAULTS,
    LABELS: LABELS,
    wrap: wrap,
    measure: measure,
    layout: layout,
    neighbours: neighbours,
    collisions: collisions,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
