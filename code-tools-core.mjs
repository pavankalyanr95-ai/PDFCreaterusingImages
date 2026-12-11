export function languageFromFilename(filename = "") {
  const name = filename.toLowerCase();
  const extension = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : "";
  const languages = {
    js: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", jsx: "JavaScript React",
    ts: "TypeScript", tsx: "TypeScript React", html: "HTML", css: "CSS", scss: "SCSS",
    sass: "Sass", less: "Less", json: "JSON", xml: "XML", yaml: "YAML", yml: "YAML",
    py: "Python", java: "Java", c: "C", h: "C/C++ header", cpp: "C++", hpp: "C++ header",
    cs: "C#", go: "Go", rs: "Rust", php: "PHP", rb: "Ruby", swift: "Swift",
    kt: "Kotlin", kts: "Kotlin Script", sql: "SQL", sh: "Shell", bash: "Bash",
    ps1: "PowerShell", md: "Markdown", txt: "Plain text"
  };
  return languages[extension] || "Plain text";
}

export function analyzeSource(source = "", filename = "") {
  const text = String(source);
  const lines = text ? text.split(/\r\n|\n|\r/) : [];
  const words = text.match(/\S+/g)?.length || 0;
  const bracketPairs = { "{": "}", "[": "]", "(": ")" };
  const stack = [];
  let quote = null;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  const mismatches = [];

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index += 1;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }
    if (bracketPairs[char]) stack.push(char);
    if (Object.values(bracketPairs).includes(char)) {
      const opening = Object.keys(bracketPairs).find((key) => bracketPairs[key] === char);
      if (stack.at(-1) !== opening) mismatches.push(char);
      else stack.pop();
    }
  }

  return {
    language: languageFromFilename(filename),
    lines: lines.length,
    words,
    characters: text.length,
    bytes: new TextEncoder().encode(text).length,
    blankLines: lines.filter((line) => !line.trim()).length,
    longestLine: lines.reduce((maximum, line) => Math.max(maximum, line.length), 0),
    unmatchedBrackets: stack.length,
    mismatchedBrackets: mismatches.length
  };
}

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
