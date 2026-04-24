var TREE_UI_STATE = {
  treeName: "operationtree",
  subtreeName: "subtree",
  locationName: "treelocation",
  prefix: "Tree",
  buttonName: "Commute",
  assocButtonName: "Assoc",
  legacyAssocLButtonName: "AssocL",
  legacyAssocRButtonName: "AssocR",
  distribLButtonName: "DistribL",
  distribRButtonName: "DistribR",
  addIdButtonName: "AddId",
  multIdButtonName: "MultId",
  opposButtonName: "Oppos",
  undoButtonName: "undo",
  redoButtonName: "Redo",
  legacyRedoButtonName: "redo",
  computeButtonName: "Comp",
  decompButtonName: "Decomp",
  recipButtonName: "Recip",
  zeroPowerButtonName: "ZeroPower",
  zeroProdButtonName: "ZeroProd",
  negPowerButtonName: "NegPower",
  addInvButtonName: "AddInv",
  multInvButtonName: "MultInv",
  defSubtrButtonName: "DefSubtr",
  addPropButtonName: "AddProp",
  multPropButtonName: "MultProp",
  subPropButtonName: "SubProp",
  devPropButtonName: "DevProp",
  buttonPosName: "ButtonPos",
  inputTextName: "initialexpression",
  inputBoxName: "ExpressionInput",
  promptTextName: "prompt",
  promptBoxName: "promptbox",
  promptButtonName: "doprompt",
  pendingPromptAction: "",
  implicitName: "Implicit",
  errorMessageName: "ErrorMessage",
  promptErrorMessageName: "PromptErrorMessage",
  latexOutputName: "latexoutput",
  historyName: "operationlist",
  redoHistoryName: "redolist",
  latexHistory: [],
  treePosName: "TreePos",
  latexPosName: "LatexPos",
  initTreePosName: "InitTreePos",
  initLatexPosName: "InitLatexPos",
  rootX: -5,
  rootY: -8,
  latexX: 25,
  latexY: 75,
  suppressNextCanvasClick: false
};

if (typeof window !== "undefined") {
  window.TREE_UI_STATE = TREE_UI_STATE;
}
if (typeof globalThis !== "undefined") {
  globalThis.TREE_UI_STATE = TREE_UI_STATE;
}

function InitializeOperationTreeUI() {
  ensureInitialExpressionInput();
  ensureGlobalTreeClickListener();
  HandleInitialExpressionUpdate();
  updateCommuteButtonVisibility();
}

function ParseButtonAction() {
  clearAllErrorMessages();
  TREE_UI_STATE.latexHistory = [];
  resetOperationHistories();
  resetUiAnchorPositions();
  ggbApplet.evalCommand("subtree = {}");
  ggbApplet.evalCommand('treelocation = ""');
  if (!ParseStringtoList("exprtext", "operationtree")) {
    hideLatexOutput();
    clearTreeDrawing("Tree");
    applyTransformationButtonStates(getHiddenTransformationButtonStates());
    updatePromptBoxVisibility(null);
    return;
  }
  DrawListTree("operationtree", "Tree");
}

function ParseStringtoList(name1, name2) {
  try {
    clearErrorMessage();
    var source = getGeoGebraString(name1);
    var tree = parseExpressionToTree(source);
    var ggbListText = jsTreeToGeoGebraList(tree);
    ggbApplet.evalCommand(name2 + " = " + ggbListText);
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function PrintListToLatex(name1, name2) {
  try {
    var tree = getGeoGebraListValue(name1);
    var latex = treeToLatex(tree);
    setGeoGebraTextValue(name2, latex);
    if (ggbApplet.setLaTeX) {
      ggbApplet.setLaTeX(name2, true);
    }
  } catch (err) {
    reportError(err);
    var latexError = "\\text{Parse error: }\\text{" + latexEscapeText(safeErrorMessage(err)) + "}";
    setGeoGebraTextValue(name2, latexError);
    if (ggbApplet.setLaTeX) {
      ggbApplet.setLaTeX(name2, true);
    }
  }
}

function DrawListTree(name1, name2) {
  try {
    var tree = getGeoGebraListValue(name1);
    var prefix = name2 || "Tree";
    TREE_UI_STATE.treeName = name1;
    TREE_UI_STATE.prefix = prefix;
    clearTreeDrawing(prefix);

    var layout = buildTreeLayout(tree);
    renderTreeLayout(layout, prefix);
    ensureGlobalTreeClickListener();
    ensureDerivedOutputsInitialized(tree);
    updateCommuteButtonVisibility();
  } catch (err) {
    reportError(err);
    clearTreeDrawing(name2 || "Tree");
    applyTransformationButtonStates(getHiddenTransformationButtonStates());
    updatePromptBoxVisibility(null);
  }
}

function GetSubtreeByCaption(name1, path, name2) {
  try {
    var tree = getGeoGebraListValue(name1);
    var subtree = getSubtreeByPath(tree, String(path || ""));
    ggbApplet.evalCommand(name2 + " = " + jsTreeToGeoGebraList(subtree));
  } catch (err) {
    reportError(err);
    var errorTree = ["error", [safeErrorMessage(err)]];
    ggbApplet.evalCommand(name2 + " = " + jsTreeToGeoGebraList(errorTree));
  }
}

function GetCaptionOfSubtree(name1, name2, name3, name4) {
  try {
    var tree = getGeoGebraListValue(name1);
    var path = getGeoGebraString(name2);
    var subtree = getSubtreeByPath(tree, path);

    ggbApplet.evalCommand(name3 + " = " + jsTreeToGeoGebraList(subtree));

    if (name4) {
      ggbApplet.evalCommand(name4 + ' = ""');
    }
  } catch (err) {
    reportError(err);
    var errorTree = ["error", [safeErrorMessage(err)]];
    ggbApplet.evalCommand(name3 + " = " + jsTreeToGeoGebraList(errorTree));

    if (name4) {
      ggbApplet.evalCommand(
        name4 + ' = "' + escapeGeoGebraCommandString(safeErrorMessage(err)) + '"'
      );
    }
  }
}

function FindCaptionOfSubtree(name1, name2, name3) {
  try {
    var tree = getGeoGebraListValue(name1);
    var subtree = getGeoGebraListValue(name2);
    var path = findPathOfSubtree(tree, subtree);

    if (path === null) {
      throw new Error("Subtree not found");
    }

    ggbApplet.evalCommand(name3 + ' = "' + escapeGeoGebraCommandString(path) + '"');
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(name3 + ' = "' + escapeGeoGebraCommandString("error: " + safeErrorMessage(err)) + '"');
  }
}

function GenerateObjectTypeNameList(name1) {
  try {
    clearErrorMessage();
    var names = getAllObjectNamesSafe();
    var out = [];

    for (var i = 0; i < names.length; i++) {
      out.push([getGeoGebraObjectType(names[i]), String(names[i])]);
    }

    setGeoGebraListValue(name1, out);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name1, [["error", safeErrorMessage(err)]]);
  }
}

function getGeoGebraObjectType(name) {
  try {
    if (ggbApplet.getObjectType) {
      return String(ggbApplet.getObjectType(name));
    }
  } catch (err1) {
  }

  try {
    if (ggbApplet.getObjectTypeString) {
      return String(ggbApplet.getObjectTypeString(name));
    }
  } catch (err2) {
  }

  return "unknown";
}

function safeErrorMessage(err) {
  if (err && err.message) return String(err.message);
  return "Unknown error";
}

function reportError(err) {
  setErrorMessage(safeErrorMessage(err));
}

function clearErrorMessage() {
  setErrorMessage("");
}

function setErrorMessage(message) {
  setNamedErrorMessage(TREE_UI_STATE.errorMessageName, message);
}

function reportPromptError(err) {
  setPromptErrorMessage(safeErrorMessage(err));
}

function clearPromptErrorMessage() {
  setPromptErrorMessage("");
}

function setPromptErrorMessage(message) {
  setNamedErrorMessage(TREE_UI_STATE.promptErrorMessageName, message);
}

function clearAllErrorMessages() {
  clearErrorMessage();
  clearPromptErrorMessage();
}

function setNamedErrorMessage(name, message) {
  if (typeof ggbApplet === "undefined") {
    return;
  }

  setGeoGebraTextValue(name, message);

  if (ggbApplet.setVisible && ggbApplet.exists && ggbApplet.exists(name)) {
    ggbApplet.setVisible(name, String(message) !== "");
  }
}

function setGeoGebraTextValue(name, value) {
  var text = String(value);

  if (ggbApplet.setTextValue) {
    if (ggbApplet.exists && !ggbApplet.exists(name)) {
      ggbApplet.evalCommand(name + ' = ""');
    }
    ggbApplet.setTextValue(name, text);
    return;
  }

  ggbApplet.evalCommand(name + ' = "' + escapeGeoGebraCommandString(text) + '"');
}

function setGeoGebraListValue(name, value) {
  ggbApplet.evalCommand(name + " = " + jsTreeToGeoGebraList(value));
}

function getOptionalGeoGebraString(name) {
  if (ggbApplet.exists && !ggbApplet.exists(name)) {
    return "";
  }
  try {
    return getGeoGebraString(name);
  } catch (err) {
    return "";
  }
}

function getOptionalGeoGebraListValue(name) {
  if (ggbApplet.exists && !ggbApplet.exists(name)) {
    return null;
  }
  try {
    return getGeoGebraListValue(name);
  } catch (err) {
    return null;
  }
}

function getGeoGebraString(name) {
  var s = String(ggbApplet.getValueString(name)).trim();
  var prefix = new RegExp("^\\s*" + escapeRegExp(name) + "\\s*=\\s*");
  s = s.replace(prefix, "").trim();

  if (
    (s.length >= 2 && s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') ||
    (s.length >= 2 && s.charAt(0) === "'" && s.charAt(s.length - 1) === "'")
  ) {
    s = s.slice(1, -1);
  }

  return s;
}

function getGeoGebraListValue(name) {
  var text = String(ggbApplet.getValueString(name)).trim();
  var prefix = new RegExp("^\\s*" + escapeRegExp(name) + "\\s*=\\s*");
  text = text.replace(prefix, "").trim();
  return parseGeoGebraListText(text);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseExpressionToTree(input) {
  var tokens = tokenize(input);
  var pos = 0;
  var allowImplicitMultiplication = getImplicitMultiplicationFlag();

  function peek() {
    return tokens[pos] || null;
  }

  function consume(type, value) {
    var t = peek();
    if (!t) throw new Error("Unexpected end of input");
    if (type && t.type !== type) throw new Error("Expected " + type + " but found " + t.type);
    if (value && t.value !== value) throw new Error("Expected '" + value + "' but found '" + t.value + "'");
    pos++;
    return t;
  }

  function parseEquality() {
    var left = parseAddSub();
    while (peek() && peek().type === "op" && peek().value === "=") {
      consume("op", "=");
      left = ["=", left, parseAddSub()];
    }
    return left;
  }

  function parseAddSub() {
    var left = parseMulDiv();
    while (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
      var op = consume("op").value;
      left = [op, left, parseMulDiv()];
    }
    return left;
  }

  function parseMulDiv() {
    var left = parsePower();
    while (peek()) {
      if (peek().type === "op" && (peek().value === "*" || peek().value === "/")) {
        var op = consume("op").value;
        left = [op, left, parsePower()];
        continue;
      }

      if (allowImplicitMultiplication && canStartImplicitFactor(peek())) {
        left = ["*", left, parsePower()];
        continue;
      }

      break;
    }
    return left;
  }

  function parsePower() {
    var left = parseUnary();
    if (peek() && peek().type === "op" && peek().value === "^") {
      consume("op", "^");
      return ["^", left, parsePower()];
    }
    return left;
  }

  function parseUnary() {
    if (peek() && peek().type === "op" && peek().value === "-") {
      consume("op", "-");
      var value = parseUnary();
      if (isTypedNumberLeaf(value)) {
        return ["number", negateNumberString(value[1])];
      }
      return ["neg", value];
    }
    if (peek() && peek().type === "op" && peek().value === "+") {
      consume("op", "+");
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    var t = peek();
    if (!t) throw new Error("Unexpected end of input");

    if (t.type === "number") {
      consume("number");
      return ["number", t.value];
    }

    if (t.type === "identifier") {
      consume("identifier");
      var name = t.value;

      if (peek() && peek().type === "lparen") {
        consume("lparen");
        var args = [];

        if (!(peek() && peek().type === "rparen")) {
          args.push(parseEquality());
          while (peek() && peek().type === "comma") {
            consume("comma");
            args.push(parseEquality());
          }
        }

        consume("rparen");
        return makeFunctionNode(name, args);
      }

      return ["variable", name];
    }

    if (t.type === "lparen") {
      consume("lparen");
      var inside = parseEquality();
      consume("rparen");
      return inside;
    }

    throw new Error("Unexpected symbol '" + t.value + "'");
  }

  if (tokens.length === 0) {
    throw new Error("Input is empty");
  }

  var result = parseEquality();
  if (pos !== tokens.length) {
    if (canStartImplicitFactor(tokens[pos])) {
      throw new Error("Use '*' for multiplication.");
    }
    throw new Error("Unexpected symbol '" + tokens[pos].value + "'");
  }
  validateDefinedArithmeticSubtrees(result);
  return result;
}

function canStartImplicitFactor(token) {
  return token && (token.type === "number" || token.type === "identifier" || token.type === "lparen");
}

function validateDefinedArithmeticSubtrees(tree) {
  var i;
  var value;

  if (!isArray(tree) || tree.length === 0) {
    return;
  }

  if (isTypedLeaf(tree)) {
    return;
  }

  for (i = 1; i < tree.length; i++) {
    validateDefinedArithmeticSubtrees(tree[i]);
  }

  if (tree[0] === "/") {
    ensureNoZeroArithmeticSubtrees(tree[2], "Can't divide by 0");
  }

  if (tree[0] === "^") {
    ensureNoZeroArithmeticSubtrees(tree[1], "Base can't be 0");
  }

  if (!isArithmeticExpressionTree(tree)) {
    return;
  }

  try {
    evaluateArithmeticTree(tree);
  } catch (err) {
    if (safeErrorMessage(err) === "Division by zero") {
      throw new Error("Can't divide by 0");
    }
    throw new Error("Undefined arithmetic expression.");
  }
}

function isArithmeticExpressionTree(tree) {
  var i;

  if (isNumberLeaf(tree)) {
    return true;
  }

  if (!isArray(tree) || tree.length === 0) {
    return false;
  }

  if (tree.length === 2 && tree[0] === "neg") {
    return isArithmeticExpressionTree(tree[1]);
  }

  if (tree.length !== 3) {
    return false;
  }

  if (
    tree[0] !== "+" &&
    tree[0] !== "-" &&
    tree[0] !== "*" &&
    tree[0] !== "/" &&
    tree[0] !== "^" &&
    tree[0] !== "root" &&
    tree[0] !== "log"
  ) {
    return false;
  }

  for (i = 1; i < tree.length; i++) {
    if (!isArithmeticExpressionTree(tree[i])) {
      return false;
    }
  }

  return true;
}

function ensureNoZeroArithmeticSubtrees(tree, errorMessage) {
  var i;

  if (!isArray(tree) || tree.length === 0) {
    return;
  }

  if (isExactlyZeroExpression(tree)) {
    throw new Error(errorMessage);
  }

  if (isArithmeticExpressionTree(tree)) {
    if (nearlyEqualNumbers(evaluateArithmeticTree(tree), 0)) {
      throw new Error(errorMessage);
    }
  }

  if (isTypedLeaf(tree)) {
    return;
  }

  for (i = 1; i < tree.length; i++) {
    ensureNoZeroArithmeticSubtrees(tree[i], errorMessage);
  }
}

function isExactlyZeroExpression(tree) {
  return getExactExpressionValue(tree) === 0;
}

function getExactExpressionValue(tree) {
  var left;
  var right;
  var result;

  if (isNumberLeaf(tree)) {
    result = parseFloat(tree[1]);
    return isFiniteNumber(result) ? result : null;
  }

  if (!isArray(tree) || tree.length === 0) {
    return null;
  }

  if (isTypedLeaf(tree)) {
    return null;
  }

  if (tree.length === 2 && tree[0] === "neg") {
    result = getExactExpressionValue(tree[1]);
    return result === null ? null : -result;
  }

  if (tree.length !== 3) {
    return null;
  }

  left = getExactExpressionValue(tree[1]);
  right = getExactExpressionValue(tree[2]);

  if (tree[0] === "+") {
    if (isNegationOf(tree[1], tree[2]) || isNegationOf(tree[2], tree[1])) {
      return 0;
    }
    if (left !== null && right !== null) {
      return left + right;
    }
    return null;
  }

  if (tree[0] === "-") {
    if (treesEqual(tree[1], tree[2])) {
      return 0;
    }
    if (left !== null && right !== null) {
      return left - right;
    }
    return null;
  }

  if (tree[0] === "*") {
    if (left !== null && nearlyEqualNumbers(left, 0)) {
      return 0;
    }
    if (right !== null && nearlyEqualNumbers(right, 0)) {
      return 0;
    }
    if (left !== null && right !== null) {
      return left * right;
    }
    return null;
  }

  if (tree[0] === "/") {
    if (left !== null && nearlyEqualNumbers(left, 0) && right !== null && !nearlyEqualNumbers(right, 0)) {
      return 0;
    }
    if (left !== null && right !== null && !nearlyEqualNumbers(right, 0)) {
      return left / right;
    }
    return null;
  }

  if (tree[0] === "^") {
    if (right !== null && nearlyEqualNumbers(right, 0)) {
      return 1;
    }
    if (left !== null && right !== null) {
      return Math.pow(left, right);
    }
    return null;
  }

  if (tree[0] === "root") {
    if (left !== null && right !== null && !nearlyEqualNumbers(right, 0)) {
      return Math.pow(left, 1 / right);
    }
    return null;
  }

  if (tree[0] === "log") {
    if (
      left !== null &&
      right !== null &&
      left > 0 &&
      right > 0 &&
      !nearlyEqualNumbers(right, 1)
    ) {
      return Math.log(left) / Math.log(right);
    }
    return null;
  }

  return null;
}

function getImplicitMultiplicationFlag() {
  if (typeof ggbApplet === "undefined") {
    return false;
  }
  if (ggbApplet.exists && !ggbApplet.exists(TREE_UI_STATE.implicitName)) {
    return false;
  }
  try {
    if (ggbApplet.getValue) {
      return !!ggbApplet.getValue(TREE_UI_STATE.implicitName);
    }
    return /true/i.test(String(ggbApplet.getValueString(TREE_UI_STATE.implicitName)));
  } catch (err) {
    return false;
  }
}

function makeFunctionNode(name, args) {
  var lower = name.toLowerCase();

  if (lower === "sqrt") {
    if (args.length !== 1) throw new Error("sqrt needs 1 argument");
    return ["root", args[0], ["number", "2"]];
  }

  if (lower === "root") {
    if (args.length === 1) return ["root", args[0], ["number", "2"]];
    if (args.length === 2) return ["root", args[0], args[1]];
    throw new Error("root(value) or root(value,base) expected");
  }

  if (lower === "nthroot" || lower === "nroot") {
    if (args.length !== 2) throw new Error("nroot(value,base) needs 2 arguments");
    return ["root", args[0], args[1]];
  }

  if (lower === "log") {
    if (args.length === 1) return ["log", args[0], ["number", "10"]];
    if (args.length === 2) return ["log", args[0], args[1]];
    throw new Error("log(value) or log(value,base) expected");
  }

  if (lower === "ln") {
    if (args.length !== 1) throw new Error("ln needs 1 argument");
    return ["log", args[0], ["variable", "e"]];
  }

  var out = [name];
  for (var i = 0; i < args.length; i++) out.push(args[i]);
  return out;
}

function tokenize(input) {
  var tokens = [];
  var i = 0;

  while (i < input.length) {
    var c = input.charAt(i);

    if (/\s/.test(c)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(c)) {
      var start = i;
      var dotCount = 0;
      while (i < input.length && /[0-9.]/.test(input.charAt(i))) {
        if (input.charAt(i) === ".") dotCount++;
        i++;
      }
      if (dotCount > 1) {
        throw new Error("Invalid number '" + input.slice(start, i) + "'");
      }
      tokens.push({ type: "number", value: input.slice(start, i) });
      continue;
    }

    if (/[A-Za-z_]/.test(c)) {
      var startId = i;
      i++;
      while (i < input.length && /[A-Za-z0-9_]/.test(input.charAt(i))) i++;
      tokens.push({ type: "identifier", value: input.slice(startId, i) });
      continue;
    }

    if ("+-*/^=".indexOf(c) !== -1) {
      tokens.push({ type: "op", value: c });
      i++;
      continue;
    }

    if (c === "(") {
      tokens.push({ type: "lparen", value: c });
      i++;
      continue;
    }

    if (c === ")") {
      tokens.push({ type: "rparen", value: c });
      i++;
      continue;
    }

    if (c === ",") {
      tokens.push({ type: "comma", value: c });
      i++;
      continue;
    }

    throw new Error("Invalid character '" + c + "'");
  }

  return tokens;
}

function isTypedNumberLeaf(node) {
  return isArray(node) && node.length === 2 && node[0] === "number";
}

function negateNumberString(value) {
  value = String(value);
  if (value.charAt(0) === "-") {
    return value.slice(1);
  }
  return "-" + value;
}

function jsTreeToGeoGebraList(node) {
  if (typeof node === "string") {
    return "{\"" + escapeGeoGebraString(node) + "\"}";
  }

  var parts = [];
  for (var i = 0; i < node.length; i++) {
    if (typeof node[i] === "string") {
      parts.push("\"" + escapeGeoGebraString(node[i]) + "\"");
    } else {
      parts.push(jsTreeToGeoGebraList(node[i]));
    }
  }
  return "{" + parts.join(",") + "}";
}

function parseGeoGebraListText(text) {
  var i = 0;

  function skipSpaces() {
    while (i < text.length && /\s/.test(text.charAt(i))) i++;
  }

  function parseValue() {
    skipSpaces();

    if (i >= text.length) {
      throw new Error("Unexpected end while reading list");
    }

    if (text.charAt(i) === "{") {
      return parseList();
    }

    if (text.charAt(i) === '"') {
      return parseStringToken();
    }

    throw new Error("Expected '{' or string at position " + i);
  }

  function parseList() {
    var out = [];
    if (text.charAt(i) !== "{") {
      throw new Error("Expected '{' at position " + i);
    }
    i++;
    skipSpaces();

    if (i < text.length && text.charAt(i) === "}") {
      i++;
      return out;
    }

    while (i < text.length) {
      out.push(parseValue());
      skipSpaces();

      if (i < text.length && text.charAt(i) === ",") {
        i++;
        skipSpaces();
        continue;
      }

      if (i < text.length && text.charAt(i) === "}") {
        i++;
        return out;
      }

      throw new Error("Expected ',' or '}' at position " + i);
    }

    throw new Error("Unclosed list");
  }

  function parseStringToken() {
    var out = "";
    if (text.charAt(i) !== '"') {
      throw new Error("Expected string at position " + i);
    }
    i++;

    while (i < text.length) {
      var c = text.charAt(i);

      if (c === "\\") {
        i++;
        if (i >= text.length) throw new Error("Bad escape at end of string");
        out += text.charAt(i);
        i++;
        continue;
      }

      if (c === '"') {
        i++;
        return out;
      }

      out += c;
      i++;
    }

    throw new Error("Unclosed string");
  }

  var result = parseValue();
  skipSpaces();
  if (i !== text.length) {
    throw new Error("Extra text after list");
  }
  return result;
}

function getSubtreeByPath(tree, path) {
  var node = tree;
  var i;

  for (i = 0; i < path.length; i++) {
    var step = path.charAt(i);
    var index = parseInt(step, 10);

    if (!(index >= 1)) {
      throw new Error("Invalid path step '" + step + "'");
    }

    if (!isArray(node) || node.length === 0) {
      throw new Error("Path leaves the tree");
    }

    if (isTypedLeaf(node)) {
      throw new Error("Path goes beyond a leaf");
    }

    if (index >= node.length) {
      throw new Error("Path step '" + step + "' is out of range");
    }

    node = node[index];
  }

  return node;
}

function replaceSubtreeByPath(tree, path, newSubtree) {
  var index;

  if (path === "") {
    return cloneTree(newSubtree);
  }

  if (!isArray(tree) || tree.length === 0) {
    throw new Error("Path leaves the tree");
  }

  if (isTypedLeaf(tree)) {
    throw new Error("Path goes beyond a leaf");
  }

  index = parseInt(path.charAt(0), 10);
  if (!(index >= 1) || index >= tree.length) {
    throw new Error("Path step '" + path.charAt(0) + "' is out of range");
  }

  var out = tree.slice(0);
  out[index] = replaceSubtreeByPath(tree[index], path.slice(1), newSubtree);
  return out;
}

function cloneTree(tree) {
  var i;
  if (typeof tree === "string") {
    return tree;
  }
  if (!isArray(tree)) {
    return tree;
  }
  var out = [];
  for (i = 0; i < tree.length; i++) {
    out.push(cloneTree(tree[i]));
  }
  return out;
}

function findPathOfSubtree(tree, subtree) {
  function visit(node, path) {
    var i;
    var found;

    if (treesEqual(node, subtree)) {
      return path;
    }

    if (!isArray(node) || node.length === 0) {
      return null;
    }

    if (isTypedLeaf(node)) {
      return null;
    }

    for (i = 1; i < node.length; i++) {
      found = visit(node[i], path + String(i));
      if (found !== null) {
        return found;
      }
    }

    return null;
  }

  return visit(tree, "");
}

function treesEqual(a, b) {
  var i;

  if (typeof a === "string" || typeof b === "string") {
    return a === b;
  }

  if (!isArray(a) || !isArray(b)) {
    return false;
  }

  if (a.length !== b.length) {
    return false;
  }

  for (i = 0; i < a.length; i++) {
    if (!treesEqual(a[i], b[i])) {
      return false;
    }
  }

  return true;
}

function treeToLatex(node) {
  return treeToLatexAlwaysParen(node);
}

function treeToLatexAlwaysParen(node) {
  if (!isArray(node)) {
    throw new Error("Malformed tree");
  }

  if (isTypedLeaf(node)) {
    return latexLeaf(node[1]);
  }

  if (node.length === 0 || typeof node[0] !== "string") {
    throw new Error("Malformed node");
  }

  var op = node[0];

  if (op === "error") {
    return "\\text{error}";
  }

  if (op === "=" && node.length === 3) {
    return "\\left(" + treeToLatexAlwaysParen(node[1]) + "=" + treeToLatexAlwaysParen(node[2]) + "\\right)";
  }

  if (op === "+" && node.length === 3) {
    return "\\left(" + latexForAddSub(node[1]) + "+" + latexForAddSub(node[2]) + "\\right)";
  }

  if (op === "-" && node.length === 3) {
    return "\\left(" + latexForAddSub(node[1]) + "-" + latexForAddSub(node[2]) + "\\right)";
  }

  if (op === "*" && node.length === 3) {
    return "\\left(" + treeToLatexAlwaysParen(node[1]) + " \\cdot " + treeToLatexAlwaysParen(node[2]) + "\\right)";
  }

  if (op === "/" && node.length === 3) {
    return "\\left(\\frac{" + treeToLatexAlwaysParen(node[1]) + "}{" + stripOuterVisualParens(treeToLatexAlwaysParen(node[2])) + "}\\right)";
  }

  if (op === "^" && node.length === 3) {
    return stripOuterVisualParens(treeToLatexAlwaysParen(node[1])) + "^{" + stripOuterVisualParens(treeToLatexAlwaysParen(node[2])) + "}";
  }

  if (op === "neg" && node.length === 2) {
    return "\\left(-" + treeToLatexAlwaysParen(node[1]) + "\\right)";
  }

  if (op === "root" && node.length === 3) {
    var valueLatex = stripOuterVisualParens(treeToLatexAlwaysParen(node[1]));
    var baseLatex = treeToLatexAlwaysParen(node[2]);

    if (isSimpleLeafValue(node[2], "2")) {
      return "\\left(\\sqrt{" + valueLatex + "}\\right)";
    }

    return "\\left(\\sqrt[" + baseLatex + "]{" + valueLatex + "}\\right)";
  }

  if (op === "log" && node.length === 3) {
    var argLatex = treeToLatexAlwaysParen(node[1]);
    var baseLatexLog = treeToLatexAlwaysParen(node[2]);

    if (isSimpleLeafValue(node[2], "10")) {
      return "\\left(\\log\\left(" + argLatex + "\\right)\\right)";
    }

    if (isSimpleLeafValue(node[2], "e")) {
      return "\\left(\\ln\\left(" + argLatex + "\\right)\\right)";
    }

    return "\\left(\\log_{" + baseLatexLog + "}\\left(" + argLatex + "\\right)\\right)";
  }

  var args = [];
  for (var i = 1; i < node.length; i++) {
    args.push(treeToLatexAlwaysParen(node[i]));
  }
  return "\\left(\\" + op + "\\left(" + args.join(",") + "\\right)\\right)";
}

function isSimpleLeafValue(node, value) {
  return isTypedLeaf(node) && node[1] === value;
}

function isTypedLeaf(node) {
  return (
    isArray(node) &&
    node.length === 2 &&
    (node[0] === "number" || node[0] === "variable") &&
    typeof node[1] === "string"
  );
}

function latexLeaf(s) {
  if (/^[0-9]+(\.[0-9]+)?$/.test(s)) return s;
  if (/^[A-Za-z]+$/.test(s)) return s;
  return "\\text{" + latexEscapeText(s) + "}";
}

function latexEscapeText(s) {
  return String(s)
    .replace(/\\/g, "\\backslash ")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/_/g, "\\_")
    .replace(/\^/g, "\\^{}")
    .replace(/#/g, "\\#")
    .replace(/%/g, "\\%")
    .replace(/&/g, "\\&")
    .replace(/\$/g, "\\$")
    .replace(/,/g, "{,}");
}

function stripOuterVisualParens(s) {
  var text = String(s);
  if (text.indexOf("\\left(") !== 0) {
    return text;
  }
  if (text.slice(-7) !== "\\right)") {
    return text;
  }
  return text.slice(6, -7);
}

function latexForAddSub(node) {
  var text = treeToLatexAlwaysParen(node);

  if (!isArray(node) || node.length === 0 || typeof node[0] !== "string") {
    return text;
  }

  if (node[0] === "^" || node[0] === "/" || node[0] === "root") {
    return stripOuterVisualParens(text);
  }

  return text;
}

function isArray(x) {
  return Object.prototype.toString.call(x) === "[object Array]";
}

function escapeGeoGebraString(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}

function escapeGeoGebraCommandString(s) {
  return String(s)
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\n/g, "\\n")
    .replace(/"/g, "\\\"");
}

function buildTreeLayout(tree) {
  var state = {
    nextLeafX: 0,
    nodes: [],
    edges: []
  };

  function visit(node, depth, parentId, path) {
    var id = state.nodes.length;
    state.nodes.push({
      id: id,
      x: 0,
      y: 0,
      label: "",
      parentId: parentId
    });

    var label = nodeLabel(node);
    var children = nodeChildren(node);
    var childIds = [];
    var leftX;
    var rightX;

    if (children.length === 0) {
      leftX = state.nextLeafX;
      rightX = state.nextLeafX;
      state.nextLeafX += 1;
    } else {
      for (var i = 0; i < children.length; i++) {
        childIds.push(visit(children[i], depth + 1, id, path + String(i + 1)));
      }
      leftX = state.nodes[childIds[0]].leftX;
      rightX = state.nodes[childIds[childIds.length - 1]].rightX;
    }

    state.nodes[id] = {
      id: id,
      x: (leftX + rightX) / 2,
      y: -depth,
      leftX: leftX,
      rightX: rightX,
      path: path,
      label: label,
      parentId: parentId
    };

    for (var j = 0; j < childIds.length; j++) {
      state.edges.push([id, childIds[j]]);
    }

    return id;
  }

  visit(tree, 0, null, "");
  return state;
}

function nodeLabel(node) {
  if (!isArray(node) || node.length === 0) {
    throw new Error("Malformed tree node");
  }
  if (isTypedLeaf(node)) {
    return node[1];
  }
  if (typeof node[0] !== "string") {
    throw new Error("Malformed tree node");
  }
  return node[0];
}

function nodeChildren(node) {
  if (!isArray(node) || node.length === 0) {
    throw new Error("Malformed tree node");
  }
  if (isTypedLeaf(node)) {
    return [];
  }
  return node.slice(1);
}

function renderTreeLayout(layout, prefix) {
  var xSpacing = 2.1;
  var ySpacing = 1.35;
  var segmentColor = [120, 120, 120];
  var boxColor = [245, 248, 252];
  var selectedBoxColor = [218, 232, 250];
  var boxBorderColor = [30, 90, 160];
  var textColor = [20, 20, 20];
  var selectedPath = getSelectedTreePath();

  for (var j = 0; j < layout.nodes.length; j++) {
    addNodeGeometry(layout.nodes[j], xSpacing, ySpacing);
  }
  anchorTreeRoot(layout, 0, 0);

  for (var i = 0; i < layout.edges.length; i++) {
    var parent = layout.nodes[layout.edges[i][0]];
    var child = layout.nodes[layout.edges[i][1]];
    var edgeName = prefix + "_E" + i;
    var x1 = treeCoordExpression("x", parent.centerX);
    var y1 = treeCoordExpression("y", parent.bottomY);
    var x2 = treeCoordExpression("x", child.centerX);
    var y2 = treeCoordExpression("y", child.topY);

    ggbApplet.evalCommand(edgeName + " = Segment((" + x1 + "," + y1 + "),(" + x2 + "," + y2 + "))");
    if (ggbApplet.setColor) {
      ggbApplet.setColor(edgeName, segmentColor[0], segmentColor[1], segmentColor[2]);
    }
    hideGeneratedLabel(edgeName);
    if (ggbApplet.setFixed) {
      ggbApplet.setFixed(edgeName, true, false);
    }
  }

  for (var j = 0; j < layout.nodes.length; j++) {
    var node = layout.nodes[j];
    var boxName = prefix + "_B" + j;
    var textName = prefix + "_T" + j;
    var labelText = nodeLabelToDisplay(node.label);
    var nodeBoxColor = node.path === selectedPath && selectedPath !== "" ? selectedBoxColor : boxColor;

    createSelectableNodeBox(
      boxName,
      boxName +
        " = Polygon((" +
        treeCoordExpression("x", node.leftXCoord) +
        "," +
        treeCoordExpression("y", node.topY) +
        "),(" +
        treeCoordExpression("x", node.rightXCoord) +
        "," +
        treeCoordExpression("y", node.topY) +
        "),(" +
        treeCoordExpression("x", node.rightXCoord) +
        "," +
        treeCoordExpression("y", node.bottomY) +
        "),(" +
        treeCoordExpression("x", node.leftXCoord) +
        "," +
        treeCoordExpression("y", node.bottomY) +
        "))"
    );
    if (ggbApplet.setColor) {
      ggbApplet.setColor(boxName, boxBorderColor[0], boxBorderColor[1], boxBorderColor[2]);
    }
    if (ggbApplet.setFilling) {
      ggbApplet.setFilling(boxName, 0.15);
    }
    if (ggbApplet.setBgColor) {
      ggbApplet.setBgColor(boxName, nodeBoxColor[0], nodeBoxColor[1], nodeBoxColor[2]);
    }
    if (ggbApplet.setCaption) {
      ggbApplet.setCaption(boxName, node.path);
    }
    hideGeneratedLabel(boxName);
    if (ggbApplet.setFixed) {
      ggbApplet.setFixed(boxName, false, true);
    }
    registerTreeBoxClick(boxName);

    ggbApplet.evalCommand(
      textName +
        ' = Text("' +
        escapeGeoGebraCommandString(labelText) +
        '", (' +
        treeCoordExpression("x", node.textX) +
        "," +
        treeCoordExpression("y", node.textY) +
        '))'
    );
    if (ggbApplet.setFontSize) {
      ggbApplet.setFontSize(textName, 18);
    }
    if (ggbApplet.setFontStyle) {
      ggbApplet.setFontStyle(textName, 1);
    }
    if (ggbApplet.setColor) {
      ggbApplet.setColor(textName, textColor[0], textColor[1], textColor[2]);
    }
    hideGeneratedLabel(textName);
    if (ggbApplet.setFixed) {
      ggbApplet.setFixed(textName, true, false);
    }
  }
}

function nodeLabelToDisplay(label) {
  if (label === "*") return "*";
  if (label === "neg") return "-";
  return String(label);
}

function getSelectedTreePath() {
  try {
    return getGeoGebraString(TREE_UI_STATE.locationName);
  } catch (err) {
    return "";
  }
}

function updateSelectedNodeHighlight(selectedPath) {
  var names = getAllObjectNamesSafe();
  var normalColor = [245, 248, 252];
  var selectedColor = [218, 232, 250];
  var prefix = TREE_UI_STATE.prefix + "_B";

  if (!ggbApplet.setBgColor) {
    return;
  }

  for (var i = 0; i < names.length; i++) {
    var name = String(names[i]);
    if (name.indexOf(prefix) !== 0) {
      continue;
    }

    var path = "";
    try {
      if (ggbApplet.getCaption) {
        path = String(ggbApplet.getCaption(name) || "");
      }
    } catch (err) {
      path = "";
    }

    if (selectedPath !== "" && path === selectedPath) {
      ggbApplet.setBgColor(name, selectedColor[0], selectedColor[1], selectedColor[2]);
    } else {
      ggbApplet.setBgColor(name, normalColor[0], normalColor[1], normalColor[2]);
    }
  }
}

function addNodeGeometry(node, xSpacing, ySpacing) {
  var halfWidth = 0.375;
  var halfHeight = 0.2625;
  var centerX = node.x * xSpacing;
  var centerY = node.y * ySpacing;

  node.centerX = centerX;
  node.centerY = centerY;
  node.leftXCoord = centerX - halfWidth;
  node.rightXCoord = centerX + halfWidth;
  node.topY = centerY + halfHeight;
  node.bottomY = centerY - halfHeight;
  node.textX = centerX - estimateTextHalfWidth(node.label);
  node.textY = centerY - 0.06;
}

function anchorTreeRoot(layout, rootX, rootY) {
  if (layout.nodes.length === 0) {
    return;
  }

  var dx = rootX - layout.nodes[0].centerX;
  var dy = rootY - layout.nodes[0].centerY;

  for (var i = 0; i < layout.nodes.length; i++) {
    shiftNodeGeometry(layout.nodes[i], dx, dy);
  }
}

function treeCoordExpression(axis, offset) {
  var roundedOffset = roundCoord(offset);
  var pointName = TREE_UI_STATE.treePosName;
  var fallback = axis === "x" ? TREE_UI_STATE.rootX : TREE_UI_STATE.rootY;

  if (ggbApplet.exists && ggbApplet.exists(pointName)) {
    return axis + "(" + pointName + ")" + signedOffsetExpression(roundedOffset);
  }

  return String(roundCoord(fallback + roundedOffset));
}

function signedOffsetExpression(value) {
  if (!value) {
    return "";
  }
  if (value > 0) {
    return "+" + value;
  }
  return String(value);
}

function getPointX(name, fallback) {
  try {
    if (ggbApplet.exists && !ggbApplet.exists(name)) {
      return fallback;
    }
    if (ggbApplet.getXcoord) {
      var x = ggbApplet.getXcoord(name);
      return isFiniteNumber(x) ? x : fallback;
    }
  } catch (err) {
  }
  return fallback;
}

function getPointY(name, fallback) {
  try {
    if (ggbApplet.exists && !ggbApplet.exists(name)) {
      return fallback;
    }
    if (ggbApplet.getYcoord) {
      var y = ggbApplet.getYcoord(name);
      return isFiniteNumber(y) ? y : fallback;
    }
  } catch (err) {
  }
  return fallback;
}

function resetUiAnchorPositions() {
  copyPointCoords(TREE_UI_STATE.initTreePosName, TREE_UI_STATE.treePosName);
  copyPointCoords(TREE_UI_STATE.initLatexPosName, TREE_UI_STATE.latexPosName);
}

function copyPointCoords(sourceName, targetName) {
  if (!ggbApplet.setCoords) {
    return;
  }

  try {
    if (ggbApplet.exists && (!ggbApplet.exists(sourceName) || !ggbApplet.exists(targetName))) {
      return;
    }

    var x = getPointX(sourceName, null);
    var y = getPointY(sourceName, null);

    if (!isFiniteNumber(x) || !isFiniteNumber(y)) {
      return;
    }

    ggbApplet.setCoords(targetName, x, y);
  } catch (err) {
  }
}

function isFiniteNumber(value) {
  return typeof value === "number" && isFinite(value);
}

function getLayoutBounds(layout) {
  var left = 0;
  var right = 0;
  var top = 0;
  var bottom = 0;

  if (layout.nodes.length > 0) {
    left = layout.nodes[0].leftXCoord;
    right = layout.nodes[0].rightXCoord;
    top = layout.nodes[0].topY;
    bottom = layout.nodes[0].bottomY;
  }

  for (var i = 1; i < layout.nodes.length; i++) {
    left = Math.min(left, layout.nodes[i].leftXCoord);
    right = Math.max(right, layout.nodes[i].rightXCoord);
    top = Math.max(top, layout.nodes[i].topY);
    bottom = Math.min(bottom, layout.nodes[i].bottomY);
  }

  return {
    left: left,
    right: right,
    top: top,
    bottom: bottom
  };
}

function shiftNodeGeometry(node, dx, dy) {
  node.centerX += dx;
  node.centerY += dy;
  node.leftXCoord += dx;
  node.rightXCoord += dx;
  node.topY += dy;
  node.bottomY += dy;
  node.textX += dx;
  node.textY += dy;
}

function estimateTextHalfWidth(label) {
  return Math.max(0.08, 0.05 * String(label).length);
}

function roundCoord(x) {
  return Math.round(x * 1000) / 1000;
}

function createSelectableNodeBox(boxName, command) {
  var beforeNames = getAllObjectNamesSafe();
  ggbApplet.evalCommand(command);
  var afterNames = getAllObjectNamesSafe();
  var createdNames = findNewObjectNames(beforeNames, afterNames);

  for (var i = 0; i < createdNames.length; i++) {
    if (createdNames[i] !== boxName && ggbApplet.setFixed) {
      ggbApplet.setFixed(createdNames[i], true, false);
    }
    hideGeneratedLabel(createdNames[i]);
  }
}

function getTransformationButtonStates(subtree) {
  var promptShift = isZeroLeaf(subtree) || isOneLeaf(subtree);
  var states = getHiddenTransformationButtonStates();

  setButtonState(states, TREE_UI_STATE.computeButtonName, canComputeSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.decompButtonName, canDecompSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.multInvButtonName, canMultInvSubtree(subtree), promptShift ? 1000 : 0);
  setButtonState(states, TREE_UI_STATE.addInvButtonName, canAddInvSubtree(subtree), promptShift ? 1000 : 0);
  setButtonState(states, TREE_UI_STATE.zeroPowerButtonName, canZeroPowerSubtree(subtree), promptShift ? 1000 : 0);
  setButtonState(states, TREE_UI_STATE.zeroProdButtonName, canZeroProdSubtree(subtree), promptShift ? 1000 : 0);
  setButtonState(states, TREE_UI_STATE.addIdButtonName, isSelectableNonEquationSubtree(subtree), isAddIdMatch(subtree) ? 0 : 1000);
  setButtonState(states, TREE_UI_STATE.multIdButtonName, isSelectableNonEquationSubtree(subtree), isMultIdMatch(subtree) ? 0 : 1000);
  setButtonState(states, TREE_UI_STATE.negPowerButtonName, canNegPowerSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.opposButtonName, canOpposSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.recipButtonName, canRecipSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.defSubtrButtonName, canDefSubtrSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.buttonName, canCommuteSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.assocButtonName, canAssocSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.distribLButtonName, canDistribLSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.distribRButtonName, canDistribRSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.addPropButtonName, canAddPropSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.multPropButtonName, canMultPropSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.subPropButtonName, canSubPropSubtree(subtree), 0);
  setButtonState(states, TREE_UI_STATE.devPropButtonName, canDevPropSubtree(subtree), 0);

  return states;
}

function getHiddenTransformationButtonStates() {
  var configs = getTransformationButtonConfigs();
  var states = [];

  for (var i = 0; i < configs.length; i++) {
    states.push({
      name: configs[i].name,
      visible: false,
      width: configs[i].width,
      weight: configs[i].weight,
      baseWeight: configs[i].baseWeight
    });
  }

  return states;
}

function setButtonState(states, buttonName, visible, weightOffset) {
  for (var i = 0; i < states.length; i++) {
    if (states[i].name === buttonName) {
      states[i].visible = visible;
      states[i].weight = states[i].baseWeight + weightOffset;
      return;
    }
  }
}

function getTransformationButtonNames() {
  var configs = getTransformationButtonConfigs();
  var names = [];

  for (var i = 0; i < configs.length; i++) {
    names.push(configs[i].name);
  }

  return names;
}

function getTransformationButtonConfigs() {
  return [
    { name: TREE_UI_STATE.computeButtonName, width: 1.43, weight: 20, baseWeight: 20 },
    { name: TREE_UI_STATE.decompButtonName, width: 1.72, weight: 22, baseWeight: 22 },
    { name: TREE_UI_STATE.multInvButtonName, width: 1.42, weight: 102, baseWeight: 102 },
    { name: TREE_UI_STATE.addInvButtonName, width: 1.42, weight: 104, baseWeight: 104 },
    { name: TREE_UI_STATE.zeroPowerButtonName, width: 1.23, weight: 106, baseWeight: 106 },
    { name: TREE_UI_STATE.zeroProdButtonName, width: 1.23, weight: 108, baseWeight: 108 },
    { name: TREE_UI_STATE.addIdButtonName, width: 1.36, weight: 202, baseWeight: 202 },
    { name: TREE_UI_STATE.multIdButtonName, width: 1.36, weight: 204, baseWeight: 204 },
    { name: TREE_UI_STATE.negPowerButtonName, width: 1.29, weight: 206, baseWeight: 206 },
    { name: TREE_UI_STATE.opposButtonName, width: 1.43, weight: 208, baseWeight: 208 },
    { name: TREE_UI_STATE.recipButtonName, width: 1.57, weight: 210, baseWeight: 210 },
    { name: TREE_UI_STATE.defSubtrButtonName, width: 1.57, weight: 212, baseWeight: 212 },
    { name: TREE_UI_STATE.buttonName, width: 1.36, weight: 302, baseWeight: 302 },
    { name: TREE_UI_STATE.assocButtonName, width: 1.52, weight: 304, baseWeight: 304 },
    { name: TREE_UI_STATE.distribLButtonName, width: 1.72, weight: 306, baseWeight: 306 },
    { name: TREE_UI_STATE.distribRButtonName, width: 1.72, weight: 308, baseWeight: 308 },
    { name: TREE_UI_STATE.addPropButtonName, width: 2.62, weight: 502, baseWeight: 502 },
    { name: TREE_UI_STATE.multPropButtonName, width: 2.62, weight: 504, baseWeight: 504 },
    { name: TREE_UI_STATE.subPropButtonName, width: 2.62, weight: 506, baseWeight: 506 },
    { name: TREE_UI_STATE.devPropButtonName, width: 2.62, weight: 508, baseWeight: 508 }
  ];
}

function applyTransformationButtonStates(states) {
  var xOffset = 0;
  var gap = 0.25;
  var sortedStates = states.slice().sort(compareButtonStates);
  var lastVisibleWeight = null;

  hideLegacyAssocButtons();
  updateUndoRedoVisibility();

  for (var i = 0; i < sortedStates.length; i++) {
    setButtonVisible(sortedStates[i].name, sortedStates[i].visible);
    if (sortedStates[i].visible) {
      if (lastVisibleWeight !== null && lastVisibleWeight < 1000 && sortedStates[i].weight >= 1000) {
        xOffset += 0.6;
      }
      positionUiButton(sortedStates[i].name, xOffset);
      xOffset += sortedStates[i].width + gap;
      lastVisibleWeight = sortedStates[i].weight;
    }
  }
}

function updateUndoRedoVisibility() {
  setButtonVisible(TREE_UI_STATE.undoButtonName, canUndoOperation());
  setRedoButtonVisible(canRedoOperation());
}

function setRedoButtonVisible(visible) {
  setButtonVisible(TREE_UI_STATE.redoButtonName, visible);
  setButtonVisible(TREE_UI_STATE.legacyRedoButtonName, visible);
}

function compareButtonStates(a, b) {
  if (a.weight !== b.weight) {
    return a.weight - b.weight;
  }
  return String(a.name).localeCompare(String(b.name));
}

function hideLegacyAssocButtons() {
  setButtonVisible(TREE_UI_STATE.legacyAssocLButtonName, false);
  setButtonVisible(TREE_UI_STATE.legacyAssocRButtonName, false);
}

function positionUiButton(buttonName, xOffset) {
  var baseX = getPointX(TREE_UI_STATE.buttonPosName, getPointX(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootX));
  var baseY = getPointY(TREE_UI_STATE.buttonPosName, getPointY(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootY) + 1);

  if (
    buttonName === TREE_UI_STATE.undoButtonName ||
    buttonName === TREE_UI_STATE.redoButtonName ||
    buttonName === TREE_UI_STATE.legacyRedoButtonName
  ) {
    return;
  }
  if (!buttonExists(buttonName)) {
    return;
  }
  if (ggbApplet.setFixed) {
    ggbApplet.setFixed(buttonName, false, true);
  }
  if (ggbApplet.setCoords) {
    ggbApplet.setCoords(buttonName, baseX + xOffset, baseY);
  }
  if (ggbApplet.setFixed) {
    ggbApplet.setFixed(buttonName, true, true);
  }
}

function setButtonVisible(buttonName, visible) {
  if (buttonExists(buttonName) && ggbApplet.setVisible) {
    ggbApplet.setVisible(buttonName, visible);
  }
}

function buttonExists(buttonName) {
  return !(ggbApplet.exists && !ggbApplet.exists(buttonName));
}

function getButtonBaseScreenPosition() {
  var x = getPointX(TREE_UI_STATE.buttonPosName, getPointX(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootX));
  var y = getPointY(TREE_UI_STATE.buttonPosName, getPointY(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootY) + 1);

  if (ggbApplet.toScreenCoordX && ggbApplet.toScreenCoordY) {
    return {
      x: Math.round(ggbApplet.toScreenCoordX(x)),
      y: Math.round(ggbApplet.toScreenCoordY(y))
    };
  }

  return {
    x: Math.round(x),
    y: Math.round(y)
  };
}

function ensureInitialExpressionInput() {
  var textName = TREE_UI_STATE.inputTextName;
  var boxName = TREE_UI_STATE.inputBoxName;

  if (!(ggbApplet.exists && ggbApplet.exists(textName))) {
    ggbApplet.evalCommand(textName + ' = "x+1"');
  }

  if (!(ggbApplet.exists && ggbApplet.exists(boxName))) {
    createInputBoxObject(boxName, textName);
  }

  if (ggbApplet.setAbsoluteScreenLocActive) {
    ggbApplet.setAbsoluteScreenLocActive(boxName, true);
  }
  if (ggbApplet.setAbsoluteScreenLoc) {
    ggbApplet.setAbsoluteScreenLoc(boxName, 40, 30);
  } else if (ggbApplet.setCoords) {
    ggbApplet.setCoords(boxName, 40, 30);
  }
  if (ggbApplet.setFixed) {
    ggbApplet.setFixed(boxName, false, true);
  }
  if (ggbApplet.setCaption) {
    ggbApplet.setCaption(boxName, "Expression");
  }
  if (ggbApplet.setLabelVisible) {
    ggbApplet.setLabelVisible(boxName, true);
  }

  if (ggbApplet.unregisterObjectUpdateListener) {
    ggbApplet.unregisterObjectUpdateListener(textName);
  }
  if (ggbApplet.registerObjectUpdateListener) {
    ggbApplet.registerObjectUpdateListener(textName, "HandleInitialExpressionUpdate");
  }
}

function createInputBoxObject(boxName, textName) {
  var labels;

  if (ggbApplet.evalCommandGetLabels) {
    labels = ggbApplet.evalCommandGetLabels(boxName + " = InputBox(" + textName + ")");
    if (labels && String(labels).length > 0) {
      return;
    }

    labels = ggbApplet.evalCommandGetLabels(boxName + " = Textfield(" + textName + ")");
    if (labels && String(labels).length > 0) {
      return;
    }

    labels = ggbApplet.evalCommandGetLabels(boxName + " = TextField(" + textName + ")");
    if (labels && String(labels).length > 0) {
      return;
    }
  }

  try {
    ggbApplet.evalCommand(boxName + " = InputBox(" + textName + ")");
    if (!(ggbApplet.exists && !ggbApplet.exists(boxName))) {
      return;
    }
  } catch (err1) {
  }

  try {
    ggbApplet.evalCommand(boxName + " = Textfield(" + textName + ")");
  } catch (err2) {
    try {
      ggbApplet.evalCommand(boxName + " = TextField(" + textName + ")");
    } catch (err3) {
      ggbApplet.evalCommand(
        boxName + '_message = Text("Create an input box linked to ' + textName + '", (0,0))'
      );
    }
  }
}

function HandleInitialExpressionUpdate() {
  try {
    clearAllErrorMessages();
    TREE_UI_STATE.treeName = "operationtree";
    TREE_UI_STATE.subtreeName = "subtree";
    TREE_UI_STATE.locationName = "treelocation";
    TREE_UI_STATE.latexHistory = [];
    resetOperationHistories();
    resetUiAnchorPositions();

    resetSelectedSubtree();
    if (!ParseStringtoList(TREE_UI_STATE.inputTextName, TREE_UI_STATE.treeName)) {
      hideLatexOutput();
      clearTreeDrawing(TREE_UI_STATE.prefix);
      return;
    }
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(TREE_UI_STATE.treeName, []);
    clearTreeDrawing(TREE_UI_STATE.prefix);
  }
}

function ensureGlobalTreeClickListener() {
  if (ggbApplet.unregisterClickListener) {
    ggbApplet.unregisterClickListener();
  }
  if (ggbApplet.registerClickListener) {
    ggbApplet.registerClickListener("HandleTreeCanvasClick");
  }
}

function registerTreeBoxClick(boxName) {
  if (ggbApplet.unregisterObjectClickListener) {
    ggbApplet.unregisterObjectClickListener(boxName);
  }
  if (ggbApplet.registerObjectClickListener) {
    ggbApplet.registerObjectClickListener(boxName, "HandleTreeBoxClick");
  }
}

function HandleTreeBoxClick(objName) {
  var path = "";

  try {
    clearAllErrorMessages();
    if (ggbApplet.getCaption) {
      path = String(ggbApplet.getCaption(objName) || "");
    }

    TREE_UI_STATE.suppressNextCanvasClick = true;
    ggbApplet.evalCommand(
      TREE_UI_STATE.locationName + ' = "' + escapeGeoGebraCommandString(path) + '"'
    );
    GetCaptionOfSubtree(TREE_UI_STATE.treeName, TREE_UI_STATE.locationName, TREE_UI_STATE.subtreeName);
    updateSelectedNodeHighlight(path);
    updateCommuteButtonVisibility();
    clearCanvasClickSuppressionSoon();
  } catch (err) {
    reportError(err);
    TREE_UI_STATE.suppressNextCanvasClick = false;
    ggbApplet.evalCommand(
      TREE_UI_STATE.locationName + ' = "' + escapeGeoGebraCommandString("error") + '"'
    );
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function HandleTreeCanvasClick(objName) {
  var buttonNames = getTransformationButtonNames();

  clearAllErrorMessages();

  if (TREE_UI_STATE.suppressNextCanvasClick) {
    TREE_UI_STATE.suppressNextCanvasClick = false;
    return;
  }

  if (typeof objName === "string" && objName.indexOf(TREE_UI_STATE.prefix + "_B") === 0) {
    return;
  }

  for (var i = 0; i < buttonNames.length; i++) {
    if (objName === buttonNames[i]) {
      return;
    }
  }
  if (objName === TREE_UI_STATE.promptBoxName || objName === TREE_UI_STATE.promptButtonName) {
    return;
  }
  if (
    objName === TREE_UI_STATE.undoButtonName ||
    objName === TREE_UI_STATE.redoButtonName ||
    objName === TREE_UI_STATE.legacyRedoButtonName
  ) {
    return;
  }

  resetSelectedSubtree();
}

function clearCanvasClickSuppressionSoon() {
  if (typeof setTimeout !== "undefined") {
    setTimeout(function () {
      TREE_UI_STATE.suppressNextCanvasClick = false;
    }, 100);
  } else {
    TREE_UI_STATE.suppressNextCanvasClick = false;
  }
}

function ClickCommute() {
  clearAllErrorMessages();
  HandleCommuteButtonClick();
}

function ClickUndo() {
  clearAllErrorMessages();
  HandleUndoButtonClick();
}

function ClickRedo() {
  clearAllErrorMessages();
  HandleRedoButtonClick();
}

function ClickAssoc() {
  clearAllErrorMessages();
  HandleAssocButtonClick();
}

function ClickAssocL() {
  clearAllErrorMessages();
  HandleAssocButtonClick();
}

function ClickAssocR() {
  clearAllErrorMessages();
  HandleAssocButtonClick();
}

function ClickDistribL() {
  clearAllErrorMessages();
  HandleDistribLButtonClick();
}

function ClickDistribR() {
  clearAllErrorMessages();
  HandleDistribRButtonClick();
}

function ClickAddId() {
  clearAllErrorMessages();
  HandleAddIdButtonClick();
}

function ClickMultId() {
  clearAllErrorMessages();
  HandleMultIdButtonClick();
}

function ClickOppos() {
  clearAllErrorMessages();
  HandleOpposButtonClick();
}

function ClickComp() {
  clearAllErrorMessages();
  HandleComputeButtonClick();
}

function ClickDecomp() {
  clearAllErrorMessages();
  HandleDecompButtonClick();
}

function ClickRecip() {
  clearAllErrorMessages();
  HandleRecipButtonClick();
}

function ClickZeroPower() {
  clearAllErrorMessages();
  HandleZeroPowerButtonClick();
}

function ClickZeroProd() {
  clearAllErrorMessages();
  HandleZeroProdButtonClick();
}

function ClickNegPower() {
  clearAllErrorMessages();
  HandleNegPowerButtonClick();
}

function ClickAddInv() {
  clearAllErrorMessages();
  HandleAddInvButtonClick();
}

function ClickMultInv() {
  clearAllErrorMessages();
  HandleMultInvButtonClick();
}

function ClickDefSubtr() {
  clearAllErrorMessages();
  HandleDefSubtrButtonClick();
}

function ClickAddProp() {
  clearAllErrorMessages();
  HandleAddPropButtonClick();
}

function ClickMultProp() {
  clearAllErrorMessages();
  HandleMultPropButtonClick();
}

function ClickSubProp() {
  clearAllErrorMessages();
  HandleSubPropButtonClick();
}

function ClickDevProp() {
  clearAllErrorMessages();
  HandleDevPropButtonClick();
}

function ClickPrompt() {
  clearAllErrorMessages();
  HandlePromptButtonClick();
}

function HandleUndoButtonClick() {
  try {
    var history = getOptionalGeoGebraListValue(TREE_UI_STATE.historyName) || [];
    var redoHistory = getOptionalGeoGebraListValue(TREE_UI_STATE.redoHistoryName) || [];
    var undoneTree;
    var restoredTree;

    if (history.length <= 1) {
      updateCommuteButtonVisibility();
      return;
    }

    undoneTree = history.pop();
    redoHistory.push(cloneTree(undoneTree));
    restoredTree = cloneTree(history[history.length - 1]);

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    popLatexOutputHistory();
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearErrorMessage();
  } catch (err) {
    reportError(err);
  }
}

function HandleRedoButtonClick() {
  try {
    var history = getOptionalGeoGebraListValue(TREE_UI_STATE.historyName) || [];
    var redoHistory = getOptionalGeoGebraListValue(TREE_UI_STATE.redoHistoryName) || [];
    var restoredTree;

    while (redoHistory.length > 0 && !isValidOperationTree(redoHistory[redoHistory.length - 1])) {
      redoHistory.pop();
    }

    if (redoHistory.length === 0) {
      setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
      updateCommuteButtonVisibility();
      return;
    }

    restoredTree = cloneTree(redoHistory.pop());
    history.push(cloneTree(restoredTree));

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearErrorMessage();
  } catch (err) {
    reportError(err);
  }
}

function HandleCommuteButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);

    if (!canCommuteSubtree(subtree)) {
      updateCommuteButtonVisibility();
      return;
    }

    var swapped = [subtree[0], cloneTree(subtree[2]), cloneTree(subtree[1])];
    var newTree = replaceSubtreeByPath(tree, path, swapped);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(swapped));
    finishCommand(newTree);
  } catch (err) {
    reportPromptError(err);
    hideAllTransformationButtons();
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    if (TREE_UI_STATE.pendingPromptAction !== "") {
      showPromptControls();
    }
  }
}

function HandleAssocButtonClick() {
  handleIdentityButtonClick(getAssocTransform);
}

function HandleAssocLButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);

    if (!canAssocLSubtree(subtree)) {
      updateCommuteButtonVisibility();
      return;
    }

    var op = subtree[0];
    var transformed = [
      op,
      [op, cloneTree(subtree[1]), cloneTree(subtree[2][1])],
      cloneTree(subtree[2][2])
    ];
    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportPromptError(err);
    hideAllTransformationButtons();
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    if (TREE_UI_STATE.pendingPromptAction !== "") {
      showPromptControls();
    }
  }
}

function HandleAssocRButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);

    if (!canAssocRSubtree(subtree)) {
      updateCommuteButtonVisibility();
      return;
    }

    var op = subtree[0];
    var transformed = [
      op,
      cloneTree(subtree[1][1]),
      [op, cloneTree(subtree[1][2]), cloneTree(subtree[2])]
    ];
    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportPromptError(err);
    hideAllTransformationButtons();
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    if (TREE_UI_STATE.pendingPromptAction !== "") {
      showPromptControls();
    }
  }
}

function HandleDistribLButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var transformed = getDistribLTransform(subtree);

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function HandleDistribRButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var transformed = getDistribRTransform(subtree);

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function HandleAddIdButtonClick() {
  handleIdentityButtonClick(getAddIdTransform);
}

function HandleMultIdButtonClick() {
  handleIdentityButtonClick(getMultIdTransform);
}

function HandleOpposButtonClick() {
  handleIdentityButtonClick(getOpposTransform);
}

function HandleComputeButtonClick() {
  handleIdentityButtonClick(getComputeTransform);
}

function HandleDecompButtonClick() {
  handlePromptableIdentityButtonClick(getDecompTransform, canDecompSubtree, "Decomp");
}

function HandleRecipButtonClick() {
  handleIdentityButtonClick(getRecipTransform);
}

function HandleZeroPowerButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var transformed = null;

    if (isArray(subtree) && subtree.length === 3 && subtree[0] === "^" && isZeroLeaf(subtree[2])) {
      transformed = ["number", "1"];
    } else if (isOneLeaf(subtree)) {
      setPendingPromptAction("ZeroPower");
      updatePromptBoxVisibility(subtree);
      return;
    }

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function HandleZeroProdButtonClick() {
  handlePromptableIdentityButtonClick(getZeroProdTransform, isZeroLeaf, "ZeroProd");
}

function HandleNegPowerButtonClick() {
  handleIdentityButtonClick(getNegPowerTransform);
}

function HandleAddInvButtonClick() {
  handlePromptableIdentityButtonClick(getAddInvTransform, isZeroLeaf, "AddInv");
}

function HandleMultInvButtonClick() {
  handlePromptableIdentityButtonClick(getMultInvTransform, isOneLeaf, "MultInv");
}

function HandleDefSubtrButtonClick() {
  handleIdentityButtonClick(getDefSubtrTransform);
}

function HandleAddPropButtonClick() {
  handlePromptableIdentityButtonClick(getAddPropTransform, canAddPropSubtree, "AddProp");
}

function HandleMultPropButtonClick() {
  handlePromptableIdentityButtonClick(getMultPropTransform, canMultPropSubtree, "MultProp");
}

function HandleSubPropButtonClick() {
  handlePromptableIdentityButtonClick(getSubPropTransform, canSubPropSubtree, "SubProp");
}

function HandleDevPropButtonClick() {
  handlePromptableIdentityButtonClick(getDevPropTransform, canDevPropSubtree, "DevProp");
}

function handleIdentityButtonClick(transformFn) {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var transformed = transformFn(subtree);

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function handlePromptableIdentityButtonClick(transformFn, promptPredicate, promptAction) {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var transformed = transformFn(subtree);

    if (!transformed && promptPredicate(subtree)) {
      setPendingPromptAction(promptAction);
      updatePromptBoxVisibility(subtree);
      return;
    }

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function HandlePromptButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getGeoGebraString(TREE_UI_STATE.locationName);
    var subtree = getSubtreeByPath(tree, path);
    var action = TREE_UI_STATE.pendingPromptAction || inferPromptAction(subtree);
    var transformed = getPromptedTransformForAction(action, subtree);

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    TREE_UI_STATE.pendingPromptAction = "";
    ggbApplet.evalCommand(TREE_UI_STATE.treeName + " = " + jsTreeToGeoGebraList(newTree));
    ggbApplet.evalCommand(TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(transformed));
    finishCommand(newTree);
  } catch (err) {
    reportError(err);
    ggbApplet.evalCommand(
      TREE_UI_STATE.subtreeName + " = " + jsTreeToGeoGebraList(["error", [safeErrorMessage(err)]])
    );
    updateCommuteButtonVisibility();
  }
}

function finishCommand(newTree) {
  updateDerivedOutputs(newTree);
  DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
  clearSelectedSubtree();
}

function clearSelectedSubtree() {
  TREE_UI_STATE.pendingPromptAction = "";
  ggbApplet.evalCommand(TREE_UI_STATE.locationName + ' = ""');
  setGeoGebraListValue(TREE_UI_STATE.subtreeName, []);
  updateSelectedNodeHighlight("");
  hideAllTransformationButtons();
  hidePromptControls();
}

function setPendingPromptAction(action) {
  TREE_UI_STATE.pendingPromptAction = action;
}

function inferPromptAction(subtree) {
  if (isEquationSubtree(subtree)) {
    return "AddProp";
  }
  if (isZeroLeaf(subtree)) {
    return "AddInv";
  }
  if (isOneLeaf(subtree)) {
    return "ZeroPower";
  }
  return "";
}

function getPromptedTransformForAction(action, subtree) {
  if (action === "ZeroPower" && isOneLeaf(subtree)) {
    return getPromptedZeroPowerTransform();
  }
  if (action === "Decomp" && canDecompSubtree(subtree)) {
    return getPromptedDecompTransform(subtree);
  }
  if (action === "ZeroProd" && isZeroLeaf(subtree)) {
    return getPromptedZeroProdTransform();
  }
  if (action === "AddInv" && isZeroLeaf(subtree)) {
    return getPromptedAddInvTransform();
  }
  if (action === "MultInv" && isOneLeaf(subtree)) {
    return getPromptedMultInvTransform();
  }
  if (action === "AddProp" && canAddPropSubtree(subtree)) {
    return getPromptedAddPropTransform(subtree);
  }
  if (action === "MultProp" && canMultPropSubtree(subtree)) {
    return getPromptedMultPropTransform(subtree);
  }
  if (action === "SubProp" && canSubPropSubtree(subtree)) {
    return getPromptedSubPropTransform(subtree);
  }
  if (action === "DevProp" && canDevPropSubtree(subtree)) {
    return getPromptedDevPropTransform(subtree);
  }

  return null;
}

function resetSelectedSubtree() {
  clearSelectedSubtree();
  if (typeof setTimeout !== "undefined") {
    setTimeout(function () {
      clearSelectedSubtree();
    }, 50);
  }
}

function updateCommuteButtonVisibility() {
  var states = getHiddenTransformationButtonStates();
  var subtree = null;

  try {
    subtree = getGeoGebraListValue(TREE_UI_STATE.subtreeName);
    states = getTransformationButtonStates(subtree);
  } catch (err) {
  }

  applyTransformationButtonStates(states);
  updatePromptBoxVisibility(subtree);
}

function updatePromptBoxVisibility(subtree) {
  var visible =
    isZeroLeaf(subtree) ||
    isOneLeaf(subtree) ||
    isEquationSubtree(subtree) ||
    TREE_UI_STATE.pendingPromptAction !== "";
  var caption = getPromptBoxCaption(subtree);

  if (!visible) {
    hidePromptControls();
    return;
  }

  if (buttonExists(TREE_UI_STATE.promptBoxName) && ggbApplet.setCaption) {
    ggbApplet.setCaption(TREE_UI_STATE.promptBoxName, caption);
  }
  if (buttonExists(TREE_UI_STATE.promptBoxName) && ggbApplet.setLabelVisible) {
    ggbApplet.setLabelVisible(TREE_UI_STATE.promptBoxName, visible);
  }
  if (buttonExists(TREE_UI_STATE.promptBoxName) && ggbApplet.setVisible) {
    ggbApplet.setVisible(TREE_UI_STATE.promptBoxName, visible);
  }
  setButtonVisible(TREE_UI_STATE.promptButtonName, visible);
}

function getPromptBoxCaption(subtree) {
  var action = TREE_UI_STATE.pendingPromptAction || inferPromptAction(subtree);

  if (action === "Decomp") {
    return "Enter expression = " + getNodeValueForCaption(subtree);
  }
  if (action === "MultInv") {
    return "Enter expression to invert:";
  }
  if (action === "AddInv") {
    return "Enter expression to negate:";
  }
  if (action === "ZeroPower") {
    return "Enter expression for base:";
  }
  if (action === "ZeroProd") {
    return "Enter expression to multiply by 0:";
  }

  return "Enter a in prompt";
}

function getNodeValueForCaption(subtree) {
  if (isTypedLeaf(subtree) && subtree.length >= 2) {
    return String(subtree[1]);
  }
  return "";
}

function hideAllTransformationButtons() {
  applyTransformationButtonStates(getHiddenTransformationButtonStates());
}

function hidePromptControls() {
  if (buttonExists(TREE_UI_STATE.promptBoxName) && ggbApplet.setVisible) {
    ggbApplet.setVisible(TREE_UI_STATE.promptBoxName, false);
  }
  if (buttonExists(TREE_UI_STATE.promptBoxName) && ggbApplet.setLabelVisible) {
    ggbApplet.setLabelVisible(TREE_UI_STATE.promptBoxName, false);
  }
  setButtonVisible(TREE_UI_STATE.promptButtonName, false);
}

function hideCommuteButton() {
  setButtonVisible(TREE_UI_STATE.buttonName, false);
}

function hideAssocLButton() {
  setButtonVisible(TREE_UI_STATE.legacyAssocLButtonName, false);
}

function hideAssocRButton() {
  setButtonVisible(TREE_UI_STATE.legacyAssocRButtonName, false);
}

function hideDistribLButton() {
  setButtonVisible(TREE_UI_STATE.distribLButtonName, false);
}

function hideDistribRButton() {
  setButtonVisible(TREE_UI_STATE.distribRButtonName, false);
}

function hideAddIdButton() {
  setButtonVisible(TREE_UI_STATE.addIdButtonName, false);
}

function hideMultIdButton() {
  setButtonVisible(TREE_UI_STATE.multIdButtonName, false);
}

function hideOpposButton() {
  setButtonVisible(TREE_UI_STATE.opposButtonName, false);
}

function hideComputeButton() {
  setButtonVisible(TREE_UI_STATE.computeButtonName, false);
}

function hideRecipButton() {
  setButtonVisible(TREE_UI_STATE.recipButtonName, false);
}

function canCommuteSubtree(tree) {
  return isArray(tree) && tree.length === 3 && (tree[0] === "+" || tree[0] === "*");
}

function canUndoOperation() {
  var history = getOptionalGeoGebraListValue(TREE_UI_STATE.historyName);
  return !!(history && history.length > 1);
}

function canRedoOperation() {
  var redoHistory = getOptionalGeoGebraListValue(TREE_UI_STATE.redoHistoryName);
  if (!isArray(redoHistory) || redoHistory.length === 0) {
    return false;
  }

  return isValidOperationTree(redoHistory[redoHistory.length - 1]);
}

function isValidOperationTree(tree) {
  if (!isArray(tree) || tree.length === 0) {
    return false;
  }

  if (isTypedLeaf(tree)) {
    return true;
  }

  return typeof tree[0] === "string" && tree[0] !== "" && tree[0] !== "error";
}

function canAssocSubtree(tree) {
  return getAssocTransform(tree) !== null;
}

function canAssocLSubtree(tree) {
  return (
    isArray(tree) &&
    tree.length === 3 &&
    (tree[0] === "+" || tree[0] === "*") &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === tree[0]
  );
}

function canAssocRSubtree(tree) {
  return (
    isArray(tree) &&
    tree.length === 3 &&
    (tree[0] === "+" || tree[0] === "*") &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === tree[0]
  );
}

function canDistribLSubtree(tree) {
  return getDistribLTransform(tree) !== null;
}

function canDistribRSubtree(tree) {
  return getDistribRTransform(tree) !== null;
}

function canOpposSubtree(tree) {
  return getOpposTransform(tree) !== null;
}

function canComputeSubtree(tree) {
  return getComputeTransform(tree) !== null;
}

function canDecompSubtree(tree) {
  return isNumberLeaf(tree);
}

function canRecipSubtree(tree) {
  return getRecipTransform(tree) !== null;
}

function canZeroPowerSubtree(tree) {
  return (
    (isArray(tree) && tree.length === 3 && tree[0] === "^" && isZeroLeaf(tree[2])) ||
    isOneLeaf(tree)
  );
}

function canZeroProdSubtree(tree) {
  return getZeroProdTransform(tree) !== null || isZeroLeaf(tree);
}

function canNegPowerSubtree(tree) {
  return getNegPowerTransform(tree) !== null;
}

function canAddInvSubtree(tree) {
  return getAddInvTransform(tree) !== null || isZeroLeaf(tree);
}

function canMultInvSubtree(tree) {
  return getMultInvTransform(tree) !== null || isOneLeaf(tree);
}

function canDefSubtrSubtree(tree) {
  return getDefSubtrTransform(tree) !== null;
}

function canAddPropSubtree(tree) {
  return isEquationSubtree(tree);
}

function canMultPropSubtree(tree) {
  return isEquationSubtree(tree);
}

function canSubPropSubtree(tree) {
  return isEquationSubtree(tree);
}

function canDevPropSubtree(tree) {
  return isEquationSubtree(tree);
}

function isSelectableSubtree(tree) {
  return isArray(tree) && tree.length > 0 && tree[0] !== "error";
}

function isSelectableNonEquationSubtree(tree) {
  return isSelectableSubtree(tree) && !isEquationSubtree(tree);
}

function isEquationSubtree(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "=";
}

function getAddIdTransform(tree) {
  if (isAddIdMatchRight(tree)) {
    return cloneTree(tree[1]);
  }
  if (isAddIdMatchLeft(tree)) {
    return cloneTree(tree[2]);
  }

  return ["+", cloneTree(tree), ["number", "0"]];
}

function isAddIdMatch(tree) {
  return isAddIdMatchRight(tree) || isAddIdMatchLeft(tree);
}

function isAddIdMatchRight(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "+" && isZeroLeaf(tree[2]);
}

function isAddIdMatchLeft(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "+" && isZeroLeaf(tree[1]);
}

function getMultIdTransform(tree) {
  if (isMultIdMatchLeft(tree)) {
    return cloneTree(tree[2]);
  }
  if (isMultIdMatchRight(tree)) {
    return cloneTree(tree[1]);
  }

  return ["*", ["number", "1"], cloneTree(tree)];
}

function isMultIdMatch(tree) {
  return isMultIdMatchLeft(tree) || isMultIdMatchRight(tree);
}

function isMultIdMatchLeft(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "*" && isOneLeaf(tree[1]);
}

function isMultIdMatchRight(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "*" && isOneLeaf(tree[2]);
}

function getAssocTransform(tree) {
  var op;

  if (canAssocRSubtree(tree)) {
    op = tree[0];
    return [
      op,
      cloneTree(tree[1][1]),
      [op, cloneTree(tree[1][2]), cloneTree(tree[2])]
    ];
  }

  if (canAssocLSubtree(tree)) {
    op = tree[0];
    return [
      op,
      [op, cloneTree(tree[1]), cloneTree(tree[2][1])],
      cloneTree(tree[2][2])
    ];
  }

  return null;
}

function getOpposTransform(tree) {
  if (isArray(tree) && tree.length === 2 && tree[0] === "neg") {
    return ["*", ["number", "-1"], cloneTree(tree[1])];
  }

  if (isArray(tree) && tree.length === 3 && tree[0] === "*" && isNegativeOneLeaf(tree[1])) {
    return ["neg", cloneTree(tree[2])];
  }

  return null;
}

function getComputeTransform(tree) {
  var left;
  var right;
  var result;

  if (!isArray(tree) || tree.length !== 3 || !isNumberLeaf(tree[1]) || !isNumberLeaf(tree[2])) {
    return null;
  }

  left = parseFloat(tree[1][1]);
  right = parseFloat(tree[2][1]);

  if (!isFiniteNumber(left) || !isFiniteNumber(right)) {
    return null;
  }

  if (tree[0] === "+") {
    result = left + right;
  } else if (tree[0] === "-") {
    result = left - right;
  } else if (tree[0] === "*") {
    result = left * right;
  } else if (tree[0] === "/") {
    if (right === 0) return null;
    result = left / right;
  } else if (tree[0] === "^") {
    result = Math.pow(left, right);
  } else if (tree[0] === "root") {
    if (right === 0) return null;
    result = Math.pow(left, 1 / right);
  } else if (tree[0] === "log") {
    if (left <= 0 || right <= 0 || right === 1) return null;
    result = Math.log(left) / Math.log(right);
  } else {
    return null;
  }

  if (!isFiniteNumber(result)) {
    return null;
  }

  return ["number", formatComputedNumber(result)];
}

function getDecompTransform(tree) {
  return null;
}

function getPromptedDecompTransform(tree) {
  var nodeValue = tree[1];
  var expected = parseFloat(nodeValue);
  var expressionTree;
  var expressionValue;
  var source;

  if (!isFiniteNumber(expected)) {
    throw new Error("Must be an arithmetic expression.");
  }

  source = promptForExpression("Arithmetic expression equal to " + nodeValue + ":", nodeValue);
  source = String(source === null ? "" : source).trim();

  if (source === "") {
    throw new Error("Must be an arithmetic expression.");
  }

  try {
    expressionTree = parseExpressionToTree(source);
    expressionValue = evaluateArithmeticTree(expressionTree);
  } catch (err) {
    throw new Error("Must be an arithmetic expression.");
  }

  if (!nearlyEqualNumbers(expressionValue, expected)) {
    throw new Error("Not equal to " + nodeValue);
  }

  return expressionTree;
}

function evaluateArithmeticTree(tree) {
  var left;
  var right;
  var result;

  if (isNumberLeaf(tree)) {
    result = parseFloat(tree[1]);
    if (!isFiniteNumber(result)) {
      throw new Error("Not finite");
    }
    return result;
  }

  if (isArray(tree) && tree.length === 2 && tree[0] === "neg") {
    return -evaluateArithmeticTree(tree[1]);
  }

  if (!isArray(tree) || tree.length !== 3) {
    throw new Error("Not arithmetic");
  }

  left = evaluateArithmeticTree(tree[1]);
  right = evaluateArithmeticTree(tree[2]);

  if (tree[0] === "+") {
    result = left + right;
  } else if (tree[0] === "-") {
    result = left - right;
  } else if (tree[0] === "*") {
    result = left * right;
  } else if (tree[0] === "/") {
    if (right === 0) throw new Error("Division by zero");
    result = left / right;
  } else if (tree[0] === "^") {
    result = Math.pow(left, right);
  } else if (tree[0] === "root") {
    if (right === 0) throw new Error("Zero root base");
    result = Math.pow(left, 1 / right);
  } else if (tree[0] === "log") {
    if (left <= 0 || right <= 0 || right === 1) throw new Error("Bad log");
    result = Math.log(left) / Math.log(right);
  } else {
    throw new Error("Not arithmetic");
  }

  if (!isFiniteNumber(result)) {
    throw new Error("Not finite");
  }

  return result;
}

function nearlyEqualNumbers(a, b) {
  var scale = Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= 1e-10 * scale;
}

function getRecipTransform(tree) {
  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  if (tree[0] === "/") {
    return ["*", ["/", ["number", "1"], cloneTree(tree[2])], cloneTree(tree[1])];
  }

  if (
    tree[0] === "*" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "/" &&
    isOneLeaf(tree[2][1])
  ) {
    return ["/", cloneTree(tree[1]), cloneTree(tree[2][2])];
  }

  if (
    tree[0] === "*" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "/" &&
    isOneLeaf(tree[1][1])
  ) {
    return ["/", cloneTree(tree[2]), cloneTree(tree[1][2])];
  }

  return null;
}

function getZeroPowerTransform(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^" && isZeroLeaf(tree[2])) {
    return ["number", "1"];
  }

  return null;
}

function getZeroProdTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  if (isZeroLeaf(tree[1]) || isZeroLeaf(tree[2])) {
    return ["number", "0"];
  }

  return null;
}

function getPromptedZeroPowerTransform() {
  var base = promptForParsedNonZeroBase(
    "Base for a^0:",
    "x",
    "ZeroPower base cannot be blank"
  );

  if (base === null) {
    return null;
  }

  return ["^", cloneTree(base), ["number", "0"]];
}

function getPromptedZeroProdTransform() {
  var base = promptForParsedBase("Value for a in a*0:", "x", "ZeroProd value cannot be blank");

  if (base === null) {
    return null;
  }

  return ["*", cloneTree(base), ["number", "0"]];
}

function promptForZeroPowerBase() {
  return promptForExpression("Base for a^0:", "x");
}

function promptForExpression(message, defaultValue) {
  if (ggbApplet.exists && ggbApplet.exists(TREE_UI_STATE.promptTextName)) {
    return getGeoGebraString(TREE_UI_STATE.promptTextName);
  }
  if (ggbApplet.exists && ggbApplet.exists(TREE_UI_STATE.promptBoxName)) {
    return getGeoGebraString(TREE_UI_STATE.promptBoxName);
  }

  if (typeof prompt === "function") {
    return prompt(message, defaultValue);
  }
  if (typeof window !== "undefined" && typeof window.prompt === "function") {
    return window.prompt(message, defaultValue);
  }

  throw new Error("Prompt is not available in this GeoGebra environment");
}

function getNegPowerTransform(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^" && isNegativeOneLeaf(tree[2])) {
    return ["/", ["number", "1"], cloneTree(tree[1])];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isOneLeaf(tree[1])
  ) {
    return ["^", cloneTree(tree[2]), ["number", "-1"]];
  }

  return null;
}

function getAddInvTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "+") {
    return null;
  }

  if (isNegationOf(tree[2], tree[1]) || isNegationOf(tree[1], tree[2])) {
    return ["number", "0"];
  }

  return null;
}

function getMultInvTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  if (isReciprocalOf(tree[2], tree[1]) || isReciprocalOf(tree[1], tree[2])) {
    return ["number", "1"];
  }

  return null;
}

function getDefSubtrTransform(tree) {
  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  if (tree[0] === "-") {
    return ["+", cloneTree(tree[1]), ["neg", cloneTree(tree[2])]];
  }

  if (
    tree[0] === "+" &&
    isArray(tree[2]) &&
    tree[2].length === 2 &&
    tree[2][0] === "neg"
  ) {
    return ["-", cloneTree(tree[1]), cloneTree(tree[2][1])];
  }

  return null;
}

function getAddPropTransform(tree) {
  return null;
}

function getMultPropTransform(tree) {
  return null;
}

function getSubPropTransform(tree) {
  return null;
}

function getDevPropTransform(tree) {
  return null;
}

function getPromptedAddInvTransform() {
  var base = promptForParsedBase("Value for a in a + -a:", "x", "AddInv value cannot be blank");
  if (base === null) {
    return null;
  }

  return ["+", ["neg", cloneTree(base)], cloneTree(base)];
}

function getPromptedMultInvTransform() {
  var base = promptForParsedNonZeroBase(
    "Value for a in a * (1/a):",
    "x",
    "MultInv value cannot be blank"
  );
  if (base === null) {
    return null;
  }

  return ["*", ["/", ["number", "1"], cloneTree(base)], cloneTree(base)];
}

function getPromptedAddPropTransform(tree) {
  var value = promptForParsedNonZeroBase(
    "Value to add to both sides:",
    "x",
    "Add Prop value cannot be blank"
  );
  if (value === null) {
    return null;
  }

  return [
    "=",
    ["+", cloneTree(tree[1]), cloneTree(value)],
    ["+", cloneTree(tree[2]), cloneTree(value)]
  ];
}

function getPromptedMultPropTransform(tree) {
  var value = promptForParsedNonZeroBase(
    "Value to multiply by both sides:",
    "x",
    "Mult Prop value cannot be blank"
  );
  if (value === null) {
    return null;
  }

  return [
    "=",
    ["*", cloneTree(value), cloneTree(tree[1])],
    ["*", cloneTree(value), cloneTree(tree[2])]
  ];
}

function getPromptedSubPropTransform(tree) {
  var value = promptForParsedNonZeroBase(
    "Value to subtract from both sides:",
    "x",
    "Sub Prop value cannot be blank"
  );
  if (value === null) {
    return null;
  }

  return [
    "=",
    ["-", cloneTree(tree[1]), cloneTree(value)],
    ["-", cloneTree(tree[2]), cloneTree(value)]
  ];
}

function getPromptedDevPropTransform(tree) {
  var value = promptForParsedNonZeroBase(
    "Value to divide both sides by:",
    "x",
    "Dev Prop value cannot be blank"
  );
  if (value === null) {
    return null;
  }

  return [
    "=",
    ["/", cloneTree(tree[1]), cloneTree(value)],
    ["/", cloneTree(tree[2]), cloneTree(value)]
  ];
}

function promptForParsedBase(message, defaultValue, blankErrorMessage) {
  var source = promptForExpression(message, defaultValue);

  if (source === null) {
    return null;
  }

  source = String(source).trim();
  if (source === "") {
    throw new Error(blankErrorMessage);
  }

  return parseExpressionToTree(source);
}

function promptForParsedNonZeroBase(message, defaultValue, blankErrorMessage) {
  var tree = promptForParsedBase(message, defaultValue, blankErrorMessage);

  if (tree === null) {
    return null;
  }

  ensureTreeIsNotZero(tree);
  return tree;
}

function ensureTreeIsNotZero(tree) {
  var numericValue;

  if (isZeroLeaf(tree)) {
    throw new Error("The value cannot be 0.");
  }

  if (isNumberLeaf(tree) && nearlyEqualNumbers(parseFloat(tree[1]), 0)) {
    throw new Error("The value cannot be 0.");
  }

  try {
    numericValue = evaluateArithmeticTree(tree);
  } catch (err) {
    return;
  }

  if (nearlyEqualNumbers(numericValue, 0)) {
    throw new Error("The value cannot be 0.");
  }
}

function isNegationOf(candidate, base) {
  return isArray(candidate) && candidate.length === 2 && candidate[0] === "neg" && treesEqual(candidate[1], base);
}

function isReciprocalOf(candidate, base) {
  return (
    isArray(candidate) &&
    candidate.length === 3 &&
    candidate[0] === "/" &&
    isOneLeaf(candidate[1]) &&
    treesEqual(candidate[2], base)
  );
}

function isZeroLeaf(tree) {
  return isTypedLeaf(tree) && tree[0] === "number" && tree[1] === "0";
}

function isOneLeaf(tree) {
  return isTypedLeaf(tree) && tree[0] === "number" && tree[1] === "1";
}

function isNegativeOneLeaf(tree) {
  return isTypedLeaf(tree) && tree[0] === "number" && tree[1] === "-1";
}

function isNumberLeaf(tree) {
  return isTypedLeaf(tree) && tree[0] === "number" && /^-?(\d+(\.\d*)?|\.\d+)$/.test(tree[1]);
}

function formatComputedNumber(value) {
  var rounded = Math.round(value * 1000000000000) / 1000000000000;
  if (Math.abs(rounded) === 0) {
    rounded = 0;
  }
  return String(rounded);
}

function getDistribLTransform(tree) {
  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  if (
    tree[0] === "*" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "+"
  ) {
    return [
      "+",
      ["*", cloneTree(tree[1]), cloneTree(tree[2][1])],
      ["*", cloneTree(tree[1]), cloneTree(tree[2][2])]
    ];
  }

  if (
    tree[0] === "+" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "*" &&
    tree[2][0] === "*" &&
    treesEqual(tree[1][1], tree[2][1])
  ) {
    return [
      "*",
      cloneTree(tree[1][1]),
      ["+", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getDistribRTransform(tree) {
  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  if (
    tree[0] === "*" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "+"
  ) {
    return [
      "+",
      ["*", cloneTree(tree[1][1]), cloneTree(tree[2])],
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2])]
    ];
  }

  if (
    tree[0] === "+" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "*" &&
    tree[2][0] === "*" &&
    treesEqual(tree[1][2], tree[2][2])
  ) {
    return [
      "*",
      ["+", cloneTree(tree[1][1]), cloneTree(tree[2][1])],
      cloneTree(tree[1][2])
    ];
  }

  return null;
}

function updateDerivedOutputs(tree) {
  var latex = treeToLatex(tree);
  clearErrorMessage();
  clearRedoHistory();
  appendTreeToHistory(tree);
  appendLatexToOutput(latex);
}

function clearRedoHistory() {
  setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, []);
  setRedoButtonVisible(false);
}

function resetOperationHistories() {
  setGeoGebraListValue(TREE_UI_STATE.historyName, []);
  setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, []);
}

function ensureDerivedOutputsInitialized(tree) {
  ensureHistoryInitialized(tree);
  ensureLatexOutputInitialized(treeToLatex(tree));
}

function ensureHistoryInitialized(tree) {
  var history = getOptionalGeoGebraListValue(TREE_UI_STATE.historyName);

  if (!history || history.length === 0) {
    setGeoGebraListValue(TREE_UI_STATE.historyName, [cloneTree(tree)]);
    return;
  }

  if (!treesEqual(history[history.length - 1], tree)) {
    history.push(cloneTree(tree));
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }
}

function appendTreeToHistory(tree) {
  var history = getOptionalGeoGebraListValue(TREE_UI_STATE.historyName) || [];

  if (history.length === 0 || !treesEqual(history[history.length - 1], tree)) {
    history.push(cloneTree(tree));
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }
}

function ensureLatexOutputInitialized(latex) {
  if (TREE_UI_STATE.latexHistory.length === 0) {
    TREE_UI_STATE.latexHistory.push(latex);
    updateLatexOutputText();
    return;
  }

  if (TREE_UI_STATE.latexHistory[TREE_UI_STATE.latexHistory.length - 1] !== latex) {
    TREE_UI_STATE.latexHistory.push(latex);
    updateLatexOutputText();
  }
}

function appendLatexToOutput(latex) {
  if (
    TREE_UI_STATE.latexHistory.length === 0 ||
    TREE_UI_STATE.latexHistory[TREE_UI_STATE.latexHistory.length - 1] !== latex
  ) {
    TREE_UI_STATE.latexHistory.push(latex);
    updateLatexOutputText();
  }
}

function popLatexOutputHistory() {
  if (TREE_UI_STATE.latexHistory.length > 1) {
    TREE_UI_STATE.latexHistory.pop();
  } else if (TREE_UI_STATE.latexHistory.length === 1) {
    TREE_UI_STATE.latexHistory = [];
  }

  updateLatexOutputText();
}

function updateLatexOutputText() {
  var latex = latexHistoryToDisplay(TREE_UI_STATE.latexHistory);
  var name = TREE_UI_STATE.latexOutputName;
  var displayLatex = latex ? "\\displaystyle " + latex : "";
  var pointText = pointReferenceOrCoords(
    TREE_UI_STATE.latexPosName,
    TREE_UI_STATE.latexX,
    TREE_UI_STATE.latexY
  );

  deleteIfExists(name);
  ggbApplet.evalCommand(
    name + ' = Text("' + escapeGeoGebraCommandString(displayLatex) + '", ' + pointText + ', false, true)'
  );

  if (ggbApplet.setLaTeX) {
    ggbApplet.setLaTeX(name, true);
  }
  if (ggbApplet.setCoords && !(ggbApplet.exists && ggbApplet.exists(TREE_UI_STATE.latexPosName))) {
    ggbApplet.setCoords(name, TREE_UI_STATE.latexX, TREE_UI_STATE.latexY);
  }
  if (ggbApplet.setFixed) {
    ggbApplet.setFixed(name, true, false);
  }
  if (ggbApplet.setLabelVisible) {
    ggbApplet.setLabelVisible(name, false);
  }
}

function hideLatexOutput() {
  deleteIfExists(TREE_UI_STATE.latexOutputName);
}

function latexHistoryToDisplay(history) {
  var lines = [];

  for (var i = 0; i < history.length; i++) {
    lines.push("\\rightarrow & " + stripOuterVisualParens(history[i]));
  }

  if (lines.length === 0) {
    return "";
  }

  return "\\begin{array}{ll}" + lines.join("\\\\") + "\\end{array}";
}

function pointReferenceOrCoords(name, fallbackX, fallbackY) {
  if (ggbApplet.exists && ggbApplet.exists(name)) {
    return name;
  }
  return "(" + fallbackX + "," + fallbackY + ")";
}

function getAllObjectNamesSafe() {
  if (ggbApplet.getAllObjectNames) {
    return ggbApplet.getAllObjectNames();
  }
  return [];
}

function findNewObjectNames(beforeNames, afterNames) {
  var seen = {};
  var out = [];
  var i;

  for (i = 0; i < beforeNames.length; i++) {
    seen[String(beforeNames[i])] = true;
  }

  for (i = 0; i < afterNames.length; i++) {
    if (!seen[String(afterNames[i])]) {
      out.push(String(afterNames[i]));
    }
  }

  return out;
}

function clearTreeDrawing(prefix) {
  var names = getAllObjectNamesSafe();

  for (var i = 0; i < names.length; i++) {
    if (String(names[i]).indexOf(prefix + "_") === 0) {
      ggbApplet.deleteObject(names[i]);
    }
  }

  deleteIfExists(prefix + "_error");
}

function deleteIfExists(name) {
  if (ggbApplet.exists && ggbApplet.exists(name)) {
    ggbApplet.deleteObject(name);
  }
}

function hideGeneratedLabel(name) {
  if (ggbApplet.setLabelVisible) {
    ggbApplet.setLabelVisible(name, false);
  }
  if (ggbApplet.setCaption) {
    if (String(name).indexOf("_B") === -1) {
      ggbApplet.setCaption(name, "");
    }
  }
  if (ggbApplet.setLabelStyle) {
    ggbApplet.setLabelStyle(name, 0);
  }
}
