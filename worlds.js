const Worlds = {
  def: {
    cubes: [], // blocks added relative to the generated terrain
    removed: [], // positions of generated-terrain blocks that were removed
    players: {},
    pcount: 0,
  },
};

function samePos(a, b) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

function worldFor(params = {}) {
  return params.worldname ? params.worldname : "def";
}

function update_WorldCubes(type, params) {
  /* from useStore
    let params = {
        worldname: null,
        pos: [x,y,z],
        key: nanoid(),
        texture: texture,
    }
    */
  const worldname = worldFor(params);

  const world = Worlds[worldname];

  switch (type) {
    case "add":
      world.cubes.push({
        key: params.key,
        pos: params.pos,
        texture: params.texture,
      });
      // adding over a removed terrain spot un-removes it
      world.removed = world.removed.filter((p) => !samePos(p, params.pos));
      break;
    case "remove": {
      const before = world.cubes.length;
      world.cubes = world.cubes.filter((cube) => !samePos(cube.pos, params.pos));
      if (world.cubes.length === before) {
        // nothing matched, so this was a generated-terrain block
        world.removed.push(params.pos);
      }
      break;
    }
    case "reset":
      world.cubes = [];
      world.removed = [];
      break;
    default:
      break;
  }

  return world.cubes;
}

// registers a new player and returns their player number
function add_WorldPlayer(params) {
  const worldname = worldFor(params);
  const pc = ++Worlds[worldname].pcount;
  Worlds[worldname].players[pc] = { pos: params.pos };
  return pc;
}

function update_WorldPlayers(type, params) {
  /* from useStore
		let params = {
			worldname: null,
			playernum,
			pos,
		}
  */
  const worldname = worldFor(params);

  const players = Worlds[worldname].players;

  switch (type) {
    case "remove":
      delete players[params.playernum];
      break;
    case "move":
      players[params.playernum] = {
        ...players[params.playernum],
        pos: params.pos,
      };
      break;
    case "name":
      if (players[params.playernum]) {
        players[params.playernum].name = params.name;
      }
      break;
    default:
      break;
  }

  return players;
}

function get_WorldContent(name = "def") {
  const world = Worlds[name.trim().toLowerCase()];

  if (!world) {
    return { error: "Fatal error this World does not exist" };
  }

  return { ...world };
}

function get_AllWorlds() {
  return { ...Worlds };
}

export {
  get_WorldContent,
  update_WorldCubes,
  update_WorldPlayers,
  add_WorldPlayer,
  get_AllWorlds,
};
