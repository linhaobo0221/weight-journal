import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// 使用 Mobile 声明并安装的编译器，仅解析源码，不加载或执行 App 模块。
const requireMobile = createRequire(new URL('../mobile/package.json', import.meta.url));
const ts = requireMobile('typescript');
const root = fileURLToPath(new URL('../', import.meta.url));
const writeSpacing = process.argv.includes('--write-spacing');

function lineOf(source, position) {
  return source.getLineAndCharacterOfPosition(position).line;
}

function isMultiline(source, node) {
  return lineOf(source, node.getStart(source)) !== lineOf(source, node.end);
}

function unwrap(node) {
  let current = node;

  while (
    current &&
    (ts.isParenthesizedExpression(current) ||
      ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isNonNullExpression(current) ||
      ts.isTypeAssertionExpression(current))
  ) {
    current = current.expression;
  }

  return current;
}

function functionOwner(node) {
  let parent = node.parent;

  while (parent) {
    if (ts.isFunctionLike(parent) && parent.body) {
      return parent;
    }

    parent = parent.parent;
  }

  return null;
}

function isInsideLoop(node) {
  let parent = node.parent;

  while (parent) {
    if (ts.isIterationStatement(parent, false)) {
      return true;
    }

    parent = parent.parent;
  }

  return false;
}

function expressionParent(node) {
  let parent = node.parent;

  while (parent && unwrap(parent) !== parent) {
    parent = parent.parent;
  }

  return parent;
}

function isEffectCleanup(node) {
  const owner = functionOwner(node);
  const registration = owner && expressionParent(owner);

  if (!registration || !ts.isCallExpression(registration)) {
    return false;
  }

  const name = registration.expression.getText().split('.').at(-1);

  return ['useEffect', 'useLayoutEffect', 'useInsertionEffect', 'useFocusEffect'].includes(name);
}

function isLocalNamedFunction(node) {
  if (!functionOwner(node) && !isInsideLoop(node)) {
    return false;
  }

  if (
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node)
  ) {
    return !!node.body;
  }

  if (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) {
    return false;
  }

  if (ts.isFunctionExpression(node) && node.name) {
    return true;
  }

  const parent = expressionParent(node);

  if (!parent) {
    return false;
  }

  if (ts.isVariableDeclaration(parent)) {
    return true;
  }

  if (
    ts.isBinaryExpression(parent) &&
    parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
    parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment
  ) {
    return true;
  }

  // 禁止借返回对象或局部对象隐藏函数；直接传给 API / JSX 的对象回调仍按 API 合同检查。
  if (ts.isPropertyAssignment(parent)) {
    let container = parent.parent;
    let target = expressionParent(container);

    while (target && (ts.isPropertyAssignment(target) || ts.isArrayLiteralExpression(target))) {
      container = ts.isPropertyAssignment(target) ? target.parent : target;
      target = expressionParent(container);
    }

    return !target || (!ts.isCallExpression(target) && !ts.isJsxExpression(target));
  }

  return ts.isReturnStatement(parent) && !isEffectCleanup(node);
}

function isControlFlow(node) {
  return (
    ts.isIfStatement(node) ||
    ts.isIterationStatement(node, false) ||
    ts.isSwitchStatement(node) ||
    ts.isTryStatement(node)
  );
}

function isExit(node) {
  return (
    ts.isReturnStatement(node) ||
    ts.isThrowStatement(node) ||
    ts.isBreakStatement(node) ||
    ts.isContinueStatement(node)
  );
}

function declarationGroup(node) {
  if (!ts.isVariableStatement(node)) {
    return null;
  }

  const initializer = unwrap(node.declarationList.declarations[0]?.initializer);

  if (!initializer || !ts.isCallExpression(initializer)) {
    return 'value';
  }

  const name = initializer.expression.getText();

  if (['useState', 'useReducer', 'useRef', 'useSharedValue'].includes(name)) {
    return name;
  }

  if (/^use[A-Z]/.test(name)) {
    return 'hook';
  }

  return 'value';
}

function needsStatementGap(source, previous, current, topLevel) {
  if (topLevel) {
    const imports = ts.isImportDeclaration(previous) && ts.isImportDeclaration(current);
    const exports = ts.isExportDeclaration(previous) && ts.isExportDeclaration(current);

    return !imports && !exports;
  }

  if (isControlFlow(previous) || isControlFlow(current) || isExit(current)) {
    return true;
  }

  if (isMultiline(source, previous) || isMultiline(source, current)) {
    return true;
  }

  return declarationGroup(previous) !== declarationGroup(current);
}

function isObjectProperty(node) {
  return ts.isPropertyAssignment(node) && ts.isObjectLiteralExpression(unwrap(node.initializer));
}

/** 只插入源码空行，不移动语句、注释或有意义的 JSX 文本。 */
function requireGap(source, previous, current, issues) {
  const previousLine = lineOf(source, previous.end);
  const currentLine = lineOf(source, current.getStart(source));
  const lines = source.text.split('\n');
  const between = lines.slice(previousLine + 1, currentLine);

  if (between.some((line) => line.trim() === '')) {
    return;
  }

  issues.push({
    line: currentLine + 1,
    message: '不同代码分组之间必须留一个空行，空行应放在所属注释之前。',
    insertAt: currentLine > previousLine ? source.getLineStarts()[previousLine + 1] : null,
  });
}

function inspectStatements(source, statements, topLevel, issues) {
  let shortDeclarations = 0;

  for (let index = 0; index < statements.length; index += 1) {
    const current = statements[index];
    const previous = statements[index - 1];
    const short = ts.isVariableStatement(current) && !isMultiline(source, current);

    if (previous) {
      const separated = /\n\s*\n/.test(source.text.slice(previous.end, current.getStart(source)));

      if (separated || !short || !ts.isVariableStatement(previous)) {
        shortDeclarations = 0;
      }

      if (
        needsStatementGap(source, previous, current, topLevel) ||
        (short && shortDeclarations >= 4)
      ) {
        requireGap(source, previous, current, issues);
        shortDeclarations = 0;
      }
    }

    shortDeclarations = short ? shortDeclarations + 1 : 0;
  }
}

function inspectMembers(source, members, issues) {
  for (let index = 1; index < members.length; index += 1) {
    const previous = members[index - 1];
    const current = members[index];

    if (
      isMultiline(source, previous) ||
      isMultiline(source, current) ||
      ((isObjectProperty(previous) || isObjectProperty(current)) &&
        lineOf(source, previous.end) !== lineOf(source, current.getStart(source)))
    ) {
      requireGap(source, previous, current, issues);
    }
  }
}

function inspectJsxChildren(source, children, issues) {
  let previous = null;
  let firstComment = null;
  let lastComment = null;

  for (const child of children) {
    if (ts.isJsxText(child) && child.text.trim() === '') {
      continue;
    }

    if (ts.isJsxExpression(child) && !child.expression) {
      firstComment ??= child;
      lastComment = child;
      continue;
    }

    if (previous && (isMultiline(source, previous) || isMultiline(source, child))) {
      requireGap(source, previous, firstComment ?? child, issues);
    }

    // JSX 注释与下一块一起阅读，只在注释前分组，不能在二者之间插入空行。
    if (lastComment && /\n\s*\n/.test(source.text.slice(lastComment.end, child.getStart(source)))) {
      issues.push({
        line: lineOf(source, child.getStart(source)) + 1,
        message: 'JSX 注释必须紧贴所属区块，分组空行放在注释之前。',
      });
    }

    previous = child;
    firstComment = null;
    lastComment = null;
  }
}

function requiresReturnType(node) {
  if (ts.isFunctionDeclaration(node)) {
    return !!node.body && !node.type;
  }

  if (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) {
    return false;
  }

  if (node.type) {
    return false;
  }

  const parent = expressionParent(node);

  if (parent && ts.isVariableDeclaration(parent)) {
    // const fn: FunctionContract = … 已在变量上显式声明完整契约。
    return !parent.type;
  }

  return ts.isFunctionExpression(node) && !!node.name;
}

function inspectNode(source, node, issues) {
  // 核心逻辑入口应直接说明输出契约；组件、Hook 和 API 匿名回调保留上下文推导。
  if (/\/(?:model|utils|api|use-cases)\//.test(source.fileName) && requiresReturnType(node)) {
    issues.push({
      line: lineOf(source, node.getStart(source)) + 1,
      message: '核心函数必须显式声明返回类型，说明正常结果与缺失 / 失败结果的契约。',
    });
  }

  if (isLocalNamedFunction(node)) {
    issues.push({
      line: lineOf(source, node.getStart(source)) + 1,
      message: '禁止局部命名函数：辅助逻辑移至模块顶层并显式传参；React 事件在 Hook 顶层绑定。',
    });
  }

  if (
    ts.isSourceFile(node) ||
    ts.isBlock(node) ||
    ts.isCaseClause(node) ||
    ts.isDefaultClause(node)
  ) {
    inspectStatements(source, node.statements, ts.isSourceFile(node), issues);
  }

  if (ts.isObjectLiteralExpression(node)) {
    inspectMembers(source, node.properties, issues);
  }

  if (ts.isArrayLiteralExpression(node)) {
    inspectMembers(source, node.elements, issues);
  }

  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
    const tag = ts.isJsxElement(node) ? node.openingElement.tagName.getText(source) : '';

    // Text 中混排的空格具有显示语义，不能作为源码排版调整；其 JS 表达式仍继续检查。
    if (!tag.endsWith('Text')) {
      inspectJsxChildren(source, node.children, issues);
    }
  }

  ts.forEachChild(node, (child) => inspectNode(source, child, issues));
}

function inspectFile(file) {
  const path = `${root}${file}`;
  const text = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const issues = source.parseDiagnostics.map((diagnostic) => ({
    line: lineOf(source, diagnostic.start ?? 0) + 1,
    message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
  }));

  inspectNode(source, source, issues);

  if (writeSpacing) {
    const positions = [
      ...new Set(issues.flatMap((issue) => (issue.insertAt == null ? [] : [issue.insertAt]))),
    ];
    let formatted = text;

    for (const position of positions.sort((left, right) => right - left)) {
      formatted = `${formatted.slice(0, position)}\n${formatted.slice(position)}`;
    }

    if (formatted !== text) {
      writeFileSync(path, formatted);
    }

    return issues.filter((issue) => issue.insertAt == null);
  }

  return issues;
}

function main() {
  const files = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'mobile'],
    { cwd: root, encoding: 'utf8' },
  )
    .split('\0')
    .filter(
      (file) =>
        /\.(?:[cm]?[jt]sx?)$/.test(file) &&
        !file.endsWith('.d.ts') &&
        !/(?:^|\/)(?:node_modules|\.expo|dist|build)\//.test(file) &&
        existsSync(`${root}${file}`),
    );
  let count = 0;

  for (const file of files) {
    const issues = inspectFile(file);

    for (const issue of issues) {
      process.stderr.write(`${file}:${issue.line}: ${issue.message}\n`);
    }

    count += issues.length;
  }

  if (count) {
    process.stderr.write(`App 代码规约检查失败：${files.length} 个文件，${count} 处违规。\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(`App 代码规约检查通过：${files.length} 个文件。\n`);
  }
}

main();
