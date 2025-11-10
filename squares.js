/*
Fecha de entrega: 9 nov 2023, 11:59 pm
Desarrollar un agente que juegue cuadrito. Tiene límite de tiempo:
 1. Aquí encuentran el código del ambiente
 2. Su agente debe heredar de la clase Agent y debe sobreescribir el método compute
 3. El método de iniciar el agente recibe tres argumentos: 
    - El color con que está jugando
    - El tablero inicial del cual puede obtener el tamaño (siempre cuadrado)
    - El tiempo total de juego en milisegundos
 4. El método compute recibe dos argumentos:
    - El tablero como va 
    - El tiempo que le queda a su agente en milisegundos
 5. El método compute debe retornar una lista con tres argumentos [fila, columna, lado]. El valor del lado
 es un número 0: arriba, 1: derecha, 2.abajo, 3:izquierda 
*/

/**
 * Abstarct agent class
 */
class Agent {
  /**
   * Creates an agent
   */
  constructor() {}

  /**
   * Initializes the agent
   * @param color Color of the agent pieces ('R':red or 'Y':yellow)
   * @param board Initial state of the board (empty, useful for obtaaining the size (nxn))
   * @param time Total amount of time the agent has for playing all the game (milliseconds)
   */
  init(color, board, time = 20000) {
    this.color = color;
    this.time = time;
    this.size = board.length;
  }

  /**
     * Determines the next play of the agent
     * @param board Current square configuration
     * @param time Remaining time the agent has for playing all the game (milliseconds)
     * @return A list with three values [row, column, side]. Parameter size can take one of the following values: 
               0 is up, 1 is right, 2 is bottom, 3 is left  
     */
  compute(board, time) {
    return [0, 0, 0];
  }
}

/*
 * A class for board operations (it is not the board but a set of operations over it)
 */
class Board {
  constructor() {}

  // Initializes a board of the given size. A board is a matrix of size*size of integers 0, .., 15, -1, or -2
  init(size) {
    var m = size - 1;
    var board = [];
    board[0] = [];
    board[0][0] = 9;
    for (var j = 1; j < m; j++) {
      board[0][j] = 1;
    }
    board[0][m] = 3;

    for (var i = 1; i < m; i++) {
      board[i] = [];
      board[i][0] = 8;
      for (var j = 1; j < m; j++) {
        board[i][j] = 0;
      }
      board[i][m] = 2;
    }

    board[m] = [];
    board[m][0] = 12;
    for (var j = 1; j < m; j++) {
      board[m][j] = 4;
    }
    board[m][m] = 6;

    return board;
  }

  // Deep clone of a board the reduce risk of damaging the real board
  clone(board) {
    var size = board.length;
    var b = [];
    for (var i = 0; i < size; i++) {
      b[i] = [];
      for (var j = 0; j < size; j++) b[i][j] = board[i][j];
    }
    return b;
  }

  // Determines if a line can be drawn at row r, column c, side s
  check(board, r, c, s) {
    if (board[r][c] < 0) return false;
    s = 1 << s;
    return (board[r][c] & s) != s;
  }

  // Computes all the valid moves for the given 'color'
  valid_moves(board) {
    var moves = [];
    var size = board.length;
    for (var i = 0; i < size; i++)
      for (var j = 0; j < size; j++) for (var s = 0; s < 4; s++) if (this.check(board, i, j, s)) moves.push([i, j, s]);
    return moves;
  }

  fill(board, i, j, color) {
    if (i < 0 || i == board.length || j < 0 || j == board.length) return board;

    if (board[i][j] == 15 || board[i][j] == 14) {
      board[i][j] = color;
      if (i > 0 && board[i - 1][j] >= 0) {
        board[i - 1][j] += 4;
        this.fill(board, i - 1, j, color);
      }
    }

    if (board[i][j] == 15 || board[i][j] == 13) {
      board[i][j] = color;
      if (j < board.length - 1 && board[i][j + 1] >= 0) {
        board[i][j + 1] += 8;
        this.fill(board, i, j + 1, color);
      }
    }

    if (board[i][j] == 15 || board[i][j] == 11) {
      board[i][j] = color;
      if (i < board.length - 1 && board[i + 1][j] >= 0) {
        board[i + 1][j] += 1;
        this.fill(board, i + 1, j, color);
      }
    }

    if (board[i][j] == 15 || board[i][j] == 7) {
      board[i][j] = color;
      if (j > 0 && board[i][j - 1] >= 0) {
        board[i][j - 1] += 2;
        this.fill(board, i, j - 1, color);
      }
    }
    return board;
  }

  // Computes the new board when a piece of 'color' is set at row i, column j, side s.
  // If it is an invalid movement stops the game and declares the other 'color' as winner
  move(board, i, j, s, color) {
    if (this.check(board, i, j, s)) {
      var ocolor = color == -2 ? -1 : -2;
      board[i][j] |= 1 << s;
      board = this.fill(board, i, j, ocolor);
      if (i > 0 && s == 0) {
        board[i - 1][j] |= 4;
        board = this.fill(board, i - 1, j, ocolor);
      }
      if (i < board.length - 1 && s == 2) {
        board[i + 1][j] |= 1;
        board = this.fill(board, i + 1, j, ocolor);
      }
      if (j > 0 && s == 3) {
        board[i][j - 1] |= 2;
        board = this.fill(board, i, j - 1, ocolor);
      }

      if (j < board.length - 1 && s == 1) {
        board[i][j + 1] |= 8;
        board = this.fill(board, i, j + 1, ocolor);
      }
      return true;
    }
    return false;
  }

  // Determines the winner of the game if available 'R': red, 'Y': yellow, ' ': none
  winner(board) {
    var cr = 0;
    var cy = 0;
    for (var i = 0; i < board.length; i++)
      for (var j = 0; j < board.length; j++)
        if (board[i][j] < 0) {
          if (board[i][j] == -1) {
            cr++;
          } else {
            cy++;
          }
        }
    if (cr + cy < board.length * board.length) return " ";
    if (cr > cy) return "R";
    if (cy > cr) return "Y";
    return " ";
  }

  // Draw the board on the canvas
  print(board) {
    var size = board.length;
    // Commands to be run (left as string to show them into the editor)
    var grid = [];
    for (var i = 0; i < size; i++) {
      for (var j = 0; j < size; j++) {
        var commands = [{ command: "-" }];
        if (board[i][j] < 0) {
          if (board[i][j] == -1) commands.push({ command: "R" });
          else commands.push({ command: "Y" });
          commands.push({ command: "u" });
          commands.push({ command: "r" });
          commands.push({ command: "d" });
          commands.push({ command: "l" });
        } else {
          if ((board[i][j] & 1) == 1) commands.push({ command: "u" });
          if ((board[i][j] & 2) == 2) commands.push({ command: "r" });
          if ((board[i][j] & 4) == 4) commands.push({ command: "d" });
          if ((board[i][j] & 8) == 8) commands.push({ command: "l" });
        }
        grid.push({ command: "translate", y: i, x: j, commands: commands });
      }
    }

    var cmds = { r: true, x: 1.0 / size, y: 1.0 / size, command: "fit", commands: grid };
    Konekti.client["canvas"].setText(cmds);
  }
}

/*
 * Player's Code (Must inherit from Agent: It is mandatory the inheritance process)
 * This is an example of a rangom player agent
 *
 */
class RandomPlayer extends Agent {
  constructor() {
    super();
    this.board = new Board();
  }

  compute(board, time) {
    // Always cheks the current board status since opponent move can change several squares in the board
    var moves = this.board.valid_moves(board);
    // Randomly picks one available move
    var index = Math.floor(moves.length * Math.random());
    for (var i = 0; i < 50000000; i++) {} // Making it very slow to test time restriction
    for (var i = 0; i < 50000000; i++) {} // Making it very slow to test time restriction
    return moves[index];
  }
}

/*
 * Environment (Cannot be modified or any of its attributes accesed directly)
 */
class Environment extends MainClient {
  constructor() {
    super();
    this.board = new Board();
  }

  setPlayers(players) {
    this.players = players;
  }

  // Initializes the game
  init() {
    var white = Konekti.vc("R").value; // Name of competitor with red pieces
    console.log(white);
    var black = Konekti.vc("Y").value; // Name of competitor with yellow pieces
    var time = 1000 * parseInt(Konekti.vc("time").value); // Maximum playing time assigned to a competitor (milliseconds)
    var size = parseInt(Konekti.vc("size").value); // Size of the reversi board

    this.size = size;
    this.rb = this.board.init(size);
    this.board.print(this.rb);
    var b1 = this.board.clone(this.rb);
    var b2 = this.board.clone(this.rb);

    this.white = white;
    this.black = black;
    this.ptime = { R: time, Y: time };
    Konekti.vc("R_time").innerHTML = "" + time;
    Konekti.vc("Y_time").innerHTML = "" + time;
    this.player = "R";
    this.winner = "";

    this.players[white].init("R", b1, time);
    this.players[black].init("Y", b2, time);
  }

  // Listen to play button
  play() {
    var TIME = 10;
    var x = this;
    var board = x.board;
    x.player = "R";
    Konekti.vc("log").innerHTML = "The winner is...";

    x.init();
    var start = -1;

    function clock() {
      if (x.winner != "") return;
      if (start == -1) setTimeout(clock, TIME);
      else {
        var end = Date.now();
        var ellapsed = end - start;
        var remaining = x.ptime[x.player] - ellapsed;
        Konekti.vc(x.player + "_time").innerHTML = remaining;
        Konekti.vc((x.player == "R" ? "Y" : "R") + "_time").innerHTML = x.ptime[x.player == "R" ? "Y" : "R"];

        if (remaining <= 0)
          x.winner =
            (x.player == "R" ? x.black : x.white) + " since " + (x.player == "R" ? x.white : x.black) + "got time out";
        else setTimeout(clock, TIME);
      }
    }

    function compute() {
      var w = x.player == "R";
      var id = w ? x.white : x.black;
      var nid = w ? x.black : x.white;
      var b = board.clone(x.rb);
      start = Date.now();
      var action = x.players[id].compute(b, x.ptime[x.player]);
      var end = Date.now();
      var ply = x.player == "R" ? -1 : -2;
      var flag = board.move(x.rb, action[0], action[1], action[2], ply);
      if (!flag) {
        x.winner = nid + " ...Invalid move taken by " + id + " on column " + action;
      } else {
        var winner = board.winner(x.rb);
        if (winner != " ") x.winner = winner;
        else {
          var ellapsed = end - start;
          x.ptime[x.player] -= ellapsed;
          Konekti.vc(x.player + "_time").innerHTML = "" + x.ptime[x.player];
          if (x.ptime[x.player] <= 0) {
            x.winner = nid + " since " + id + " got run of time";
          } else {
            x.player = w ? "Y" : "R";
          }
        }
      }

      board.print(x.rb);
      start = -1;
      if (x.winner == "") setTimeout(compute, TIME);
      else Konekti.vc("log").innerHTML = "The winner is " + x.winner;
    }

    board.print(x.rb);
    setTimeout(clock, 1000);
    setTimeout(compute, 1000);
  }
}

// Drawing commands
function custom_commands() {
  return [
    {
      command: " ",
      commands: [
        {
          command: "fillStyle",
          color: { red: 255, green: 255, blue: 255, alpha: 255 },
        },
        {
          command: "polygon",
          x: [0.2, 0.2, 0.8, 0.8],
          y: [0.2, 0.8, 0.8, 0.2],
        },
      ],
    },
    {
      command: "-",
      commands: [
        {
          command: "strokeStyle",
          color: { red: 128, green: 128, blue: 128, alpha: 255 },
        },
        {
          command: "polyline",
          x: [0, 0, 1, 1, 0],
          y: [0, 1, 1, 0, 0],
        },
      ],
    },
    {
      command: "u",
      commands: [
        {
          command: "strokeStyle",
          color: { red: 0, green: 0, blue: 255, alpha: 255 },
        },
        {
          command: "polyline",
          x: [0, 1],
          y: [0, 0],
        },
      ],
    },
    {
      command: "d",
      commands: [
        {
          command: "strokeStyle",
          color: { red: 0, green: 0, blue: 255, alpha: 255 },
        },
        {
          command: "polyline",
          x: [0, 1],
          y: [1, 1],
        },
      ],
    },
    {
      command: "r",
      commands: [
        {
          command: "strokeStyle",
          color: { red: 0, green: 0, blue: 255, alpha: 255 },
        },
        {
          command: "polyline",
          x: [1, 1],
          y: [0, 1],
        },
      ],
    },
    {
      command: "l",
      commands: [
        {
          command: "strokeStyle",
          color: { red: 0, green: 0, blue: 255, alpha: 255 },
        },
        {
          command: "polyline",
          x: [0, 0],
          y: [0, 1],
        },
      ],
    },
    {
      command: "R",
      commands: [
        {
          command: "fillStyle",
          color: { red: 255, green: 0, blue: 0, alpha: 255 },
        },
        {
          command: "polygon",
          x: [0.2, 0.2, 0.8, 0.8],
          y: [0.2, 0.8, 0.8, 0.2],
        },
      ],
    },
    {
      command: "Y",
      commands: [
        {
          command: "fillStyle",
          color: { red: 255, green: 255, blue: 0, alpha: 255 },
        },
        {
          command: "polygon",
          x: [0.2, 0.2, 0.8, 0.8],
          y: [0.2, 0.8, 0.8, 0.2],
        },
      ],
    },
  ];
}

/*
  GAPlayer: Agente que utiliza un Algoritmo Genético para encontrar pesos de una heurística
  - Por defecto usa weights_pretrained si trainOnInit=false (rápido para competir)
  - Si trainOnInit=true entrena en init() (puede tardar)
*/

class Team123Agent extends Agent {
  constructor(opts = {}) {
    super();
    this.board = new Board();
    // Parámetros del GA (ajustables)
    this.ga = {
      popSize: opts.popSize || 30,
      generations: opts.generations || 20,
      elites: opts.elites || 2,
      tournamentK: opts.tournamentK || 3,
      mutationStd: opts.mutationStd || 0.3,
      gamesPerEval: opts.gamesPerEval || 6,
      trainOnInit: opts.trainOnInit || false, // por defecto false para no bloquear la UI
      boardSizeForTraining: opts.boardSizeForTraining || [4, 5, 6], // múltiples tamaños para entrenamiento
      maxMovesToEvaluate: opts.maxMovesToEvaluate || 500, // límite de movimientos a evaluar (aumentado)
      useFastFeatures: opts.useFastFeatures !== undefined ? opts.useFastFeatures : true, // usar features rápidas (sin safe)
      adaptiveSampling: opts.adaptiveSampling !== undefined ? opts.adaptiveSampling : true, // muestreo adaptativo según tiempo
    };

    // Pesos por defecto (preentrenados - obtenidos mediante GA)
    // w_gain=0.515, w_give=-3.451, w_safe=0.787
    this.weights_pretrained = opts.weights_pretrained || [0.515, -3.451, 0.787];

    this.weights = this.weights_pretrained.slice();
    this.rnd = Math.random;
  }

  init(color, board, time = 20000) {
    this.color = color;
    this.time = time;
    this.size = board.length;

    // Si queremos entrenar en init (cuidado con el tiempo). Por defecto está false.
    if (this.ga.trainOnInit) {
      const startTrain = Date.now();
      try {
        const result = this.runGA();
        this.weights = result.weights.slice();
        // Guardar en una propiedad para acceso posterior
        this.bestWeights = this.weights.slice();
        this.bestFitness = result.fitness;
      } catch (error) {
        console.error("[GAPlayer] ERROR durante entrenamiento:", error);
        this.weights = this.weights_pretrained.slice();
      }
    }
  }

  // compute: elegir el mejor movimiento según weights (optimizado para velocidad y tiempo limitado)
  compute(board, time) {
    const moves = this.board.valid_moves(board);
    // Si no hay movimientos (teórico) o 1 movimiento, devolverlo
    if (moves.length <= 1) {
      return moves[0];
    }

    const boardSize = board.length;
    const isLargeBoard = boardSize > 10;
    const startTime = Date.now();
    const timeLimit = Math.max(100, time * 0.85); // usar 85% del tiempo, mínimo 100ms
    const useFast = this.ga.useFastFeatures || time < 5000; // usar features rápidas si tiempo < 5s

    // Muestreo adaptativo: calcular cuántos movimientos podemos evaluar
    let maxMoves = this.ga.maxMovesToEvaluate;
    if (this.ga.adaptiveSampling && time < 10000) {
      // Estimar movimientos basado en tiempo disponible
      // Asumiendo ~1-2ms por movimiento con features rápidas, ~5-10ms con features completas
      const timePerMove = useFast ? 1.5 : 7;
      const estimatedMoves = Math.floor(timeLimit / timePerMove);
      maxMoves = Math.min(maxMoves, Math.max(50, estimatedMoves)); // mínimo 50, máximo maxMovesToEvaluate
    }

    // Estrategia inteligente: priorizar movimientos que cierran cuadros
    let movesToEvaluate = moves;
    if (moves.length > maxMoves) {
      // Pre-filtrar: buscar movimientos que cierran cuadros (más prometedores)
      const promisingMoves = [];
      const otherMoves = [];
      const quickCheckLimit = Math.min(200, moves.length); // revisar hasta 200 rápidamente

      for (let i = 0; i < quickCheckLimit; i++) {
        const m = moves[i];
        const sim = this.board.clone(board);
        const ply = this.color == "R" ? -1 : -2;
        this.board.move(sim, m[0], m[1], m[2], ply);
        const gain = this.countOwned(sim, this.color) - this.countOwned(board, this.color);
        if (gain > 0) {
          promisingMoves.push(m);
        } else {
          otherMoves.push(m);
        }
      }

      // Agregar movimientos restantes si no los revisamos todos
      if (quickCheckLimit < moves.length) {
        otherMoves.push(...moves.slice(quickCheckLimit));
      }

      // Tomar todos los prometedores + muestrear del resto
      const sampleSize = Math.max(0, maxMoves - promisingMoves.length);
      const sampled = [];
      const indices = new Set();

      // Muestrear aleatoriamente del resto
      while (sampled.length < sampleSize && otherMoves.length > 0) {
        const idx = Math.floor(Math.random() * otherMoves.length);
        if (!indices.has(idx)) {
          indices.add(idx);
          sampled.push(otherMoves[idx]);
        }
        // Evitar loop infinito si hay muchos duplicados
        if (indices.size >= otherMoves.length) break;
      }

      movesToEvaluate = promisingMoves.concat(sampled);
    }

    let bestMove = movesToEvaluate[0];
    let bestScore = -Infinity;

    let evaluated = 0;
    for (let m of movesToEvaluate) {
      evaluated++;

      // Verificar tiempo restante
      const elapsed = Date.now() - startTime;
      if (elapsed > timeLimit) {
        break;
      }

      const simulated = this.board.clone(board);
      const ply = this.color == "R" ? -1 : -2;
      // aplicar movimiento en copia
      this.board.move(simulated, m[0], m[1], m[2], ply);
      const features = this.computeFeatures(board, simulated, this.color, useFast);
      const score = this.dot(this.weights, features) + 1e-9 * (Math.random() - 0.5); // romper empates
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    }
    return bestMove;
  }

  // --- features: [gain, -give, safeCount] ---
  // Versión optimizada: puede omitir 'safe' para ser más rápida
  computeFeatures(origBoard, newBoard, color, fast = false) {
    // gain: cuadros cerrados por este movimiento (para color)
    const gain = this.countOwned(newBoard, color) - this.countOwned(origBoard, color);
    // give: cuadros con 3 lados en newBoard (potenciales para el oponente)
    const give = this.countThreeSided(newBoard);

    if (fast) {
      // Versión rápida: solo gain y give (safe es muy costoso)
      return [gain, -give, 0]; // safe = 0 cuando se omite
    }

    // Versión completa: incluye safe (más lento)
    const safe = this.countSafeMoves(newBoard);
    return [gain, -give, safe];
  }

  countOwned(board, color) {
    let c = 0;
    for (let i = 0; i < board.length; i++)
      for (let j = 0; j < board.length; j++)
        if (board[i][j] < 0) {
          if (color == "R" && board[i][j] == -1) c++;
          if (color == "Y" && board[i][j] == -2) c++;
        }
    return c;
  }

  countThreeSided(board) {
    let total = 0;
    for (let i = 0; i < board.length; i++) {
      for (let j = 0; j < board.length; j++) {
        if (board[i][j] >= 0) {
          let sides = 0;
          if ((board[i][j] & 1) == 1) sides++;
          if ((board[i][j] & 2) == 2) sides++;
          if ((board[i][j] & 4) == 4) sides++;
          if ((board[i][j] & 8) == 8) sides++;
          if (sides == 3) total++;
        }
      }
    }
    return total;
  }

  countSafeMoves(board) {
    // Safe = número de movimientos que no dejan cuadros con 3 lados
    const moves = this.board.valid_moves(board);
    let safe = 0;
    for (let m of moves) {
      const sim = this.board.clone(board);
      // use dummy ply (no fill color effect needed here)
      this.board.move(sim, m[0], m[1], m[2], -1);
      if (this.countThreeSided(sim) == 0) safe++;
    }
    return safe;
  }

  dot(a, b) {
    let s = 0;
    for (let i = 0; i < Math.min(a.length, b.length); i++) s += a[i] * b[i];
    return s;
  }

  // ----------------- GA implementation -----------------

  // Run GA and return best weights
  runGA() {
    const pop = this.initPopulation();
    for (let g = 0; g < this.ga.generations; g++) {
      // Evaluate
      const fitness = pop.map((ind) => this.evaluateChromosome(ind));
      // Sort by fitness desc
      const idx = fitness
        .map((v, i) => [v, i])
        .sort((a, b) => b[0] - a[0])
        .map((x) => x[1]);
      const sortedPop = idx.map((i) => pop[i]);
      // Elitismo
      const newPop = [];
      for (let e = 0; e < this.ga.elites; e++) newPop.push(sortedPop[e].slice());
      // Rellenar con cruces y mutaciones (usar fitness ya calculado para optimizar)
      while (newPop.length < this.ga.popSize) {
        const p1 = this.tournamentSelect(pop, fitness);
        const p2 = this.tournamentSelect(pop, fitness);
        const [c1, c2] = this.crossover(p1, p2);
        this.mutate(c1);
        this.mutate(c2);
        newPop.push(c1);
        if (newPop.length < this.ga.popSize) newPop.push(c2);
      }
      pop.splice(0, pop.length, ...newPop);
      if (g % 5 == 0 || g == this.ga.generations - 1) {
        console.log(
          `GA gen ${g}: mejor fitness=${fitness[idx[0]].toFixed(3)}, pesos=[${sortedPop[0][0].toFixed(
            3
          )}, ${sortedPop[0][1].toFixed(3)}, ${sortedPop[0][2].toFixed(3)}]`
        );
      }
    }
    // final evaluation
    const finalFit = pop.map((ind) => this.evaluateChromosome(ind));
    const bestIndex = finalFit.indexOf(Math.max(...finalFit));
    return {
      weights: pop[bestIndex],
      fitness: finalFit[bestIndex],
    };
  }

  initPopulation() {
    const pop = [];
    for (let i = 0; i < this.ga.popSize; i++) {
      // generar tres pesos cerca de valores razonables
      const ind = [this.randn(0.8, 0.5), this.randn(-2.0, 0.8), this.randn(0.3, 0.5)];
      pop.push(ind);
    }
    return pop;
  }

  // Evaluar individuo mediante simulaciones rápidas contra RandomPlayer
  // Ahora entrena con múltiples tamaños de tablero para mejor generalización
  evaluateChromosome(ind) {
    // jugar N partidas donde el agente con estos pesos juega contra RandomPlayer
    let points = 0;
    const sizes = Array.isArray(this.ga.boardSizeForTraining)
      ? this.ga.boardSizeForTraining
      : [this.ga.boardSizeForTraining];

    // Distribuir partidas entre diferentes tamaños
    for (let g = 0; g < this.ga.gamesPerEval; g++) {
      // Seleccionar tamaño aleatorio de la lista
      const size = sizes[Math.floor(Math.random() * sizes.length)];
      const score = this.simulateGame(ind, size);
      points += score;
    }
    return points / this.ga.gamesPerEval;
  }

  // simular una partida rápida y devolver el diferencia de puntos (mi agente - random)
  simulateGame(ind, size = null) {
    const bObj = new Board();
    // Si no se especifica tamaño, usar el primero de la lista o el valor único
    if (size === null) {
      size = Array.isArray(this.ga.boardSizeForTraining)
        ? this.ga.boardSizeForTraining[0]
        : this.ga.boardSizeForTraining;
    }
    let board = bObj.init(size);
    // players: agent with weights ind plays as R, random as Y (alternate starting)
    // Alternate who starts for variety
    let player = Math.random() < 0.5 ? "R" : "Y";
    const myPly = "R";
    while (true) {
      const valid = bObj.valid_moves(board);
      if (valid.length == 0) break;
      let move;
      if (player == myPly) {
        // choose greedily using ind weights
        let best = valid[0];
        let bestScore = -Infinity;
        for (let m of valid) {
          const sim = bObj.clone(board);
          bObj.move(sim, m[0], m[1], m[2], -1);
          const features = this.computeFeatures(board, sim, myPly);
          const s = this.dot(ind, features) + 1e-9 * (Math.random() - 0.5);
          if (s > bestScore) {
            bestScore = s;
            best = m;
          }
        }
        move = best;
      } else {
        // Random player
        move = valid[Math.floor(Math.random() * valid.length)];
      }
      const ply = player == "R" ? -1 : -2;
      const ok = bObj.move(board, move[0], move[1], move[2], ply);
      if (!ok) break;
      const w = bObj.winner(board);
      if (w != " ") break;
      // switch
      player = player == "R" ? "Y" : "R";
    }
    // devolver diferencia de cuadros
    const myScore = this.countOwned(board, "R");
    const oppScore = this.countOwned(board, "Y");
    return myScore - oppScore;
  }

  // Selection por torneo (optimizado: usa fitness precalculado si está disponible)
  tournamentSelect(pop, fitnessArray = null) {
    let best = null;
    let bestFit = -Infinity;
    for (let k = 0; k < this.ga.tournamentK; k++) {
      const i = Math.floor(Math.random() * pop.length);
      const ind = pop[i];
      // Usar fitness precalculado si está disponible, sino calcularlo
      const fit = fitnessArray !== null ? fitnessArray[i] : this.evaluateChromosome(ind);
      if (fit > bestFit) {
        bestFit = fit;
        best = ind;
      }
    }
    return best.slice();
  }

  // one point crossover
  crossover(p1, p2) {
    const n = Math.min(p1.length, p2.length);
    const cp = 1 + Math.floor(Math.random() * (n - 1));
    const c1 = p1.slice(0, cp).concat(p2.slice(cp));
    const c2 = p2.slice(0, cp).concat(p1.slice(cp));
    return [c1, c2];
  }

  mutate(ind) {
    for (let i = 0; i < ind.length; i++) {
      if (Math.random() < 0.3) {
        ind[i] += this.randn(0, this.ga.mutationStd);
      }
    }
  }

  // util: gaussian with given mean=mu and std=sigma
  randn(mu = 0, sigma = 1) {
    // Box-Muller
    let u = 0,
      v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return num * sigma + mu;
  }
}
