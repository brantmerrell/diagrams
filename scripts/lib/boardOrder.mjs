// Order of a d2 file's boards as declared in its source.
//
// d2 writes a multi-board diagram as one SVG per board (foo/<board>.svg) and
// the filesystem gives them back in no meaningful order. The viewer used to
// sort them alphabetically, which is wrong for `steps:`: d2 builds each step
// on the one *declared* before it, so "1.Bxf6" then "1...Qxh5" must display in
// that order even though "1...Qxh5" sorts first ('.' < 'B'). It also put
// "10_x" before "2_x".
//
// This scans the source for the root-level `layers:`, `scenarios:` and
// `steps:` blocks and returns their direct child keys in order. It's a
// tokenizer, not a d2 parser: boards that come in through an import spread
// (`layers: {...@other.layers}`) aren't seen, and callers should put any
// board this doesn't list after the ones it does.

const BOARD_KEYWORDS = new Set(['layers', 'scenarios', 'steps'])

function* tokens(src) {
  let i = 0
  while (i < src.length) {
    const ch = src[i]
    if (ch === '#') {                                   // comment to end of line
      while (i < src.length && src[i] !== '\n') i++
    } else if (src.startsWith('"""', i)) {              // block comment """ … """
      const end = src.indexOf('"""', i + 3)
      i = end === -1 ? src.length : end + 3
    } else if (ch === '"' || ch === "'") {              // quoted string / key
      let j = i + 1
      while (j < src.length && src[j] !== ch) j += src[j] === '\\' ? 2 : 1
      yield { type: 'word', value: src.slice(i + 1, j) }
      i = j + 1
    } else if (ch === '|') {                            // block string: |md … |  or  |||md … |||
      let n = 0
      while (src[i + n] === '|') n++
      const fence = '|'.repeat(n)
      const end = src.indexOf(fence, src.indexOf('\n', i) + 1)
      i = end === -1 ? src.length : end + n
      yield { type: 'word', value: '' }
    } else if ('{}:;\n'.includes(ch)) {
      yield { type: ch }
      i++
    } else if (/\s/.test(ch)) {
      i++
    } else {
      // Quotes, '#' and '|' only mean something at the start of a token:
      // `label: Ambika's Maid` is a plain word, not the start of a string.
      let j = i
      while (j < src.length && !/[\s{}:;]/.test(src[j])) j++
      yield { type: 'word', value: src.slice(i, j) }
      i = j
    }
  }
}

export function declaredBoardOrder(source) {
  const order = []
  const stack = []          // key that opened each open '{'
  let key = null            // key of the statement in progress
  let atStatementStart = true

  for (const tok of tokens(source)) {
    if (tok.type === 'word') {
      if (atStatementStart) key = tok.value
      atStatementStart = false
    } else if (tok.type === ':') {
      // A key just ended. If the enclosing block is a root-level board
      // container, that key is a board name.
      const parent = stack[stack.length - 1]
      if (stack.length === 1 && BOARD_KEYWORDS.has(parent) && key && !order.includes(key)) {
        order.push(key)
      }
    } else if (tok.type === '{') {
      stack.push(key)
      key = null
      atStatementStart = true
    } else if (tok.type === '}') {
      stack.pop()
      key = null
      atStatementStart = true
    } else {                // newline or ';'
      key = null
      atStatementStart = true
    }
  }
  return order
}

// Sort `<board>.svg` file names: index.svg first, then declaration order,
// then anything the source scan didn't find, alphabetically.
export function sortBoardFiles(files, source) {
  const order = source ? declaredBoardOrder(source) : []
  const rank = f => {
    if (f === 'index.svg') return -1
    const i = order.indexOf(f.replace(/\.svg$/, ''))
    return i === -1 ? order.length : i
  }
  return [...files].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
}
