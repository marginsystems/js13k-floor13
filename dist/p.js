!function(window, document, Object, Math) {
var __PW_DEBUG = false;
var __PW_ASSETS_DIR = "";
var __PW_GAME_SCALE = 3;
var __PW_GAME_WIDTH = 240;
var __PW_GAME_HEIGHT = 180;
var __PW_WORLD_WIDTH = 20;
var __PW_WORLD_HEIGHT = 15;
var __PW_DROP_RATE_MEDIC = 20;
var __PW_DROP_RATE_WEAPON = 15;
var __PW_LEVELS = 13;
var __PW_MEDIC = 20;
var __PW_PLAYER_LIFE = 99;
/**
 * @param  {Function} classA
 * @param  {Function} classB
 * @param  {Object} props
 */
function __extend(classA, classB, props) {
  __mixin(classA, classB);

  function __() {
    this.constructor = classA;
  }

  __.prototype = classB.prototype;
  classA.prototype = new __();

  if (props) {
    __define(classA, props);
  }
}

/**
 * @param  {Object} classA
 * @param  {Object} props
 */
function __define(classA, props) {
  __mixin(classA.prototype, props);
}

/**
 * @param  {Object} classA
 * @param  {Object} props
 */
function __mixin(objA, objB) {
  for (var prop in objB) {
    if (objB.hasOwnProperty(prop)) {
      objA[prop] = objB[prop];
    }
  }
}

// DOM
// ---

/**
 * Return a DOM element.
 *
 * @param  {String} id
 * @return {DOMElement}
 */
function $(id) {
  return document.getElementById(id);
}

// Array
// -----

/**
 * Convert arguments object to an Array.
 *
 * @param  {arguments} args
 * @return {Array}
 */
function argumentsToArray(args) {
  return Array.apply([], args);
}

/**
 * Computes the intersection of two arrays.
 *
 * @param  {Array} a An array to compare values against
 * @param  {Array} b The array with master values to check
 * @return {Array}
 */
function intersect(a, b) {
  var results = [], i = b.length;
  while (i--) {
    a.indexOf(b[i]) >= 0 && results.push(b[i]);
  }

  return results;
}

// Math
// ----

/**
 * Clamp a number.
 *
 * @param  {int} x
 * @param  {int} min
 * @param  {int} max
 * @return {int}
 */
function clamp(x, min, max) {
  return x < min ? min : (x > max ? max : x);
}

/**
 * Return a random integer.
 *
 * @param  {int} min
 * @param  {int} max
 * @return {int}
 */
function getRandomInt(min, max) {
  return min + Math.random() * (max - min + 1) | 0;
}

/**
 * Return a random element of an array.
 *
 * @param  {Array} arr
 * @return {Object}
 */
function getRandomElement(arr) {
  var n = arr.length;
  return (n > 1) ? arr[getRandomInt(0, n - 1)] :arr[0];
}

// Geom
// ----

/**
 * Creates a rectangle, specifying its properties
 *
 * @param  {float} x
 * @param  {float} y
 * @param  {float} w
 * @param  {float} h
 */
function Rectangle(x, y, w, h) {
  this.x = x;
  this.y = y;
  this.w = w;
  this.h = h;
}

__define(Rectangle, {
  /**
   * Returns whether the specified point is inside this rectangle.
   *
   * @param  {Rectangle} other
   * @return {Boolean}
   */
  c: function contains(x, y) {
    var that = this;
    return x >= that.x && x < (that.x + that.w) &&
      y >= that.y && y < (that.y + that.y);
  },
  /**
   * Returns whether or not another rectangle overlaps this one.
   *
   * @param  {Rectangle} other
   * @return {Boolean}
   */
  o: function overlap(other) {
    var that = this;
    return that.x < (other.x + other.w) && other.x < (that.x + that.w) &&
      that.y < (other.y + other.h) && other.y < (that.y + that.h);
  }
});

/**
 * Manage entity cooldowns.
 */
function Cooldown() {
  var cooldowns = {};
  var name;

  __mixin(this, {
    /**
     * Get the remaining time of the specified cooldown.
     *
     * @param  {String} name
     * @return {float}
     */
    g: function get(name) {
      return cooldowns[name];
    },
    /**
     * Set a cooldown.
     *
     * @param  {String} name
     * @param  {float} duration
     */
    s: function set(name, duration) {
      cooldowns[name] = duration;
    },
    /**
     * Update all cooldowns.
     *
     * @param  {float} elapsed
     */
    u: function update(elapsed) {
      for (name in cooldowns) {
        if ((cooldowns[name] -= elapsed) <= 0) {
          delete cooldowns[name];
        }
      }
    }
  });
}

var Input = (function () {
  // Private variable
  var capture = [];
  var active = [];
  var time = 1;

  // Methods variables
  var events, i, key;

  /**
   * Bind a listener on `document`.
   *
   * @param  {String} event name
   * @param  {Function} listener
   */
  function addDocumentListener(name, listener) {
    events = name.split(' ');
    for (i = events.length; i--;) {
      document.body.addEventListener(events[i], listener);
    }
  }

  // Listen `keydown` events
  addDocumentListener('keydown', function(e) {
    (~capture.indexOf(key = e.keyCode)) && e.preventDefault();
    !active[key] && (active[key] = time);
  });

  // Listen `keyup` events
  addDocumentListener('keyup', function(e) {
    (~capture.indexOf(key = e.keyCode)) && e.preventDefault();
    active[key] = 0;
  });

  /**
   * Manage keyboard events.
   */
  return {
    /**
     * Specify keys to capture.
     * Capturing a key stops the default behavior.
     *
     * @param  {int[]} key codes
     */
    c: function setCapture(codes) {
      capture = codes;
    },
    /**
     * Get the state of the specified key.
     *
     * @param  {int} key code
     * @return {Boolean}
     */
    p: function isPressed(code) {
      return !!active[code];
    },
    /**
     * @param  {int} code
     * @return {Boolean}
     */
    j: function justPressed(code) {
      return active[code] == time;
    },
    /**
     * Update keys state.
     */
    u: function update() {
      time++;
    }
  };
})();

function Ticker() {
  // Private variables
  var requestID = 0;

  // Methods variables
  var time, update;

  __mixin(this, {
    /**
     * Start the game loop.
     *
     * @param  {Function} callback
     */
    r: function run(callback) {
      // Stop previous tick
      requestID && this.s();

      time = +new Date();
      requestID = requestAnimationFrame(update = function() {
        callback(-(time - (time = +new Date())) / 1000);
        requestID = requestAnimationFrame(update);
      });
    },
    /**
     * Stop the game loop.
     */
    s: function stop() {
      if (requestID) {
        cancelAnimationFrame(requestID);
        requestID = 0;
      }
    },
  });
}

/**
 * Manager game events.
 */
function EventManager() {
  // Methods variables
  var handlers = {};

  __mixin(this, {
    /**
     * Unregister all event listeners.
     */
    c: function clear() {
      handlers = {};
    },
    /**
     * Add an event handler.
     *
     * @param  {String} type
     * @param  {Function} func
     * @param  {Object} ctx
     */
    a: function add(type, func, ctx) {
      handlers[type] || (handlers[type] = []);
      handlers[type].push({f: func, c: ctx});
    },
    /**
     * Remove an event handler.
     *
     * @param  {String} type
     * @param  {Function} func
     */
    r: function remove(type, func) {
      if (func) {
        var list = handlers[type] || [];
        for (var i = list.length; i--;) {
          func == list[i].f && list.splice(i, 1);
        }
      } else {
        delete handlers[type];
      }
    },
    /**
     * Emit an event.
     *
     * @param  {String} type
     * @param  {...} arguments
     */
    e: function emit() {
      var args = argumentsToArray(arguments);
      var list = handlers[args.shift()] || [];
      for (var i = list.length; i--;) {
        list[i].f.apply(list[i].c, args);
      }
    }
  });
}

var EVENT_ENTITY_KILLED = '$k';
var EVENT_COMPONENT_ADDED = '$a';
var EVENT_COMPONENT_REMOVED = '$r';

/**
 * Convert an array of constructors into an array of component types.
 *
 * @private
 * @param  {Function[]} ctors Component constructors
 * @return {String[]} Component names
 */
function componentsToTypes(ctors) {
  return ctors.map(function(ctor) {
    return ctor.name;
  });
}

/**
 * Manage game entities.
 *
 * @param  {EventManager} eventManager
 */
function EntityManager(eventManager) {
  // Private fields
  var currentId = 0;
  var entitiesList = [];
  var entitiesToComponents = [];
  var componentsToEntities = {};

  // Methods variables
  var result, entities, entity, components, component, types, type;

  __mixin(this, {
    /**
     * Create a new entity.
     *
     * @param  {...} components
     * @return {Entity} entity
     */
    e: function create() {
      components = argumentsToArray(arguments);
      entitiesList[currentId] = entity = new Entity(currentId);
      entitiesToComponents[currentId++] = [];
      components && components.map(entity.a, entity);
      return entity;
    },
    /**
     * Kill the specified entity.
     *
     * @param  {Entity} entity
     */
    k: function kill(entity) {
      entity.c();
      delete entitiesList[entity.i];
      delete entitiesToComponents[entity.i];
      eventManager.e(EVENT_ENTITY_KILLED, entity);
    },
    /**
     * Get entities with specified components.
     *
     * @param  {...} Component constructors
     * @return {Entity[]} entities
     */
    f: function filter() {
      types = componentsToTypes(argumentsToArray(arguments));

      // Retrieve matching entity IDs
      entities = Object.keys(entitiesToComponents);
      for (i = types.length; i--;) {
        entities = intersect(entities, Object.keys(componentsToEntities[types[i]] || []));
      }

      // Retrieve entities
      results = [];
      for (i = entities.length; i--;) {
        results[i] = entitiesList[entities[i]];
      }

      return results;
    },
    /**
     * Unregister all entities.
     * Warning: Entities are not killed (no event will be fired).
     */
    c: function clear() {
      entitiesList = [];
      entitiesToComponents = [];
      componentsToEntities = {};
      currentId = 0;
    }
  });

  /**
   * The entity class. Cannot be instantiated outside the framework, you must
   * create new entities using EntityManager.
   *
   * @private
   * @param  {int} id
   */
  function Entity(id) {
    this.i = id;

    /**
     * Remove a component from the current entity.
     *
     * @private
     * @param  {Entity} entity
     * @param  {String} type
     */
    function _remove(entity, type) {
      if (component = entitiesToComponents[id][type]) {
        eventManager.e(EVENT_COMPONENT_REMOVED, entity, type, component);
        delete entitiesToComponents[id][type];
        delete componentsToEntities[type][id];
      }
    }

    __mixin(this, {
      /**
       * Add a component to the entity.
       *
       * @param  {Object} component
       */
      a: function add(component) {
        entitiesToComponents[id][type = component.constructor.name] = component;
        componentsToEntities[type] || (componentsToEntities[type] = []);
        componentsToEntities[type][id] = 1;
        eventManager.e(EVENT_COMPONENT_ADDED, this, type, component);
      },
      /**
       * Remove a component from the entity.
       *
       * @param  {Function} ctor Component constructor
       */
      r: function remove(ctor) {
        _remove(this, ctor.name);
      },
      /**
       * Get a component from the entity.
       *
       * @param  {Function} ctor Component constructor
       * @return {Object} component
       */
      g: function get(ctor) {
        return entitiesToComponents[id][ctor.name];
      },
      /**
       * Check if the entity matches the given components.
       *
       * @private
       * @param  {...} Component types
       * @return {Boolean}
       */
      m: function match() {
        types = componentsToTypes(argumentsToArray(arguments));
        return intersect(Object.keys(entitiesToComponents[id]), types).length == types.length;
      },
      /**
       * Remove all the components of the entity.
       */
      c: function clear() {
        for (type in entitiesToComponents[id]) {
          _remove(this, type);
        }
      }
    });
  }
}

/**
 * Manage entity groups.
 *
 * @param  {EventManager} eventManager
 */
function GroupManager(eventManager) {
  // Private variables
  var entitiesByGroup = {};

  // Methods variables
  var group, i;

  eventManager.a(EVENT_ENTITY_KILLED, function onEntityKilled(entity) {
    for (group in entitiesByGroup) {
      ~(i = entitiesByGroup[group].indexOf(entity)) && entitiesByGroup[group].splice(i, 1);
    }
  });

  __mixin(this, {
    /**
     * Add an entity to the specified group.
     *
     * @param  {String} group
     * @param  {Entity} entity
     */
    a: function add(group, entity) {
      entitiesByGroup[group] || (entitiesByGroup[group] = []);
      entitiesByGroup[group].push(entity);
    },
    /**
     * Retrieve all entities of the specified group.
     *
     * @param  {String} group
     * @return {Entity[]}
     */
    g: function get(group) {
      return (entitiesByGroup[group] || []).slice();
    },
    /**
     * Check if an entity belongs to the specified group.
     *
     * @param  {String} group
     * @param  {Entity} entity
     * @return {Boolean}
     */
    i: function inGroup(group, entity) {
      return !!~(entitiesByGroup[group] || []).indexOf(entity);
    },
    /**
     * Unregister all groups.
     */
    c: function clear() {
      entitiesByGroup = {};
    }
  });
}

/**
 * Manage game systems.
 *
 * @param  {EventManager} eventManager
 */
function SystemManager(eventManager) {
  // Private fields
  var systems = [];
  var systemsCount = 0;

  // Methods variables
  var system, i;

  eventManager.a(EVENT_COMPONENT_ADDED, function onComponentAdded(entity) {
    for (var i = systemsCount; i--;) {
      if ((system = systems[i]) && !system.h(entity) && entity.m.apply(null, system.t)) {
        system.e[entity.i] = entity;
        system.a(entity);
      }
    }
  });

  eventManager.a(EVENT_COMPONENT_REMOVED, function onComponentRemoved(entity, type, component) {
    for (var i = systemsCount; i--;) {
      if ((system = systems[i]) && system.h(entity) && ~system.t.indexOf(component.constructor)) {
        delete system.e[entity.i];
        system.r(entity);
      }
    }
  });

  __mixin(this, {
    /**
     * Register a new game system.
     *
     * @param  {System} system
     */
    a: function add(system) {
      systems[system.i = systemsCount++] = system;
    },
    /**
     * Process tick.
     *
     * @param  {float} elapsed
     */
    u: function update(elapsed) {
      for (i = 0; i < systemsCount; i++) {
        systems[i].u(elapsed);
      }
    },
    /**
     * Remove all systems.
     */
    c: function clear() {
      // Clear all systems
      systems.length = systemsCount = 0;
    }
  });
}

/**
 * Basic game system.
 *
 * @param  {...} components
 */
function System() {
  this.t = argumentsToArray(arguments);
  this.e = [];
}

__define(System, {
  /**
   * @param  {int} entity
   * @return {Boolean}
   */
  h: function has(entity) {
    return !!this.e[entity.i];
  },
  /**
   * Called when a new entity is added to the system.
   * @param  {int} entity
   */
  a: function onEntityAdded(entity) {},
  /**
   * Called when an entity is removed from the system.
   * @param  {int} entity
   */
  r: function onEntityRemoved(entity) {},
  /**
   * Process tick.
   *
   * @param  {float} elapsed
   */
  u: function update(elapsed) {}
});

/**
 * @param  {String[]} components
 */
function IteratingSystem() {
  System.apply(this, argumentsToArray(arguments));
}

__extend(IteratingSystem, System, {
  /**
   * Process tick with an entity.
   *
   * @param  {Entity} entity
   * @param  {float} elapsed
   */
  ue: function updateEntity(entity, elapsed) {},
  /**
   * Process tick.
   *
   * @param  {float} elapsed
   */
  u: function update(elapsed) {
    var entities = this.e, i;
    for (i in entities) {
      this.ue(entities[i], elapsed);
    }
  }
});

/**
 * Manage entity tags.
 *
 * @param  {EventManager} eventManager
 */
function TagManager(eventManager) {
  // Private variables
  var entityByTag = {};
  var tagByEntity = [];

  // Methods variables
  var tag;

  eventManager.a(EVENT_ENTITY_KILLED, function onEntityKilled(entity) {
    if (tag = tagByEntity[entity.i]) {
      delete tagByEntity[entity.i];
      delete entityByTag[tag];
    }
  });

  __mixin(this, {
    /**
     * Tag an entity.
     *
     * @param  {String} tag
     * @param  {Entity} entity
     */
    r: function register(tag, entity) {
      entityByTag[tag] = entity;
      tagByEntity[entity.i] = tag;
    },
    /**
     * Retrieve an entity by its tag.
     *
     * @param  {String} tag
     */
    g: function get(tag) {
      return entityByTag[tag];
    },
    /**
     * Unregister all tags.
     */
    c: function clear() {
      entityByTag = {};
      tagByEntity = [];
    }
  });
}

/**
 * Store textures.
 */
function TextureManager() {
  // Private variables
  var image = new Image();
  var textures = {};
  var animations = {};

  // Methods variables
  var ix, iy;

  __mixin(this, {
    /**
     * Define the base spritesheet.
     *
     * @param  {String} spritesheet
     * @param  {Function} callback
     */
    l: function load(spritesheet, callback) {
      image.src = spritesheet;
      image.onload = function() {
        callback();
      };
    },
    /**
     * Slice the spritesheet in order to define textures.
     *
     * @param  {String} name
     * @param  {int} x
     * @param  {int} y
     * @param  {int} width
     * @param  {int} height
     * @param  {int} repeatX
     * @param  {int} repeatY
     */
    s: function slice(name, x, y, width, height, repeatX, repeatY) {
      repeatX = repeatX || 1;
      repeatY = repeatY || 1;

      var frames = textures[name] = [];
      for (iy = 0; iy < repeatY; iy++) {
        for (ix = 0; ix < repeatX; ix++) {
          frames.push({
            s: image,
            f: {
              x: x + ix * width,
              y: y + iy * height,
              w: width,
              h: height
            }
          });

          // DEBUG: Store texture name
          __PW_DEBUG && (frames[frames.length - 1].f.n = name);
        }
      }
    },
    /**
     * Define an animation.
     *
     * @param  {String} name
     * @param  {int[]} frames
     * @param  {float} duration
     */
    d: function defineAnimation(name, frames, duration) {
      animations[name] = {
        f: frames,
        d: duration ? (1 / duration * 1000 | 0) : 0xFFFF
      };

      // DEBUG: Store animation name
      __PW_DEBUG && (animations[name].n = name);
    },
    /**
     * Get the specified texture group.
     *
     * @param  {String} name
     * @return {Object[]}
     */
    g: function getTexture(name) {
      return textures[name];
    },
    /**
     * Get the specified animation.
     *
     * @param  {String} name
     * @return {Object[]}
     */
    a: function getAnimation(name) {
      return animations[name];
    }
  });
}

function createCanvas() {
  return document.createElement('canvas');
}

function Renderer(width, height) {
  var that = this; // Ugly minification trick

  var canvas = that.c = createCanvas();
  var ctx = canvas.getContext('2d');

  that.w = canvas.width = width;
  that.h = canvas.height = height;

  __mixin(that, {
    r: function render(stage) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      stage._t();
      that.o(stage);
    },
    o: function renderObject(object) {
      if (!object.v) {
        return;
      }

      if (object instanceof DisplayObjectContainer) {
        var children = object._c, i = 0, n = children.length;
        for (; i < n; i++) {
          that.o(children[i]);
        }

        return;
      }

      ctx.save();
      ctx.globalAlpha = object.o;

      if (object instanceof Sprite) {
        if (object.tx instanceof RenderTexture) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(object.tx.s, -object._x, -object._y, width, height, 0, 0, width, height);
        } else {
          var frame = object.tx.f;
          ctx.setTransform(object.sx, 0, 0, object.sy, object._x, object._y);
          ctx.drawImage(object.tx.s, frame.x, frame.y, frame.w, frame.h, -object.c.x * frame.w | 0, -object.c.y * frame.h | 0, frame.w, frame.h);
        }
      } else if (object instanceof Graphics) {
        ctx.setTransform(object.sx, 0, 0, object.sy, object._x, object._y);
        object._batch(ctx, object._color);
      }

      ctx.restore();
    }
  });
}

function DisplayObject() {
  var that = this;

  that.x = that.y = 0;
  that.o = 1;
  that.v = 1;
  that.sx = that.sy = 1;

  that._x = that._y = 0;
  that._o = 1;
  that._p = null;
}

__define(DisplayObject, {
  _t: function _transform() {
    var that = this;
    var parent = that._p;

    // Calculate effective position
    that._x = parent._x + that.x;
    that._y = parent._y + that.y;

    // Calculate effective alpha
    that._o = parent._o * that.o;
  }
});

function Graphics(batch, color) {
  var that = this;
  DisplayObject.call(that);
  that._batch = batch;
  that._color = color;
}

__extend(Graphics, DisplayObject);

function Sprite(textures, c, f) {
  var that = this;
  DisplayObject.call(that);
  that.tx = textures[f || 0];
  that.c = c || {x: 0, y: 0};
}

__extend(Sprite, DisplayObject);

function AnimatedSprite(textures, animations, defaultAnimation, c) {
  var that = this;
  Sprite.call(that, textures, c, 0);
  that.t = textures;
  that.a = animations;
  that.p(defaultAnimation);
}

__extend(AnimatedSprite, Sprite, {
  p: function play(anim) {
    var that = this;
    if (that.an != anim) {
      that.tx = that.t[that.a[that.an = anim].f[that.f = that.d = 0]];
    }
  },
  pt: function advancePlayTime(elapsed) {
    var that = this;
    if (that.an) {
      var frames = that.a[that.an].f;
      var duration = that.a[that.an].d;

      // Go to the next frame
      that.d += elapsed;
      while (that.d >= duration) {
        that.d -= duration;
        that.f = (that.f + 1) % frames.length;
        that.tx = that.t[frames[that.f]];
      }
    }
  }
});

function DisplayObjectContainer() {
  DisplayObject.call(this);
  this._c = [];
}

__extend(DisplayObjectContainer, DisplayObject, {
  a: function addChild(child) {
    if (child._p) {
      child._p.r(child);
    }

    this._c.push(child);
    child._p = this;
    return child;
  },
  r: function removeChild(child) {
    var children = this._c;
    var i = children.indexOf(child);
    if (i >= 0) {
      children.splice(i, 1);
      child._p = null;
    }
    return child;
  },
  _t: function _transform() {
    DisplayObject.prototype._t.call(this);

    var children = this._c;
    var i = children.length;

    while (i--) {
      children[i]._t();
    }
  }
});

function Stage() {
  DisplayObjectContainer.call(this);
}

__extend(Stage, DisplayObjectContainer, {
  _t: function _transform() {
    var children = this._c;
    var i = children.length;

    while (i--) {
      children[i]._t();
    }
  }
});

function RenderTexture(width, height) {
  var that = this;
  var renderer = new Renderer(width, height);

  that.s = renderer.c;
  that.frame = {
    x: 0,
    y: 0,
    w: width,
    h: height
  };

  __mixin(that, {
    r: function render(object, position) {
      if (position) {
        object._x = position.x;
        object._y = position.y;
      }

      renderer.o(object);
    }
  });
}

/**
 * @param  {HTMLCanvasElement} canvas
 * @param  {int} width
 * @param  {int} height
 * @param  {int} scale
 */
function Buffer(canvas, width, height, scale) {
  var ctx = canvas.getContext('2d');
  var renderer = new Renderer(width, height);
  var textureCanvas;
  var textureCtx;
  var texture;

  // Resize canvas
  var w = canvas.width = scale * width;
  var h = canvas.height = scale * height;

  // Disable smoothing
  ctx.webkitImageSmoothingEnabled = ctx.mozImageSmoothingEnabled = false;

  // Generate overlay texture
  textureCanvas = createCanvas();
  textureCanvas.width = textureCanvas.height = scale;
  textureCtx = textureCanvas.getContext('2d');
  textureCtx.fillStyle = 'rgba(255,255,255,.02)';
  textureCtx.fillRect(1, 0, scale - 2, 1);
  textureCtx.fillRect(0, 1, 1, scale - 2);
  textureCtx.fillStyle = 'rgba(0,0,0,.05)';
  textureCtx.fillRect(1, scale - 1, scale - 2, 1);
  textureCtx.fillRect(scale - 1, 1, 1, scale - 2);
  texture = ctx.createPattern(textureCanvas, 'repeat');

  /**
   * Render game.
   *
   * @param  {Stage} stage
   */
  this.r = function render(stage) {
    // Draw game
    renderer.r(stage);
    ctx.drawImage(renderer.c, 0, 0, renderer.w, renderer.h, 0, 0, w, h);

    // Draw pixel filter
    ctx.fillStyle = texture;
    ctx.fillRect(0, 0, w, h);
  };
}

function BinaryHeap(scoreFunction) {
  var data = [];
  var length = 0;

  function sinkDown(i) {
    var element = data[i];
    var parent;
    var parentI;
    while (i) {
      parentI = ((i + 1) >> 1) - 1;
      parent = data[parentI];
      if (scoreFunction(element) < scoreFunction(parent)) {
        data[i] = parent;
        data[i = parentI] = element;
      } else {
        break;
      }
    }
  }

  function bubbleUp(i) {
    var element = data[i];
    var score = scoreFunction(element);

    while (1) {
      var child2i = (i + 1) << 1;
      var child1i = child2i - 1;
      var child1Score;
      var swap = -1;

      if (child1i < length) {
        var child1 = data[child1i];
        if ((child1Score = scoreFunction(child1)) < score) {
          swap = child1i;
        }
      }

      if (child2i < length) {
        var child2 = data[child2i];
        if (scoreFunction(child2) < (swap < 0 ? score : child1Score)) {
          swap = child2i;
        }
      }

      if (swap < 0) {
        break;
      }

      data[i] = data[swap];
      data[i = swap] = element;
    }
  }

  __mixin(this, {
    a: function push(element) {
      data[length++] = element;
      sinkDown(length - 1);
    },
    r: function pop() {
      if (!length) throw length;
      var element = data[0];
      var end = data[--length];
      if (length) {
        data[0] = end;
        bubbleUp(0);
      }

      return element;
    },
    n: function size() {
      return length;
    }
  });
}

var AStar = (function() {
  // Private variables
  var grid;

  // Methods variables
  var x, y;

  function pushIfExists(results, x, y) {
    grid[y] && grid[y][x] && results.push(grid[y][x]);
  }

  function manhattanHeuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  return {
    init: function(map, isWall) {
      // Build the grid
      grid = [];
      for (y = map.length; y--;) {
        grid[y] = [];
        for (x = map[0].length; x--;) {
          grid[y][x] = {
            w: isWall(map[y][x]), // Wall
            x: x, // Position X
            y: y, // Position Y
            v: 0, // Visited
            c: 0, // Closed
            h: 0, // Heuristic score
          };
        }
      }
    },
    w: function setWall(x, y, flag) {
      grid[y][x].w = flag;
    },
    r: function ray(start, end) {
      var deltaX = end.x - start.x;
      var deltaY = end.y - start.y;
      var steps = Math.ceil(Math.sqrt(deltaX * deltaX + deltaY * deltaY));
      var stepX = deltaX / steps;
      var stepY = deltaY / steps;
      var currX = start.x - stepX;
      var currY = start.y - stepY;

      while (steps--) {
        if (grid[(currY += stepY) | 0][(currX += stepX) | 0].w) {
          return false;
        }
      }

      return true;
    },
    s: function search(start, end) {
      var heap = new BinaryHeap(function(node) {
        if (!node) throw "";
        return node.h;
      });

      // Reset grid
      var current;
      for (y = grid.length; y--;) {
        for (x = grid[0].length; x--;) {
          current = grid[y][x];
          current.v = current.c = current.h = current.p = 0;
        }
      }

      start = grid[start.y][start.x];
      end = grid[end.y][end.x];
      heap.a(start);

      while (heap.n()) {
        current = heap.r();
        if (current == end) {
          var curr = current;
          var ret = [];

          while (curr.p) {
            ret.push(curr);
            curr = curr.p;
          }

          return ret.reverse();
        }

        current.c = 1;

        x = current.x;
        y = current.y;

        var neighbors = [];
        pushIfExists(neighbors, x - 1, y); // West
        pushIfExists(neighbors, x + 1, y); // East
        pushIfExists(neighbors, x, y - 1); // North
        pushIfExists(neighbors, x, y + 1); // South

        for (var i = neighbors.length; i--;) {
          var neighbor = neighbors[i];
          if (!neighbor.c && !neighbor.w && !neighbor.v) {
            neighbor.v = 1;
            neighbor.p = current;
            neighbor.h = neighbor.h || manhattanHeuristic(neighbor, end);

            heap.a(neighbor);
          }
        }
      }

      return [];
    }
  };
})();

var TILE_BLANK = 0;
var TILE_FLOOR = 1;

function Dungeon(width, height, map, doors, chests, mobs, prev, next) {
  this.w = width;
  this.h = height;
  this.m = map;
  this.d = doors;
  this.c = chests;
  this.e = mobs;
  this.p = prev;
  this.n = next;
}

function isWall(dungeon, x, y) {
  return x < 0 || y < 0 || x >= dungeon.w || y >= dungeon.h || isWallTile(dungeon.m[y][x]);
}

function isWallTile(t) {
  return t != TILE_FLOOR;
}

var generateDungeon = (function() {
  function getBranchingPosition(room) {
    var x = room.x;
    var y = room.y;
    var w = room.w - 1;
    var h = room.h - 1;

    // Get random branching wall
    //   - 0: West
    //   - 1: East
    //   - 2: South
    //   - 3: North
    var direction = getRandomInt(0, 3);

    // North or south
    if (direction > 1) {
      return {
        d: direction,
        x: x + getRandomInt(1, w - 1),
        y: y + (direction > 2 ? 0 : h)
      };
    }

    // East or west
    return {
      d: direction,
      x: x + (direction ? w : 0),
      y: y + getRandomInt(1, h - 1)
    };
  }

  function generateDungeon(width, height, minSize, maxSize) {
    var x, y, w, h, r, i;
    var rooms = [], room;
    var doors = [];
    var chests = [];
    var mobs = [];

    // Create an empty map
    var map = [];
    for (y = height; y--;) {
      map[y] = [];
      for (x = width; x--;) {
        map[y][x] = TILE_BLANK;
      }
    }

    // Generate the first room at the center of the map
    w = getRandomInt(minSize, maxSize);
    h = getRandomInt(minSize, maxSize);
    rooms.push(room = new Rectangle((width - w) / 2 | 0, (height - h) / 2 | 0, w, h));

    // Draw it
    dig(map, room.x + 1, room.y + 1, room.x + w - 2, room.y + h - 2);

    for (i = width * height * 2; i-- >= 0;) {
      // Generate a new room
      room = new Rectangle(0, 0, getRandomInt(minSize, maxSize), getRandomInt(minSize, maxSize));

      // Get the branching position
      var branchingPos = getBranchingPosition(getRandomElement(rooms));
      var dx = branchingPos.x;
      var dy = branchingPos.y;
      if (branchingPos.d > 2) { // North
        x = -room.w / 2;
        y = -room.h;
        dy--;
      } else if (branchingPos.d > 1) { // South
        x = -room.w / 2;
        y = 1;
        dy++;
      } else if (branchingPos.d) { // East
        x = 1;
        y = -room.h / 2;
        dx++;
      } else { // West
        x = -room.w;
        y = -room.h / 2;
        dx--;
      }

      // Ensure that we have integers
      room.x = branchingPos.x + x | 0;
      room.y = branchingPos.y + y | 0;

      // Ensure that we have enough space for the room
      var free = room.x >= 0 && room.y >= 0 && (room.x + room.w) < width && (room.y + room.h) < height;
      for (r = rooms.length; r-- && free;) {
        if (room.o(rooms[r])) {
          free = false;
        }
      }

      if (free) {
        // Draw the room and dig a wall
        dig(map, room.x + 1, room.y + 1, room.x + room.w - 2, room.y + room.h - 2);
        dig(map, branchingPos.x, branchingPos.y, dx, dy);

        // Put a door
        doors.push(branchingPos);
        rooms.push(room);
      } else {
        i--;
      }
    }

    // Define entrance and exit rooms
    var entrance = getRandomElement(rooms);
    var exit;
    do {
      exit = getRandomElement(rooms);
    } while (entrance === exit);

    // Add mobs
    var prob = [0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4];
    for (r = rooms.length; r--;) {
      room = rooms[r];
      if (room !== entrance) {
        for (i = getRandomElement(prob); i--;) {
          mobs.push({
            x: room.x + getRandomInt(1, room.w - 2),
            y: room.y + getRandomInt(1, room.h - 2),
          });
        }
      }
    }

    // Place entrance elevator
    do {
      x = entrance.x + getRandomInt(1, entrance.w - 2);
    } while (!isWallTile(map[entrance.y][x]));
    entrance = {x: x, y: entrance.y};

    // Place exit elevator
    do {
      x = exit.x + getRandomInt(1, exit.w - 2);
    } while (!isWallTile(map[exit.y][x]));
    exit = {x: x, y: exit.y};

    return new Dungeon(width, height, map, doors, chests, mobs, entrance, exit);
  }

  function dig(map, x1, y1, x2, y2) {
    var tmp;

    if (x1 > x2) {
      tmp = x1; x1 = x2; x2 = tmp;
    }

    if (y1 > y2) {
      tmp = y1; y1 = y2; y2 = tmp;
    }

    for (var y = y1; y <= y2; y++) {
      for (var x = x1; x <= x2; x++) {
        map[y][x] = TILE_FLOOR;
      }
    }
  }

  return generateDungeon;
})();

if (__PW_DEBUG) {
  var dumpDungeon = function(dungeon) {
    var s = '';
    for (var y = 0; y < dungeon.h; y++) {
      for (var x = 0; x < dungeon.w; x++) {
        var t = dungeon.m[y][x];
        var tile;
        switch (t) {
          case 1:
            tile = ' ';
            break;

          case 0:
            tile = '#';
            break;

          default:
            tile = t;
        }

        s += tile;
      }

      s += "\n";
    }

    return s;
  };
}

// Globals
// -------

// Game managers
var __evt = new EventManager();
var __em = new EntityManager(__evt);
var __gm = new GroupManager(__evt);
var __sm = new SystemManager(__evt);
var __tm = new TagManager(__evt);

// Current level
var __level;

// Tick dispatcher
var __ticker = new Ticker();

// Rendering engine
var __stage;
var __buffer = new Buffer($('g'), __PW_GAME_WIDTH, __PW_GAME_HEIGHT, __PW_GAME_SCALE);
var __textureManager = new TextureManager();


// Identifiers
// -----------

// Tags
var TAG_PLAYER = 1;
var TAG_WORLD = 2;
var TAG_EXIT = 3;

// Groups
var GROUP_BULLETS = 1;
var GROUP_DOORS = 2;
var GROUP_LOOTS = 3;

// Events
var EVENT_HIT = 'h';

// Animation states
var STATE_IDLE = '_';
var STATE_WALK = 'w';
var STATE_ATTACK = 'a';

// Weapons
var WEAPON_PISTOL = 0;
var WEAPON_SMG = 3;
var WEAPON_SHOTGUN = 5;
var WEAPON_RIFLE = 7;
var WEAPON_SNIPER = 9;


// Textures
// --------

// World tiles
__textureManager.s('r', 0, 0, 16, 16);    // Roof
__textureManager.s('w', 0, 16, 16, 16);   // North wall
__textureManager.s('f', 0, 32, 16, 16);   // Floor
__textureManager.s('dh', 16, 30, 16, 18); // Horizontal door
__textureManager.s('dv', 112, 0, 5, 25);  // Vertical door
__textureManager.s('e', 32, 31, 16, 16);  // Elevator
__textureManager.s('a', 48, 30, 7, 10);   // Light arrow

// Mobs
__textureManager.s('h', 16, 0, 8, 15, 12);  // Hero
__textureManager.s('b', 16, 15, 8, 15, 12); // Bodyguard

// Weapons
__textureManager.s('w' + WEAPON_SMG, 0, 48, 15, 12);     // SMG
__textureManager.s('w' + WEAPON_RIFLE, 15, 48, 18, 10);  // Rifle
__textureManager.s('w' + WEAPON_PISTOL, 33, 48, 13, 11); // Pistol
__textureManager.s('w' + WEAPON_SNIPER, 46, 48, 18, 10); // Sniper
__textureManager.s('w' + WEAPON_SHOTGUN, 64, 49, 18, 8); // Shotgun

// Effects
__textureManager.s('bh', 44, 47, 4, 1);      // Horizontal bullet
__textureManager.s('bv', 48, 44, 1, 4);      // Vertical bullet
__textureManager.s('l', 91, 43, 5, 5, 1, 2); // Weapon loot
__textureManager.s('m', 91, 37, 5, 6);       // Medipack

// Digits
__textureManager.s('9', 55, 30, 6, 7);  // 9
__textureManager.s('8', 61, 30, 6, 7);  // 8
__textureManager.s('7', 67, 30, 6, 7);  // 7
__textureManager.s('6', 73, 30, 6, 7);  // 6
__textureManager.s('5', 79, 30, 6, 7);  // 5
__textureManager.s('4', 85, 30, 6, 7);  // 4
__textureManager.s('3', 91, 30, 6, 7);  // 3
__textureManager.s('2', 97, 30, 6, 7);  // 2
__textureManager.s('1', 103, 30, 4, 7); // 1
__textureManager.s('0', 107, 30, 6, 7); // 0
__textureManager.s('/', 113, 30, 5, 7); // Slash

// HUD
__textureManager.s('hh', 55, 37, 10, 9);  // Heart
__textureManager.s('hb', 65, 37, 10, 10); // Bullets
__textureManager.s('tb', 76, 37, 1, 12);  // Text box background
__textureManager.s('tr', 76, 37, 5, 12);  // Text box right border
__textureManager.s('bl', 82, 37, 4, 18);  // Big box left border
__textureManager.s('bb', 86, 37, 1, 18);  // Big box background
__textureManager.s('br', 87, 37, 4, 18);  // Big box right border


// Animations
// ----------

__textureManager.d('_s', [0]);             // Idle south
__textureManager.d('_n', [1]);             // Idle north
__textureManager.d('_h', [2]);             // Idle west or east
__textureManager.d('ws', [3, 4], 6);       // Walking south
__textureManager.d('wn', [5, 6], 6);       // Walking north
__textureManager.d('wh', [7, 2, 8, 2], 9); // Walking west or east
__textureManager.d('as', [9]);             // Attacking south
__textureManager.d('an', [10]);            // Attacking north
__textureManager.d('ah', [11]);            // Attacking west or east
__textureManager.d('l', [0, 1], 8);        // Shining loot


// Game runner
// -----------

/**
 * Start the game.
 */
function main() {
  // Capture game controls
  Input.c([32, 37, 38, 39, 40]);

  // Load the main spritesheet
  __textureManager.l(__PW_ASSETS_DIR + 't.png', function onLoad() {
    __ticker.r(waitLoop);
  });
}

/**
 * Wait until the game is started.
 */
function waitLoop() {
  if (Input.j(32)) { // SPACE
    // Initialize the game
    loadLevel(__PW_LEVELS);

    // Start the game loop
    __ticker.s();
    __ticker.r(gameLoop);

    // Display game screen
    $('p').className = 'g';
  }
}

/**
 * Process the current tick.
 * @param  {float} elapsed
 */
function gameLoop(elapsed) {
  __sm.u(elapsed);
  __buffer.r(__stage);
}


// Game initialization
// -------------------

function loadLevel(number) {
  var health, weapon;

  // Set current level
  __level = number;

  // Clear previous level
  if (__stage) {
    // Save player state
    var player = __tm.g(TAG_PLAYER);
    if (player) {
      health = player.g(Health);
      weapon = player.g(Weapon);
    }

    // Unregister game events
    __evt.r(EVENT_HIT);

    // Reset managers
    __em.c();
    __gm.c();
    __sm.c();
    __tm.c();
  }

  // Create a new stage
  __stage = new Stage();

  // Create game layers
  var cameraLayer = __stage.a(new DisplayObjectContainer());
  var hudLayer    = __stage.a(new DisplayObjectContainer());
  var gameLayer   = cameraLayer.a(new DisplayObjectContainer());
  var fogLayer    = cameraLayer.a(new DisplayObjectContainer());
  var debugLayer  = __PW_DEBUG ? cameraLayer.a(new DisplayObjectContainer()) : null;

  // Create game systems
  __sm.a(new KeyboardControlSystem());
  __sm.a(new AISystem());
  __sm.a(new PathFollowSystem());
  __sm.a(new MovementSystem());
  __sm.a(new CollisionSystem());
  __sm.a(new BulletSystem());
  __sm.a(new DamageSystem());
  __sm.a(new DoorSystem());
  __sm.a(new CameraSystem(cameraLayer));
  __PW_DEBUG && __sm.a(new BoundsRenderingSystem(debugLayer));
  __sm.a(new SpriteDirectionSystem());
  __sm.a(new RenderingSystem(gameLayer));
  !__PW_DEBUG && __sm.a(new FogSystem(cameraLayer, fogLayer));
  __sm.a(new HUDSystem(hudLayer));
  __sm.a(new ExpirationSystem());

  // Generate world
  var world = EntityCreator.world();
  var dungeon = world.g(Dungeon);

  // Initialize path finder
  AStar.init(dungeon.m, isWallTile);

  // Create player
  EntityCreator.hero(dungeon.p, health, weapon);

  // Create exit
  EntityCreator.exit(dungeon.n);

  // Create doors
  for (i = dungeon.d.length; i--;) {
    EntityCreator.door(dungeon.d[i]);
  }

  // Create enemies
  for (i = dungeon.e.length; i--;) {
    EntityCreator.bodyguard(dungeon.e[i]);
  }
}

function nextLevel() {
  // Stop the game
  __ticker.s();

  // Delay next screen
  setTimeout(function() {
    if (--__level) {
      // Next level
      loadLevel(__level);
      __ticker.r(gameLoop);
    } else {
      // Display end screen
      $('p').className = 'w';
      __ticker.r(waitLoop);
    }
  }, 1500);
}

function gameOver() {
  // Stop the game
  __ticker.s();

  // Delay game over screen
  setTimeout(function() {
    // Display game over screen
    __ticker.r(waitLoop);
    $('p').className = 'f';
  }, 1500);
}

/**
 * Entity spatial position.
 *
 * @param {float} x Horizontal coordinate
 * @param {float} y Vertical coordinate
 * @param {float} r Rotation
 */
function Position(x, y, r) {
  this.x = x || 0;
  this.y = y || 0;
  this.r = r || 0;

  /**
   * Convert the position into grid position.
   *
   * @return {Object}
   */
  this.g = function toGrid() {
    return {
      x: this.x / 16 | 0,
      y: this.y / 16 | 0
    };
  };
}

/**
 * Entity bounds.
 *
 * @param {int} width
 * @param {int} height
 */
function Bounds(width, height) {
  Rectangle.call(this, 0, 0, width, height);
}

__extend(Bounds, Rectangle, {
  /**
   * Translate the bounds to the specified position.
   *
   * @param {Position} position
   */
  t: function translate(position) {
    this.x = (position.x | 0) - (this.w / 2 | 0);
    this.y = (position.y | 0) - (this.h / 2 | 0);
  }
});

/**
 * Entity motion.
 *
 * @param {float} dx
 * @param {float} dy
 * @param {float} friction
 */
function Motion(dx, dy, friction) {
  this.dx = dx || 0;
  this.dy = dy || 0;
  this.f = friction || 1;
}

/**
 * Manage entity display.
 *
 * @param {DisplayObject} gfx
 * @param {Boolean} fade
 */
function Display(gfx, fade) {
  this.gfx = gfx;
  this.f = fade;
}

/**
 * Holds the remaining entity lifetime.
 *
 * @param {float} t
 */
function Lifetime(t) {
  this.m = this.t = t;
}

/**
 * Holds the entity current state.
 *
 * @param {String} s
 */
function State(s) {
  this.s = s;
}

/**
 * Entity health monitor.
 *
 * @param {int} h Entity current hit points
 * @param {Boolean} b Can the entity bleed?
 * @param {Array} c Blood colors
 */
function Health(h, b, c) {
  this.h = h;
  this.b = b;
  this.c = c;
}

/**
 * AI brain.
 */
function Brain() {
  this.p = [];
  this.a = 0;
}

/**
 * Medipack.
 */
function Medipack() {}

/**
 * Entity weapon.
 *
 * @param {int} type Type
 * @param {float} fireRate Fire rate
 * @param {int} dmg Damage
 * @param {int} size Barrel size
 * @param {float} reloadTime Reload time
 * @param {Boolean} fullAuto Does the weapon allow full auto?
 * @param {int} spread Number of spread bullets
 */
function Weapon(type, fireRate, dmg, size, reloadTime, fullAuto, spread) {
  this.t = type;
  this.d = dmg;
  this.fr = fireRate;
  this.rt = reloadTime;
  this.fa = fullAuto;
  this.sp = spread || 1;
  this.bs = size;
  this.b = size;

  __mixin(this, {
    r: function reload() {
      this.b = this.bs;
    },
    c: function canShoot() {
      return this.b > 0;
    },
    s: function shoot() {
      this.b--;
    },
  });
}

/**
 * Holds door specifications.
 *
 * @param {Boolean} k Does the door require a key?
 */
function Door(k) {
  this.k = k;
}

function bloodSpray(size, color) {
  var offset = getRandomElement([0, 0.5]);
  return new Graphics(function(ctx) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.fillRect(offset, offset, size, size);
    ctx.closePath();
  });
}

var EntityCreator = (function() {
  var middleCenter = {x: 0.5, y: 0.5};
  var gibsBlood = ['#c30', '#920', '#b20', '#820'];
  var gibsSparkles = ['#eeb', '#ffe', '#fd6'];
  var entity;

  function getFourWaysAnimatedSprite(texture) {
    return new AnimatedSprite(__textureManager.g(texture), {
      _n: __textureManager.a('_n'),
      _s: __textureManager.a('_s'),
      _h: __textureManager.a('_h'),
      wn: __textureManager.a('wn'),
      ws: __textureManager.a('ws'),
      wh: __textureManager.a('wh'),
      an: __textureManager.a('an'),
      as: __textureManager.a('as'),
      ah: __textureManager.a('ah')
    }, '_s', middleCenter);
  }

  return {
    exit: function(pos) {
      __tm.r(TAG_EXIT, entity = __em.e(
        new Position(pos.x * 16 + 6, pos.y * 16 + 10),
        new Bounds(11, 16)
      ));

      return entity;
    },
    door: function(pos) {
      var x = pos.x * 16;
      var y = pos.y * 16;
      if (pos.d > 1) {
        entity = __em.e(
          new Position(x + 8, y + (pos.d > 2 ? 0 : 16)),
          new Bounds(16, 14),
          new Display(new Sprite(__textureManager.g('dh'), middleCenter))
        );
      } else {
        entity = __em.e(
          new Position(x + (pos.d ? 16 : 0), y + 3),
          new Bounds(3, 25),
          new Display(new Sprite(__textureManager.g('dv'), middleCenter))
        );
      }

      entity.a(new Door());
      entity.a(new Health(2, false, gibsSparkles));

      __gm.a(GROUP_DOORS, entity);
      return entity;
    },
    hero: function(pos, health, weapon) {
      __tm.r(TAG_PLAYER, entity = __em.e(
        health || new Health(__PW_PLAYER_LIFE, true, gibsBlood),
        weapon ||WeaponCreator.g(WEAPON_PISTOL, 2),
        new Position(pos.x * 16 + 7, pos.y * 16 + 26),
        new Bounds(6, 13),
        new Motion(),
        new Display(getFourWaysAnimatedSprite('h')),
        new Cooldown(),
        new State(STATE_IDLE)
      ));

      return entity;
    },
    bodyguard: function(pos) {
      return __em.e(
        WeaponCreator.g(-1),
        new Position(pos.x * 16 + 7, pos.y * 16 + 10),
        new Bounds(8, 13),
        new Motion(),
        new Display(getFourWaysAnimatedSprite('b')),
        new Health(5, true, gibsBlood),
        new Brain(),
        new Cooldown(),
        new State(STATE_IDLE)
      );
    },
    bullet: function(pos, weapon) {
      var i = weapon.sp;
      var v = pos.r == 180 || !pos.r;
      var r = pos.r / 180 * Math.PI;
      while (i--) {
        var r2 = (pos.r + getRandomInt(-3, 3) + i * 8 - 4 * (weapon.sp - 1)) / 180 * Math.PI;
        var s;

        __gm.a(GROUP_BULLETS, __em.e(
          weapon,
          new Position(pos.x + (v ? 0 : (pos.r > 0 ? 5 : -5)), pos.y + (v ? (!pos.r ? 10 : -10) : 0), pos.r),
          new Bounds(3, 3),
          new Motion(120 * Math.sin(r2) | 0, 120 * Math.cos(r2) | 0),
          new Display(s = new Sprite(__textureManager.g(v ? 'bv' : 'bh'), v ? {x: 0, y: 1} : {x: 1, y: 0}))
        ));

        s.sx = pos.r < 0 ? -1 : 1;
        s.sy = pos.r == 180 ? -1 : 1;
      }
    },
    gib: function(pos, color, power) {
      var size = !getRandomInt(0, 3) ? 2 : 1;
      return __em.e(
        new Lifetime(power * 0.5),
        new Position(pos.x, pos.y),
        new Motion(power * getRandomInt(-70, 70), power * getRandomInt(-70, 70), 0.95),
        new Display(bloodSpray(size, color), true)
      );
    },
    weapon: function(pos, weapon) {
      __gm.a(GROUP_LOOTS, entity = __em.e(
        weapon, pos, // Reuse components
        new Display(new AnimatedSprite(__textureManager.g('l'), {l: __textureManager.a('l')}, 'l', middleCenter)),
        new Bounds(3, 3)
      ));

      return entity;
    },
    medic: function(pos) {
      __gm.a(GROUP_LOOTS, entity = __em.e(
        pos, // Reuse component
        new Medipack(),
        new Display(new Sprite(__textureManager.g('m'), middleCenter)),
        new Bounds(3, 4)
      ));

      return entity;
    },
    world: function() {
      var dungeon = generateDungeon(__PW_WORLD_WIDTH, __PW_WORLD_HEIGHT, 4, 7);
      if (__PW_DEBUG) {
        console.log(dumpDungeon(dungeon));
      }

      __tm.r(TAG_WORLD, entity = __em.e(
        new Position(),
        new Display(new Tilemap(dungeon)),
        dungeon
      ));

      return entity;
    }
  };
})();

var WeaponCreator = (function() {
  return {
    g: function generate(type, quality) {
      var fireRate, barrelSize;
      var dmg = 1;
      var reloadTime = getRandomInt(8, 12) / 10.0;
      var fullAuto = false;
      var spread = 1;
      // Generate weapon
      type = type < 0 ? getRandomInt(0, 9) : type;
      if (type < 3) {
        // We have a pistol
        type = WEAPON_PISTOL;
        fireRate = getRandomInt(1, 4) / 10;
        dmg = getRandomElement([1, 1, 2, 3]);
        barrelSize = getRandomElement([6, 7, 8, 13]);
        fullAuto = !getRandomInt(0, 20);
      } else if (type < 5) {
        // We have an SMG
        type = WEAPON_SMG;
        fireRate = getRandomInt(8, 30) / 100;
        barrelSize = getRandomElement([25, 25, 30]);
        fullAuto = true;
      } else if (type < 7) {
        // We have a shotgun
        type = WEAPON_SHOTGUN;
        fireRate = getRandomInt(3, 5) / 10;
        dmg = getRandomElement([1, 1, 1, 2, 3]);
        spread = getRandomInt(4, 8);
        reloadTime += spread / 10;
        barrelSize = getRandomElement([3, 5, 7, 8]);
        fullAuto = !getRandomInt(0, 9);
      } else if (type < 9) {
        // We have a rifle
        type = WEAPON_RIFLE;
        fireRate = getRandomInt(12, 35) / 100;
        barrelSize = getRandomElement([25, 30, 30, 35]);
        fullAuto = true;
      } else {
        // We have a sniper
        type = WEAPON_SNIPER;
        fireRate = getRandomInt(7, 14) / 10;
        dmg = getRandomInt(3, 7);
        barrelSize = getRandomInt(2, 5);
      }

      // Adjust quality
      quality = 1 + (quality || 0) / 10.0;
      fireRate /= quality;
      reloadTime /= quality;
      dmg = dmg * quality | 0;
      spread = spread > 1 ? (spread * quality | 0) : spread;

      // Create a weapon component
      var weapon = new Weapon(type, fireRate, dmg, barrelSize, reloadTime, fullAuto, spread);

      if (__PW_DEBUG) {
        console.log(weapon);
      }

      return weapon;
    }
  };
})();

function BitmapText(text) {
  DisplayObjectContainer.call(this);
  text && this.t(text);
}

__extend(BitmapText, DisplayObjectContainer, {
  t: function setText(text) {
    // Remove children
    this._c = [];

    // Grab all letters
    var letters = ('' + text).split('');
    var i = 0, n = letters.length, letter, sprite, offset = 0;

    for (; i < n; i++) {
      // Currently only digits, space and slash are supported
      letter = letters[i];
      if (letter == ' ') {
        offset += 3;
      } else {
        sprite = this.a(new Sprite(__textureManager.g(letters[i])));
        sprite.x = offset;
        offset += sprite.tx.f.w - 1;
      }
    }
  }
});

function Tilemap(dungeon) {
  // Methods variables
  var that = this, texture, sprite, x, y, a, r, i, edges;
  var gibsBlood = ['#930', '#820', '#710'];
  var renderTexture = new RenderTexture(dungeon.w * 16, dungeon.h * 16);

  /**
   * Paint blood splash
   *
   * @param  {Position} pos
   */
  that.b = function paintBlood(pos) {
    for (i = getRandomInt(50, 80); i--;) {
      sprite = bloodSpray(!getRandomInt(0, 3) ? 2 : 1, getRandomElement(gibsBlood));
      sprite.o = getRandomInt(6, 8) / 10;

      a = Math.PI * getRandomInt(-180, 180) / 180;
      r = getRandomInt(0, 8);
      renderTexture.r(sprite, {
        x: pos.x + Math.cos(a) * r,
        y: pos.y + Math.sin(a) * r,
      });
    }
  };

  function isFrontWall(dungeon, x, y) {
    return isWall(dungeon, x, y) && !isWall(dungeon, x, y + 1);
  }

  function isRoof(dungeon, x, y) {
    return isWall(dungeon, x, y) && isWall(dungeon, x, y + 1);
  }

  function addEdge(x1, y1, x2, y2) {
    edges.push(function(ctx, color) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.moveTo(x1 + 0.5, y1 - 0.5);
      ctx.lineTo(x2 + 0.5, y2 - 0.5);
      ctx.stroke();
      ctx.closePath();
    });
  }

  function drawElevator(pos, up) {
    x = pos.x * 16;
    y = pos.y * 16;

    // Draw the elevator
    renderTexture.r(new Sprite(__textureManager.g('e')), {x: x, y: y});

    // Draw light arrow
    x += isFrontWall(dungeon, pos.x - 1, pos.y) ? -8 : (isFrontWall(dungeon, pos.x + 1, pos.y) ? 18 : (isWall(dungeon, pos.x - 1, pos.y) ? -8 : 18));
    sprite = new Sprite(__textureManager.g('a'), {x: 0, y: 0.5});
    sprite.sy = up ? 1 : -1;
    renderTexture.r(sprite, {x: x, y: y + 9});
  }

  // Render map
  for (y = dungeon.h; y--;) {
    for (x = dungeon.w; x--;) {
      var pos = {x: x * 16, y: y * 16};
      edges = [];

      if (isFrontWall(dungeon, x, y)) {
        texture = 'w';

        if (!isWall(dungeon, x, y + 1)) {
          addEdge(0, 17, 16, 17);
        }

        if (!isWall(dungeon, x - 1, y)) {
          addEdge(0, 0, 0, 16);
        }

        if (!isWall(dungeon, x + 1, y)) {
          addEdge(15, 0, 15, 16);
          addEdge(16, 0, 16, 17);
        }
      } else if (isRoof(dungeon, x, y)) {
        texture = 'r';

        if (!isRoof(dungeon, x, y - 1)) {
          addEdge(0, 1, 16, 1);
        }

        if (!isRoof(dungeon, x, y + 1)) {
          addEdge(0, 18, 16, 18);
        }

        if (!isWall(dungeon, x - 1, y)) {
          addEdge(0, 0, 0, 16);
        } else if (!isRoof(dungeon, x - 1, y)) {
          addEdge(0, 2, 0, 16);
        }

        if (!isWall(dungeon, x + 1, y)) {
          addEdge(15, 0, 15, 16);
          addEdge(16, 0, 16, 16);
        } else if (!isRoof(dungeon, x + 1, y)) {
          addEdge(15, 2, 15, 16);
          addEdge(16, 2, 16, 16);
        }
      } else {
        texture = 'f';
      }

      renderTexture.r(new Sprite(__textureManager.g(texture)), pos);

      for (i = edges.length; i--;) {
        renderTexture.r(new Graphics(edges[i], 'rgba(0,0,0,.2)'), pos);
      }
    }
  }

  // Render exits
  drawElevator(dungeon.p);
  drawElevator(dungeon.n, 1);

  Sprite.call(that, [renderTexture]);
}

__extend(Tilemap, Sprite);

/**
 * Manage AI.
 */
function AISystem() {
  IteratingSystem.call(this, Position, Brain, Weapon, Cooldown);

  __evt.a(EVENT_HIT, function(entity) {
    if (this.h(entity)) {
      var player = __tm.g(TAG_PLAYER);
      if (!player) {
        return;
      }

      if (this.h(entity)) {
        var brain = entity.g(Brain);
        if (!brain.a) {
          // Active the entity brain
          brain.a = true;

          // Add reaction cooldown
          entity.g(Cooldown).s('react', 0.8);
        }
      }
    }
  }, this);
}

__extend(AISystem, IteratingSystem, {
  r: function onEntityRemoved(entity) {
    if (getRandomInt(0, 99) < __PW_DROP_RATE_WEAPON) {
      // Drop the current weapon
      EntityCreator.weapon(entity.g(Position), entity.g(Weapon));
    } else if (getRandomInt(0, 99) < __PW_DROP_RATE_MEDIC) {
      // Drop the current weapon
      EntityCreator.medic(entity.g(Position));
    }
  },
  ue: function update(entity) {
    var player = __tm.g(TAG_PLAYER);
    if (!player) {
      return;
    }

    var playerPosition = player.g(Position);
    var brain = entity.g(Brain);
    var cooldown = entity.g(Cooldown);
    var position = entity.g(Position);
    var weapon = entity.g(Weapon);

    var gridPosition = position.g();
    var playerGridPosition = playerPosition.g();
    var seePlayer = AStar.r(gridPosition, playerGridPosition);
    var delay, a, ra;

    // Check if the enemy brain is active
    if (brain.a) {
      if (seePlayer && !cooldown.g('atk') && (gridPosition.x == playerGridPosition.x || gridPosition.y == playerGridPosition.y)) {
          // Stop chasing the player
          brain.p = [];

          // Face him
          r = 180 * Math.atan2(playerPosition.x - position.x, playerPosition.y - position.y) / Math.PI;
          ra = Math.abs(r);
          position.r = ra > 135 ? 180 : (ra < 45 ? 0 : (r < 0 ? -90 : 90));

          // Shoot if the weapon has enough bullets
          if (weapon.c()) {
            // Fire!
            weapon.s();
            EntityCreator.bullet(position, weapon);
            cooldown.s('atk', weapon.fr);
          } else {
            // Reload
            weapon.r();
            cooldown.s('atk', weapon.rt);
          }
      } else {
        if (!cooldown.g('react')) {
          // Chase the player
          brain.p = AStar.s(gridPosition, playerGridPosition);

          // Delay next decision
          cooldown.s('react', 1.0);
        }
      }
    } else {
      if (seePlayer) {
        // Active the entity brain
        brain.a = true;

        // Add reaction cooldown
        cooldown.s('react', 0.8);
      }
    }
  }
});

/**
 * Manage bullets collisions.
 */
function BulletSystem() {
  IteratingSystem.call(this, Bounds, Health);
}

__extend(BulletSystem, IteratingSystem, {
  u: function update() {
    var map = __tm.g(TAG_WORLD).g(Dungeon);
    var bullets = __gm.g(GROUP_BULLETS);
    var bullet;
    for (i = bullets.length; i--;) {
      bullet = bullets[i];
      position = bullet.g(Position);

      if (isWall(map, position.x / 16 | 0, (position.y + 2) / 16 | 0)) {
        __em.k(bullet);
      }
    }

    IteratingSystem.prototype.u.call(this);
  },
  ue: function updateEntity(entity) {
    var bounds = entity.g(Bounds);
    var i;

    // Bullet collisions
    var bullets = __gm.g(GROUP_BULLETS);
    var bullet;
    for (i = bullets.length; i--;) {
      bullet = bullets[i];
      if (bullet.g(Bounds).o(bounds)) {
        __evt.e(EVENT_HIT, entity, bullet);
        __em.k(bullet);
      }
    }
  }
});

/**
 * Manage camera position.
 *
 * @param {DisplayObjectContainer} layer
 */
function CameraSystem(layer) {
  System.call(this);
  this.l = layer;
}

__extend(CameraSystem, System, {
  u: function update() {
    var player = __tm.g(TAG_PLAYER);
    if (!player) {
      return;
    }

    var position = player.g(Position);
    var camera = this.l;

    camera.x = -clamp(position.x - __PW_GAME_WIDTH / 2 | 0, 0, __PW_WORLD_WIDTH * 16 - __PW_GAME_WIDTH);
    camera.y = -clamp(position.y - __PW_GAME_HEIGHT / 2 | 0, 0, __PW_WORLD_HEIGHT * 16 - __PW_GAME_HEIGHT);
  }
});

/**
 * Handle world collisions
 */
function CollisionSystem() {
  System.call(this);
}

__extend(CollisionSystem, System, {
  u: function update(elapsed) {
    // Get player
    var player = __tm.g(TAG_PLAYER);
    if (!player) {
      return;
    }

    var fixPosition, i;
    var position = player.g(Position);
    var bounds = player.g(Bounds);
    var motion = player.g(Motion);

    if (!bounds) {
      return;
    }

    // Get world
    var world = __tm.g(TAG_WORLD);
    var map = world.g(Dungeon);

    // Translate bounds
    var entities = __em.f(Position, Bounds);
    for (i = entities.length; i--;) {
      entities[i].g(Bounds).t(entities[i].g(Position));
    }

    // World collisions
    var tileX = bounds.x / 16 | 0;
    var tileY = (bounds.y + 8) / 16 | 0;
    var tile2X = (bounds.x + bounds.w - 1) / 16 | 0;
    var tile2Y = (bounds.y + bounds.h - 1) / 16 | 0;
    if (isWall(map, tileX, tileY) || isWall(map, tile2X, tileY) || isWall(map, tileX, tile2Y) || isWall(map, tile2X, tile2Y)) {
      fixPosition = 1;
    }

    // Doors collisions
    var doors = __gm.g(GROUP_DOORS);
    for (i = doors.length; i-- && !fixPosition;) {
      doors[i].g(Bounds).o(bounds) && (fixPosition = 1);
    }

    // Fix position and clear velocity
    if (fixPosition) {
      bounds.x = (position.x -= motion.dx * elapsed);
      bounds.y = (position.y -= motion.dy * elapsed);
      motion.dx = motion.dy = 0;
    }
  }
});

/**
 * Manage damages.
 */
function DamageSystem() {
  System.call(this, Health);

  __evt.a(EVENT_HIT, function(entity, bullet) {
    if (this.h(entity)) {
      var player = __tm.g(TAG_PLAYER);
      if (!player) {
        return;
      }

      var position = bullet.g(Position);
      var health = entity.g(Health);
      var weapon = bullet.g(Weapon);
      var damage = weapon.d;
      var i;

      // Generate gibs
      for (i = damage * 2 + getRandomInt(4, 9); i--;) {
        EntityCreator.gib(position, getRandomElement(health.c), 1.0);
      }

      // Kill the entity
      if ((health.h -= damage) <= 0) {
        // Generate more gibs!
        for (i = getRandomInt(20, 30); i--;) {
          EntityCreator.gib(position, getRandomElement(health.c), 1.5);
        }

        // Paint blood splash
        health.b && __tm.g(TAG_WORLD).g(Display).gfx.b(position);

        // Die!
        __em.k(entity);

        // Check if the player died
        entity == player && gameOver();
      }
    }
  }, this);
}

__extend(DamageSystem, System);

/**
 * Manage doors.
 */
function DoorSystem() {
  System.call(this, Position, Door);
}

__extend(DoorSystem, System, {
  a: function onEntityAdded(entity) {
    var position = entity.g(Position);
    AStar.w(position.x / 16 | 0, position.y / 16 | 0, true);
  },
  r: function onEntityRemoved(entity) {
    var position = entity.g(Position);
    AStar.w(position.x / 16 | 0, position.y / 16 | 0, false);
  }
});

/**
 * Manage cooldowns.
 */
function ExpirationSystem() {
  System.call(this);
}

__extend(ExpirationSystem, System, {
  u: function update(elapsed) {
    // Kill expired entities
    var entities = __em.f(Lifetime);
    var i = entities.length;
    for (; i--;) {
      if ((entities[i].g(Lifetime).t -= elapsed) <= 0) {
        __em.k(entities[i]);
      }
    }

    // Update cooldowns
    entities = __em.f(Cooldown);
    i = entities.length;
    for (; i--;) {
      entities[i].g(Cooldown).u(elapsed);
    }
  }
});

/**
 * Manage fog of war.
 *
 * @param {DisplayObjectContainer} camera
 * @param {DisplayObjectContainer} layer
 */
function FogSystem(camera, layer) {
  System.call(this);
  this.c = camera;
  this.l = layer;
  this.f = [];

  var fog = new RenderTexture(16, 16);
  fog.r(new Graphics(function(ctx) {
    ctx.beginPath();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 16, 16);
    ctx.closePath();
  }));

  // Dirty trick to bypass a Renderer bug.
  // I don't have enough time to fix it...
  var fogTexture = {
    s: fog.s,
    f: {x: 0, y: 0, w: 16, h: 16}
  };

  for (var y = __PW_WORLD_HEIGHT; y--;) {
    this.f[y] = [];
    for (var x = __PW_WORLD_WIDTH; x--;) {
      var tile = layer.a(new Sprite([fogTexture]));
      this.f[y][x] = {
        s: tile,
        b: new Rectangle(tile.x = x * 16, tile.y = y * 16, 16, 16)
      };
    }
  }
}

__extend(FogSystem, System, {
  u: function update() {
    var player = __tm.g(TAG_PLAYER);
    if (!player) {
      return;
    }

    var map = __tm.g(TAG_WORLD).g(Dungeon);
    var position = player.g(Position).g();
    var viewport = new Rectangle(-this.c.x, -this.c.y, __PW_GAME_WIDTH, __PW_GAME_HEIGHT);

    // Culling
    for (var y = __PW_WORLD_HEIGHT; y--;) {
      for (var x = __PW_WORLD_WIDTH; x--;) {
        var tile = this.f[y][x];
        tile.s.v = tile.b.o(viewport);
        tile.s.o = 1;
      }
    }

    var fog = this.f;
    var mult = [
      [1,  0,  0, -1, -1,  0,  0,  1],
      [0,  1, -1,  0,  0, -1,  1,  0],
      [0,  1,  1,  0,  0, -1, -1,  0],
      [1,  0,  0,  1, -1,  0,  0, -1]
    ];

    fog[position.y][position.x].s.o = 0;

    function draw(cx, cy, row, start, end, radius, xx, xy, yx, yy) {
      var radius2 = radius * radius;
      var new_start = 0;

      if (start < end) {
        return;
      }

      for (var i = row; i < radius + 1; i++) {
        var dx = -i - 1;
        var dy = -i;
        var blocked = 0;

        //while (~-dx) {
        while (dx <= 0) {
          dx += 1;

          var x = cx + dx * xx + dy * xy;
          var y = cy + dx * yx + dy * yy;

          if (x < __PW_WORLD_WIDTH && x >= 0 && y < __PW_WORLD_HEIGHT && y >=0) {
            var l_slope = (dx - 0.5) / (dy + 0.5);
            var r_slope = (dx + 0.5) / (dy - 0.5);

            if( end > l_slope) {
              break;
            } else if (r_slope < start) {
              if (dx*dx + dy*dy < radius2) {
                fog[y][x].s.o = ((x - position.x) * (x - position.x) + (y - position.y) * (y - position.y)) / radius2;
              }

              if (blocked) {
                if (isWall(map, x, y)) {
                  new_start = r_slope;
                } else {
                  blocked = false;
                  start = new_start;
                }
              } else {
                if (isWall(map, x, y) && i < radius) {
                  blocked = true;
                  draw(cx, cy, i + 1, start, l_slope, radius, xx, xy, yx, yy);
                  new_start = r_slope;
                }
              }
            }
          }
        }

        if (blocked) {
          break;
        }
      }
    }

    // Adjust opacity
    for (var i = 8; i--;) {
      draw(position.x, position.y, 1, 1.0, 0.0, 5, mult[0][i], mult[1][i], mult[2][i], mult[3][i]);
    }
  }
});

/**
 * Render HUD.
 *
 * @param {DisplayObjectContainer} layer
 */
function HUDSystem(layer) {
  System.call(this);

  function createBigBox(width) {
    var box = new DisplayObjectContainer();
    var left, bg, right;

    // Left border
    left = box.a(new Sprite(__textureManager.g('bl')));

    // Background
    bg = box.a(new Sprite(__textureManager.g('bb')));
    bg.x = left.tx.f.w;
    bg.sx = width;

    // Right corner
    right = box.a(new Sprite(__textureManager.g('br')));
    right.x = bg.x + width;

    return box;
  }

  function createTextBox(width) {
    var box = new DisplayObjectContainer();
    var bg, right;

    // Background
    bg = box.a(new Sprite(__textureManager.g('tb')));
    bg.sx = width;

    // Right corner
    right = box.a(new Sprite(__textureManager.g('tr')));
    right.x = width;

    return box;
  }

  var container = layer.a(new DisplayObjectContainer());

  container.x = 131;
  container.y = 160;

  var weaponBox = container.a(createBigBox(14));
  var healthBox = container.a(createBigBox(6));
  var bulletBox = container.a(createBigBox(6));

  weaponBox.x = 0;
  bulletBox.x = 25;
  healthBox.x = 79;
  weaponBox.y = healthBox.y = bulletBox.y = 0;

  var healthTextBox = healthBox.a(createTextBox(9));
  var bulletTextBox = bulletBox.a(createTextBox(32));

  healthTextBox.x = bulletTextBox.x = 14;
  healthTextBox.y = bulletTextBox.y = 3;

  var heart = healthBox.a(new Sprite(__textureManager.g('hh')));
  var bullet = bulletBox.a(new Sprite(__textureManager.g('hb')));

  heart.x = bullet.x = 2;
  heart.y = 5;
  bullet.y = 4;

  var healthText = healthBox.a(new BitmapText());
  var bulletText = bulletBox.a(new BitmapText());

  healthText.x = bulletText.x = 15;
  healthText.y = 6;
  bulletText.y = 6;

  var weaponIcon = weaponBox.a(new Sprite(__textureManager.g('w0')));

  weaponIcon.x = 11;
  weaponIcon.y = 9;
  weaponIcon.c.x = weaponIcon.c.y = 0.5;

  __mixin(this, System.prototype);
  __mixin(this, {
    u: function update() {
      var player = __tm.g(TAG_PLAYER);
      if (!player) {
        healthText.t(0);
        return;
      }

      var health = player.g(Health);
      var weapon = player.g(Weapon);

      // Update weapon
      weaponIcon.tx = __textureManager.g('w' + weapon.t)[0];
      bulletText.t(weapon.b + ' / ' + weapon.bs);

      // Update health
      healthText.t(health.h);
    }
  });
}

/**
 * Control player.
 */
function KeyboardControlSystem() {
  System.call(this);
}

__extend(KeyboardControlSystem, System, {
  u: function update() {
    var player = __tm.g(TAG_PLAYER);
    if (!player) {
      return;
    }

    var x = y = 0;
    var position = player.g(Position);
    var bounds = player.g(Bounds);
    var motion = player.g(Motion);
    var state = player.g(State);
    var cooldown = player.g(Cooldown);
    var weapon = player.g(Weapon);

    if (!bounds) {
      return;
    }

    // Reset movement
    motion.dx = motion.dy = 0;
    state.s = STATE_IDLE;

    if (cooldown.g('atk')) {
      state.s = STATE_ATTACK;
    } else {
      if (!cooldown.g('reload')) {
        // Keypress is allowed only if the weapon has a full auto mode
        if (weapon.fa && Input.p(88) || Input.j(88)) { // X
          // Shoot if the weapon has enough bullets
          if (weapon.c()) {
            weapon.s();
            cooldown.s('atk', weapon.fr);
            EntityCreator.bullet(position, weapon);
          }
        } else if (Input.j(67)) { // C
          // Reload weapon
          weapon.r();
          cooldown.s('reload', weapon.rt);
        }
      }

      if (Input.j(86)) { // V
        // Pick loots
        var loots = __gm.g(GROUP_LOOTS), loot, weap, health;
        for (var i = loots.length; i--;) {
          loot = loots[i];
          if (loot.g(Bounds).o(bounds)) {
            if (weap = loot.g(Weapon)) {
              player.r(Weapon);
              player.a(loot.g(Weapon));
              loot.r(Weapon);
              loot.a(weapon);
            } else {
              __em.k(loot);
              health = player.g(Health);
              health.h = Math.min(health.h + __PW_MEDIC, __PW_PLAYER_LIFE);
            }
          }
        }

        // Go to the next level
        var exit = __tm.g(TAG_EXIT);
        if (exit.g(Bounds).o(bounds)) {
          // Remove player bounds
          player.r(Bounds);
          nextLevel();
          return;
        }
      }

      if (Input.p(37)) { // LEFT
        x = -1;
      } else if (Input.p(39)) { // RIGHT
        x = 1;
      }

      if (Input.p(38)) { // UP
        y = -1;
      } else if (Input.p(40)) { // DOWN
        y = 1;
      }

      // Compute movement speed
      var length = Math.sqrt(x * x + y * y);
      if (length) {
        motion.dx = x / length * 60;
        motion.dy = y / length * 60;
        state.s = STATE_WALK;
      }
    }

    // Update keyboard controller
    Input.u();
  }
});

/**
 * Manage movement.
 */
function MovementSystem() {
  IteratingSystem.call(this, Position, Motion);
}

__extend(MovementSystem, IteratingSystem, {
  ue: function updateEntity(entity, elapsed) {
    var position = entity.g(Position);
    var motion = entity.g(Motion);
    var r, ra;

    // Update position
    position.x += motion.dx * elapsed;
    position.y += motion.dy * elapsed;

    if (motion.dx || motion.dy) {
      // Adjust direction
      r = 180 * Math.atan2(motion.dx, motion.dy) / Math.PI;
      ra = Math.abs(r);
      if (ra == 135) {
        r = 180;
      } else if (ra == 45) {
        r = 0;
      }

      // Update direction
      position.r = r;

      // Apply friction
      motion.dx = Math.abs(motion.dx *= motion.f) < 0.0001 ? 0 : motion.dx;
      motion.dy = Math.abs(motion.dy *= motion.f) < 0.0001 ? 0 : motion.dy;
    }
  }
});

/**
 * Manage enemies paths.
 */
function PathFollowSystem() {
  IteratingSystem.call(this, Position, Motion, State, Cooldown, Brain);
}

__extend(PathFollowSystem, IteratingSystem, {
  ue: function updateEntity(entity) {
    var position = entity.g(Position);
    var gridPosition = position.g();
    var motion = entity.g(Motion);
    var state = entity.g(State);
    var cooldown = entity.g(Cooldown);
    var path = entity.g(Brain).p;

    // Remove old way points
    while (path.length && gridPosition.x == path[0].x && gridPosition.y == path[0].y) {
      path.shift();
    }

    // Move to the next point
    if (path.length) {
      var speed = getRandomInt(30, 50);
      var pt = path[0];
      var a = Math.atan2((pt.y + 0.5) * 16 - position.y, (pt.x + 0.5) * 16 - position.x);
      motion.dx = Math.cos(a) * speed;
      motion.dy = Math.sin(a) * speed;
      state.s = STATE_WALK;
    } else {
      state.s = cooldown.g('atk') ? STATE_ATTACK : STATE_IDLE;
      motion.dx = motion.dy = 0;
    }
  }
});

/**
 * Render game entities.
 *
 * @param {DisplayObjectContainer} layer
 */
function RenderingSystem(layer) {
  IteratingSystem.call(this, Position, Display);
  this.l = layer;
}

__extend(RenderingSystem, IteratingSystem, {
  a: function onEntityAdded(entity) {
    // Add entity to the display list
    this.l.a(entity.g(Display).gfx);
  },
  r: function onEntityRemoved(entity) {
    // Remove entity from the display list
    this.l.r(entity.g(Display).gfx);
  },
  u: function update(elapsed) {
    // Sort elements
    this.l._c.sort(function(objA, objB) {
      return objA.y - objB.y;
    });

    // Update entity graphics
    IteratingSystem.prototype.u.call(this, elapsed);
  },
  ue: function updateEntity(entity, elapsed) {
    var position = entity.g(Position);
    var display = entity.g(Display);
    var gfx = display.gfx;

    // Update asset position
    gfx.x = position.x | 0;
    gfx.y = position.y | 0;

    // Update animation
    if (gfx instanceof AnimatedSprite) {
      gfx.pt(elapsed * 1000 | 0);
    }

    // Fade
    if (display.f) {
      var lifetime = entity.g(Lifetime);
      gfx.o = lifetime.t / lifetime.m;
    }
  }
});

/**
 * Manage sprites direction.
 */
function SpriteDirectionSystem() {
  IteratingSystem.call(this, Position, State, Display);
}

__extend(SpriteDirectionSystem, IteratingSystem, {
  ue: function updateEntity(entity) {
    var position = entity.g(Position);
    var state = entity.g(State);
    var gfx = entity.g(Display).gfx;

    // Adjust direction
    gfx.sx = position.r < 0 ? -1 : 1;

    // Compute animation direction
    var direction;
    if (position.r == 180) {
      direction = 'n';
    } else if (!position.r) {
      direction = 's';
    } else {
      direction = 'h';
    }

    // Adjust animation
    gfx.p(state.s + direction);
  }
});

main();
} (window, document, Object, Math)
