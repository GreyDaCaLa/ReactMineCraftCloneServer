const Worlds = {
  def: {
    cubes: [],
    players: {},
    pcount: 0,
  },
};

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

  switch (type) {
    case "add":
      Worlds[worldname].cubes.push({
        key: params.key,
        pos: params.pos,
        texture: params.texture,
      });
      break;
    case "remove": {
      const [x, y, z] = params.pos;
      Worlds[worldname].cubes = Worlds[worldname].cubes.filter((cube) => {
        const [X, Y, Z] = cube.pos;
        return X !== x || Y !== y || Z !== z;
      });
      break;
    }
    case "reset":
      Worlds[worldname].cubes = [];
      break;
    default:
      break;
  }

  return Worlds[worldname].cubes;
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

  switch (type) {
    case "remove":
      delete Worlds[worldname].players[params.playernum];
      break;
    case "move":
      Worlds[worldname].players[params.playernum] = {
        pos: params.pos,
      };
      break;
    default:
      break;
  }

  return Worlds[worldname].players;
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
