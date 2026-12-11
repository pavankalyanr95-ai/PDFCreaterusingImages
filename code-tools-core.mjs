export function parseJson(source) {
  const text = String(source).trim();
  if (!text) throw new Error("Enter JSON in both fields.");
  try {
    return JSON.parse(text);
  } catch (error) {
    const position = /position (\d+)/i.exec(error.message);
    const suffix = position ? ` at character ${position[1]}` : "";
    throw new Error(`Invalid JSON${suffix}: ${error.message}`);
  }
}

export function formatJson(source) {
  return JSON.stringify(parseJson(source), null, 2);
}

function valueLabel(value) {
  if (value === undefined) return "undefined";
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  return JSON.stringify(value);
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function pathForKey(path, key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
}

export function mapJsonLines(source) {
  const text = String(source);
  const lineStarts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === "\r") {
      if (text[index + 1] === "\n") index += 1;
      lineStarts.push(index + 1);
    } else if (text[index] === "\n") {
      lineStarts.push(index + 1);
    }
  }

  function lineAt(position) {
    let low = 0;
    let high = lineStarts.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (lineStarts[middle] <= position) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  const lines = new Map();
  let position = 0;
  const skipWhitespace = () => {
    while (/\s/.test(text[position] || "")) position += 1;
  };
  const readString = () => {
    const start = position;
    position += 1;
    while (position < text.length) {
      if (text[position] === "\\") position += 2;
      else if (text[position++] === '"') return JSON.parse(text.slice(start, position));
    }
    throw new Error("Cannot map lines in invalid JSON.");
  };

  function visit(path) {
    skipWhitespace();
    const start = position;
    if (!lines.has(path)) lines.set(path, lineAt(start));
    const token = text[position];

    if (token === "{") {
      position += 1;
      skipWhitespace();
      if (text[position] === "}") {
        position += 1;
        return;
      }
      while (position < text.length) {
        skipWhitespace();
        const keyStart = position;
        const key = readString();
        skipWhitespace();
        if (text[position++] !== ":") throw new Error("Cannot map lines in invalid JSON.");
        const childPath = pathForKey(path || "$", key);
        lines.set(childPath, lineAt(keyStart));
        visit(childPath);
        skipWhitespace();
        if (text[position] === "}") {
          position += 1;
          return;
        }
        if (text[position++] !== ",") throw new Error("Cannot map lines in invalid JSON.");
      }
      throw new Error("Cannot map lines in invalid JSON.");
    }

    if (token === "[") {
      position += 1;
      skipWhitespace();
      if (text[position] === "]") {
        position += 1;
        return;
      }
      let itemIndex = 0;
      while (position < text.length) {
        visit(`${path}[${itemIndex}]`);
        itemIndex += 1;
        skipWhitespace();
        if (text[position] === "]") {
          position += 1;
          return;
        }
        if (text[position++] !== ",") throw new Error("Cannot map lines in invalid JSON.");
      }
      throw new Error("Cannot map lines in invalid JSON.");
    }

    if (token === '"') {
      readString();
      return;
    }
    while (position < text.length && !/[\s,}\]]/.test(text[position])) position += 1;
    if (position === start) throw new Error("Cannot map lines in invalid JSON.");
  }

  visit("$");
  return lines;
}

export function compareJson(left, right) {
  const differences = [];

  function visit(a, b, path) {
    if (Object.is(a, b)) return;
    if (Array.isArray(a) && Array.isArray(b)) {
      const length = Math.max(a.length, b.length);
      for (let index = 0; index < length; index += 1) {
        if (index >= a.length) differences.push({ type: "added", path: `${path}[${index}]`, right: b[index] });
        else if (index >= b.length) differences.push({ type: "removed", path: `${path}[${index}]`, left: a[index] });
        else visit(a[index], b[index], `${path}[${index}]`);
      }
      return;
    }
    if (isObject(a) && isObject(b)) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const key of [...keys].sort()) {
        const childPath = pathForKey(path || "$", key);
        if (!Object.prototype.hasOwnProperty.call(a, key)) differences.push({ type: "added", path: childPath, right: b[key] });
        else if (!Object.prototype.hasOwnProperty.call(b, key)) differences.push({ type: "removed", path: childPath, left: a[key] });
        else visit(a[key], b[key], childPath);
      }
      return;
    }
    differences.push({ type: "changed", path: path || "$", left: a, right: b });
  }

  visit(left, right, "$");
  return differences;
}

function parseJsonPath(path) {
  const segments = [];
  let index = path.startsWith("$") ? 1 : 0;
  while (index < path.length) {
    if (path[index] === ".") {
      const start = ++index;
      while (index < path.length && path[index] !== "." && path[index] !== "[") index += 1;
      segments.push(path.slice(start, index));
      continue;
    }
    if (path[index] === "[") {
      const start = ++index;
      if (path[index] === '"') {
        index += 1;
        let escaped = false;
        while (index < path.length) {
          if (escaped) escaped = false;
          else if (path[index] === "\\") escaped = true;
          else if (path[index] === '"') {
            index += 1;
            break;
          }
          index += 1;
        }
        segments.push(JSON.parse(path.slice(start, index)));
      } else {
        while (index < path.length && path[index] !== "]") index += 1;
        segments.push(Number(path.slice(start, index)));
      }
      index += 1;
      continue;
    }
    throw new Error("Cannot apply a JSON difference with an invalid path.");
  }
  return segments;
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function hasJsonPath(value, segments) {
  let current = value;
  for (const segment of segments) {
    if (current === null || typeof current !== "object" || !Object.hasOwn(current, segment)) return false;
    current = current[segment];
  }
  return true;
}

function writeJsonPath(target, segments, value, remove) {
  if (!segments.length) return remove ? undefined : cloneJson(value);
  let current = target;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    const nextSegment = segments[index + 1];
    if (current === null || typeof current !== "object") return target;
    if (!Object.hasOwn(current, segment) || current[segment] === null || typeof current[segment] !== "object") {
      current[segment] = typeof nextSegment === "number" ? [] : {};
    }
    current = current[segment];
  }
  const key = segments.at(-1);
  if (current === null || typeof current !== "object") return target;
  if (Array.isArray(current) && typeof key === "number") {
    if (remove) {
      if (key < current.length) current.splice(key, 1);
    } else if (key < current.length) {
      current[key] = cloneJson(value);
    } else {
      current.splice(Math.min(key, current.length), 0, cloneJson(value));
    }
  } else if (remove) {
    delete current[key];
  } else {
    current[key] = cloneJson(value);
  }
  return target;
}

export function applyJsonCopy(leftValue, rightValue, path, sourceSide) {
  if (sourceSide !== "a" && sourceSide !== "b") throw new Error("Choose JSON A or JSON B as the copy source.");
  const left = cloneJson(leftValue);
  const right = cloneJson(rightValue);
  const segments = parseJsonPath(path);
  const source = sourceSide === "a" ? left : right;
  const sourceExists = hasJsonPath(source, segments);
  if (sourceSide === "a") {
    const updated = writeJsonPath(right, segments, sourceExists ? segments.reduce((value, key) => value[key], left) : undefined, !sourceExists);
    return { left, right: segments.length ? updated : (sourceExists ? updated : right) };
  }
  const updated = writeJsonPath(left, segments, sourceExists ? segments.reduce((value, key) => value[key], right) : undefined, !sourceExists);
  return { left: segments.length ? updated : (sourceExists ? updated : left), right };
}

export function formatJsonDifference(difference) {
  if (difference.type === "added") return `+ ${difference.path} = ${valueLabel(difference.right)}`;
  if (difference.type === "removed") return `- ${difference.path} = ${valueLabel(difference.left)}`;
  return `~ ${difference.path}: ${valueLabel(difference.left)} → ${valueLabel(difference.right)}`;
}
