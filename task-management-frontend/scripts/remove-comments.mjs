import fs from 'fs/promises';
import path from 'path';

const root = process.cwd();

const EXCLUDE_DIRS = new Set([
  'node_modules',
  '.git',
  '.angular',
  'dist',
  'build',
  'out',
  '.vscode',
]);

const INCLUDE_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx',
  '.html', '.htm',
  '.css', '.scss', '.sass', '.less',
]);

function isTextFile(file) {
  const ext = path.extname(file).toLowerCase();
  return INCLUDE_EXTS.has(ext);
}

async function* walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    // Skip excluded directories
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      yield* walk(path.join(dir, entry.name));
    } else if (entry.isFile()) {
      yield path.join(dir, entry.name);
    }
  }
}

function stripCommentsJS(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inRegex = false;
  let inBlock = false; // /* */
  let inLine = false; // //
  let templateBraceDepth = 0; // for ${ ... }
  let prevNonSpace = '';
  let expectingRegex = true; // At start of file, a regex could start

  function isWhitespace(ch) {
    return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f' || ch === '\v';
  }

  function updateExpectingRegexWithChar(ch) {
    if (isWhitespace(ch)) return; // no change
    // If it's an identifier character or a closing bracket, regex unlikely
    if (/[_$A-Za-z0-9]/.test(ch) || ch === ')' || ch === ']' || ch === '}' ) {
      expectingRegex = false;
    } else if ("(,{;:?=!~&|^%<>+-*/".includes(ch)) {
      // After most operators and delimiters, a regex can start
      expectingRegex = true;
    } else {
      // Default conservative
      expectingRegex = false;
    }
    if (!isWhitespace(ch)) prevNonSpace = ch;
  }

  while (i < n) {
    const ch = code[i];
    const next = i + 1 < n ? code[i + 1] : '';

    // Handle end of line for // comments
    if (inLine) {
      if (ch === '\n') {
        inLine = false;
        out += ch;
        // New line resets regex expectation
        expectingRegex = true;
      }
      i++;
      continue;
    }

    // Handle end of block comment
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    // Inside regex literal
    if (inRegex) {
      if (ch === '\\') {
        out += ch;
        if (i + 1 < n) out += code[i + 1];
        i += 2;
        continue;
      }
      if (ch === '[') {
        // character class; consume until matching ] (handle escapes)
        out += ch;
        i++;
        while (i < n) {
          const cc = code[i];
          out += cc;
          if (cc === '\\') {
            if (i + 1 < n) { out += code[i + 1]; i += 2; continue; }
          }
          if (cc === ']') { i++; break; }
          i++;
        }
        continue;
      }
      if (ch === '/') {
        // end of regex literal; also copy trailing flags
        out += ch; i++;
        // Copy flags (letters)
        while (i < n && /[a-z]/i.test(code[i])) { out += code[i]; i++; }
        inRegex = false;
        // After a literal, next likely operator or delimiter; set expectingRegex false
        expectingRegex = false;
        continue;
      }
      out += ch; i++;
      continue;
    }

    // Inside strings/templates
    if (inSingle) {
      if (ch === '\\') { out += ch; if (i + 1 < n) { out += code[i + 1]; i += 2; } else { i++; } continue; }
      out += ch; i++;
      if (ch === '\n') { inSingle = false; expectingRegex = true; }
      else if (ch === '\'') { inSingle = false; expectingRegex = false; }
      continue;
    }
    if (inDouble) {
      if (ch === '\\') { out += ch; if (i + 1 < n) { out += code[i + 1]; i += 2; } else { i++; } continue; }
      out += ch; i++;
      if (ch === '\n') { inDouble = false; expectingRegex = true; }
      else if (ch === '"') { inDouble = false; expectingRegex = false; }
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') { out += ch; if (i + 1 < n) { out += code[i + 1]; i += 2; } else { i++; } continue; }
      if (ch === '`') { out += ch; i++; inTemplate = false; expectingRegex = false; continue; }
      if (ch === '$' && next === '{') {
        out += '${'; i += 2; templateBraceDepth++;
        // Inside template expression: treat like normal code but still within template
        // We'll reuse the same state machine but keep inTemplate true logically via depth
        while (i < n && templateBraceDepth > 0) {
          const c2 = code[i];
          const n2 = i + 1 < n ? code[i + 1] : '';
          // Handle strings inside expression
          if (c2 === '\'' || c2 === '"' || c2 === '`') {
            const quote = c2; out += c2; i++;
            while (i < n) {
              const s = code[i]; out += s; i++;
              if (s === '\\') { if (i < n) { out += code[i]; i++; } continue; }
              if (quote === '`' && s === '$' && code[i] === '{') { out += '{'; i++; templateBraceDepth++; continue; }
              if (s === quote) break;
            }
            continue;
          }
          // Comments inside template expressions should be removed as usual
          if (c2 === '/' && n2 === '/') { // line comment
            // skip to end of line
            i += 2;
            while (i < n && code[i] !== '\n') i++;
            continue;
          }
          if (c2 === '/' && n2 === '*') { // block comment
            i += 2;
            while (i + 1 < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
            i += 2; // consume */
            continue;
          }
          out += c2; i++;
          if (c2 === '{') templateBraceDepth++;
          else if (c2 === '}') templateBraceDepth--;
        }
        continue;
      }
      out += ch; i++;
      continue;
    }

    // Not in any string/template/regex/comment
    if (ch === '\'' ) { inSingle = true; out += ch; i++; expectingRegex = false; continue; }
    if (ch === '"' ) { inDouble = true; out += ch; i++; expectingRegex = false; continue; }
    if (ch === '`' ) { inTemplate = true; out += ch; i++; expectingRegex = false; continue; }

    // Detect comment starts or regex
    if (ch === '/') {
      if (next === '/') { inLine = true; i += 2; continue; }
      if (next === '*') { inBlock = true; i += 2; continue; }
      // Could be start of regex literal
      if (expectingRegex) {
        inRegex = true; out += ch; i++; continue;
      }
      // division operator
      out += ch; i++; updateExpectingRegexWithChar('/'); continue;
    }

    // Default: copy and update expectation
    out += ch; i++;
    updateExpectingRegexWithChar(ch);
  }

  return out;
}

function stripCommentsCSS(code, isScssLike = false) {
  let out = '';
  let i = 0; const n = code.length;
  let inBlock = false; // /* */
  let inLine = false; // // (SCSS/SASS/LESS only)
  let inString = false; let quote = '';

  while (i < n) {
    const ch = code[i]; const next = i + 1 < n ? code[i + 1] : '';
    if (inLine) {
      if (ch === '\n') { inLine = false; out += ch; }
      i++; continue;
    }
    if (inBlock) {
      if (ch === '*' && next === '/') { inBlock = false; i += 2; }
      else i++;
      continue;
    }
    if (inString) {
      out += ch; i++;
      if (ch === '\\') { if (i < n) { out += code[i]; i++; } continue; }
      if (ch === quote) { inString = false; quote = ''; }
      continue;
    }
    if ((ch === '"' || ch === '\'') ) { inString = true; quote = ch; out += ch; i++; continue; }
    if (ch === '/' && next === '*') { inBlock = true; i += 2; continue; }
    if (isScssLike && ch === '/' && next === '/') { inLine = true; i += 2; continue; }
    out += ch; i++;
  }
  return out;
}

function stripCommentsHTML(code) {
  // Remove <!-- ... -->, but avoid breaking IE conditional comments (rare nowadays)
  // We'll remove all occurrences greedily.
  return code.replace(/<!--([\s\S]*?)-->/g, '');
}

async function processFile(file) {
  const ext = path.extname(file).toLowerCase();
  const raw = await fs.readFile(file, 'utf8');
  let stripped;
  if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.jsx') {
    stripped = stripCommentsJS(raw);
  } else if (ext === '.html' || ext === '.htm') {
    stripped = stripCommentsHTML(raw);
  } else if (ext === '.css') {
    stripped = stripCommentsCSS(raw, false);
  } else if (ext === '.scss' || ext === '.sass' || ext === '.less') {
    stripped = stripCommentsCSS(raw, true);
  } else {
    return false; // unchanged
  }
  if (stripped !== raw) {
    await fs.writeFile(file, stripped, 'utf8');
    return true;
  }
  return false;
}

async function main() {
  const files = [];
  for await (const p of walk(root)) {
    if (isTextFile(p)) files.push(p);
  }
  let changed = 0;
  for (const file of files) {
    const rel = path.relative(root, file);
    try {
      const did = await processFile(file);
      if (did) changed++;
    } catch (err) {
      console.error('Failed on', rel, err.message);
    }
  }
  console.log(`Processed ${files.length} files. Modified ${changed}.`);
}

main().catch(e => { console.error(e); process.exit(1); });

