var TREE_UI_STATE = {
  treeName: "operationtree",
  subtreeName: "subtree",
  locationName: "treelocation",
  prefix: "Tree",
  buttonName: "Commute",
  assocButtonName: "Assoc",
  distribLButtonName: "DistribL",
  distribRButtonName: "DistribR",
  addIdButtonName: "AddId",
  multIdButtonName: "MultId",
  onePowerButtonName: "OnePower",
  opposButtonName: "Oppos",
  undoButtonName: "undo",
  redoButtonName: "Redo",
  firstListButtonName: "FirstList",
  lastListButtonName: "LastList",
  computeButtonName: "Comp",
  decompButtonName: "Decomp",
  recipButtonName: "Recip",
  divOneButtonName: "DivOne",
  inverseProdButtonName: "inverseprod",
  cleanUpButtonName: "CleanUp",
  arrangeTermButtonName: "ArrangeTerm",
  condenseTermButtonName: "CondenseTerm",
  reduceTermButtonName: "ReduceTerm",
  arrangeSumButtonName: "ArrangeSum",
  condenseSumButtonName: "CondenseSum",
  reduceSumButtonName: "ReduceSum",
  simplifyButtonName: "Simplify",
  invInvButtonName: "InvInv",
  multRatioButtonName: "MultRatio",
  addRatioButtonName: "AddRatio",
  subRatioButtonName: "SubRatio",
  divRatioButtonName: "DivRatio",
  divPowersButtonName: "DivPowers",
  powerOppButtonName: "PowerOpp",
  zeroPowerButtonName: "ZeroPower",
  zeroProdButtonName: "ZeroProd",
  negPowerButtonName: "NegPower",
  addInvButtonName: "AddInv",
  multInvButtonName: "MultInv",
  defSubtrButtonName: "DefSubtr",
  prodPowersButtonName: "ProdPowers",
  powerPowersButtonName: "PowerPowers",
  powerProdButtonName: "PowerProd",
  addPropButtonName: "AddProp",
  multPropButtonName: "MultProp",
  subPropButtonName: "SubProp",
  devPropButtonName: "DevProp",
  buttonPosName: "ButtonPos",
  inputTextName: "initialexpression",
  inputBoxName: "ExpressionInput",
  promptTextName: "prompt",
  promptCaptionName: "PromptCaption",
  promptBoxName: "promptbox",
  promptButtonName: "doprompt",
  pendingPromptAction: "",
  implicitName: "Implicit",
  verboseName: "Verbose",
  visLevelName: "VisLevel",
  showErrorFlagName: "ShowError",
  showPromptErrorFlagName: "ShowPromptError",
  showPromptFlagName: "ShowPrompt",
  basicButtonListName: "BasicButtons",
  advancedButtonListName: "AdvancedButtons",
  basicButtonVisibleListName: "BasicButtonVisible",
  basicButtonOffsetListName: "BasicButtonOffsets",
  advancedButtonVisibleListName: "AdvancedButtonVisible",
  advancedButtonOffsetListName: "AdvancedButtonOffsets",
  errorMessageName: "ErrorMessage",
  promptErrorMessageName: "ErrorPromptMessage",
  promptErrorMessageAliasName: "PromptErrorMessage",
  latexOutputName: "latexoutput",
  historyName: "operationlist",
  redoHistoryName: "redolist",
  restrictionHistoryName: "restrictionhistory",
  redoRestrictionHistoryName: "redorestrictionhistory",
  restrictionListName: "restrictionlist",
  restrictionTextName: "RestrictionText",
  restrictionViolationName: "RestrictionViolation",
  restrictionViolationTextName: "RestrictionViolationText",
  restrictionViolationNodeName: "RestrictionViolationNode",
  cachedTree: null,
  cachedSubtree: null,
  cachedHistory: null,
  cachedRedoHistory: null,
  cachedRestrictionHistory: null,
  cachedRedoRestrictionHistory: null,
  cachedRestrictionList: null,
  productFlattenCache: null,
  addFlattenCache: null,
  objectVisibleCache: null,
  objectCoordsCache: null,
  objectFixedCache: null,
  objectBgColorCache: null,
  objectTextCache: null,
  objectDefinitionCache: null,
  renderedTreeMeta: null,
  renderedNodeBoxByPath: null,
  renderedBoxAuxObjects: null,
  selectedBoxName: "",
  redoAvailable: false,
  latexHistory: [],
  treePosName: "TreePos",
  latexPosName: "LatexPos",
  initTreePosName: "InitTreePos",
  initLatexPosName: "InitLatexPos",
  rootX: -5,
  rootY: -8,
  latexX: 25,
  latexY: 75,
  suppressNextCanvasClick: false,
  lastNonEmptyTreePath: ""
};

if (typeof window !== "undefined") {
  window.TREE_UI_STATE = TREE_UI_STATE;
}
if (typeof globalThis !== "undefined") {
  globalThis.TREE_UI_STATE = TREE_UI_STATE;
}

function InitializeOperationTreeUI() {
  resetTreeRenderingTracking();
  clearTreeDrawing(TREE_UI_STATE.prefix);
  initializeButtonMetadataLists();
  ensureInitialExpressionInput();
  ensureGlobalTreeClickListener();
  HandleInitialExpressionUpdate();
}

function ParseButtonAction() {
  clearAllErrorMessages();
  resetTraversalCaches();
  initializeButtonMetadataLists();
  TREE_UI_STATE.latexHistory = [];
  resetOperationHistories();
  resetUiAnchorPositions();
  resetSelectedSubtree();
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
    setGeoGebraListValue(name2, tree);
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

function ArrangeTerm(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var arranged = buildArrangedTermTree(tree);
    setGeoGebraListValue(name2, arranged);
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function CondenseTerm(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var condensed = getCondenseTermTransform(tree);
    setGeoGebraListValue(name2, condensed || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function ReduceTerm(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var reduced = getReduceTermTransform(tree);
    setGeoGebraListValue(name2, reduced || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function ArrangeSum(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var arranged = getArrangeSumTransform(tree);
    setGeoGebraListValue(name2, arranged || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function CondenseSum(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var condensed = getCondenseSumTransform(tree);
    setGeoGebraListValue(name2, condensed || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function ReduceSum(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var reduced = getReduceSumTransform(tree);
    setGeoGebraListValue(name2, reduced || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function CleanUp(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var cleaned = getCleanUpTransform(tree);
    setGeoGebraListValue(name2, cleaned || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function Simplify(name1, name2) {
  try {
    clearErrorMessage();
    var tree = getGeoGebraListValue(name1);
    var simplified = getSimplifyTransform(tree);
    setGeoGebraListValue(name2, simplified || cloneTree(tree));
    return true;
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
    return false;
  }
}

function DrawListTree(name1, name2) {
  try {
    var tree = getGeoGebraListValue(name1);
    var prefix = name2 || "Tree";
    var previousPrefix = TREE_UI_STATE.prefix;
    var layout;
    var renderedEdgeCount;
    TREE_UI_STATE.treeName = name1;
    TREE_UI_STATE.prefix = prefix;
    if (previousPrefix && previousPrefix !== prefix) {
      clearTreeDrawing(previousPrefix);
    }
    if (shouldColdStartClearTree(prefix)) {
      clearTreeDrawing(prefix);
    }

    layout = buildTreeLayout(tree);
    renderedEdgeCount = renderTreeLayout(layout, prefix);
    trimRenderedTreeObjects(prefix, layout.nodes.length, renderedEdgeCount);
    TREE_UI_STATE.renderedTreeMeta = {
      prefix: prefix,
      nodeCount: layout.nodes.length,
      edgeCount: renderedEdgeCount
    };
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
    setGeoGebraListValue(name2, subtree);
  } catch (err) {
    reportError(err);
    var errorTree = ["error", [safeErrorMessage(err)]];
    setGeoGebraListValue(name2, errorTree);
  }
}

function GetCaptionOfSubtree(name1, name2, name3, name4) {
  try {
    var tree = getGeoGebraListValue(name1);
    var path = decodeStoredTreePath(getGeoGebraString(name2));
    var subtree = getSubtreeByPath(tree, path);

    setGeoGebraListValue(name3, subtree);

    if (name4) {
      ggbApplet.evalCommand(name4 + ' = ""');
    }
  } catch (err) {
    reportError(err);
    var errorTree = ["error", [safeErrorMessage(err)]];
    setGeoGebraListValue(name3, errorTree);

    if (name4) {
      ggbApplet.evalCommand(
        name4 + ' = "' + escapeGeoGebraCommandString(safeErrorMessage(err)) + '"'
      );
    }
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
  if (
    TREE_UI_STATE.promptErrorMessageAliasName &&
    TREE_UI_STATE.promptErrorMessageAliasName !== TREE_UI_STATE.promptErrorMessageName &&
    typeof ggbApplet !== "undefined"
  ) {
    setGeoGebraTextValue(TREE_UI_STATE.promptErrorMessageAliasName, message);
  }
}

function clearAllErrorMessages() {
  clearErrorMessage();
  clearPromptErrorMessage();
}

function setNamedErrorMessage(name, message) {
  var visible = String(message) !== "";
  var flagName =
    name === TREE_UI_STATE.promptErrorMessageName
      ? TREE_UI_STATE.showPromptErrorFlagName
      : TREE_UI_STATE.showErrorFlagName;

  if (typeof ggbApplet === "undefined") {
    return;
  }

  setGeoGebraTextValue(name, message);
  setGeoGebraBooleanValue(flagName, visible);
}

function setGeoGebraTextValue(name, value) {
  var text = String(value);
  var exists;

  ensureUiObjectCaches();
  exists = !ggbApplet.exists || ggbApplet.exists(name);
  if (TREE_UI_STATE.objectTextCache[name] === text && exists) {
    return;
  }

  if (ggbApplet.setTextValue) {
    if (!exists) {
      ggbApplet.evalCommand(name + ' = ""');
    }
    ggbApplet.setTextValue(name, text);
    TREE_UI_STATE.objectTextCache[name] = text;
    return;
  }

  ggbApplet.evalCommand(name + ' = "' + escapeGeoGebraCommandString(text) + '"');
  TREE_UI_STATE.objectTextCache[name] = text;
}

function setGeoGebraBooleanValue(name, value) {
  var boolValue = !!value;

  if (ggbApplet.setValue) {
    if (ggbApplet.exists && !ggbApplet.exists(name)) {
      ggbApplet.evalCommand(name + " = " + (boolValue ? "true" : "false"));
      return;
    }
    ggbApplet.setValue(name, boolValue ? 1 : 0);
    return;
  }

  ggbApplet.evalCommand(name + " = " + (boolValue ? "true" : "false"));
}

function getSpecialListCacheKey(name) {
  if (name === TREE_UI_STATE.treeName) {
    return "cachedTree";
  }
  if (name === TREE_UI_STATE.subtreeName) {
    return "cachedSubtree";
  }
  if (name === TREE_UI_STATE.historyName) {
    return "cachedHistory";
  }
  if (name === TREE_UI_STATE.redoHistoryName) {
    return "cachedRedoHistory";
  }
  if (name === TREE_UI_STATE.restrictionHistoryName) {
    return "cachedRestrictionHistory";
  }
  if (name === TREE_UI_STATE.redoRestrictionHistoryName) {
    return "cachedRedoRestrictionHistory";
  }
  if (name === TREE_UI_STATE.restrictionListName) {
    return "cachedRestrictionList";
  }
  return "";
}

function resetTraversalCaches() {
  TREE_UI_STATE.productFlattenCache = Object.create(null);
  TREE_UI_STATE.addFlattenCache = Object.create(null);
  TREE_UI_STATE.layoutCache = Object.create(null);
}

function resetUiObjectCaches() {
  TREE_UI_STATE.objectVisibleCache = Object.create(null);
  TREE_UI_STATE.objectCoordsCache = Object.create(null);
  TREE_UI_STATE.objectFixedCache = Object.create(null);
  TREE_UI_STATE.objectBgColorCache = Object.create(null);
  TREE_UI_STATE.objectTextCache = Object.create(null);
  TREE_UI_STATE.objectDefinitionCache = Object.create(null);
  if (!TREE_UI_STATE.renderedBoxAuxObjects) {
    TREE_UI_STATE.renderedBoxAuxObjects = Object.create(null);
  }
}

function ensureUiObjectCaches() {
  if (!TREE_UI_STATE.objectVisibleCache) {
    resetUiObjectCaches();
  }
}

function forgetUiObjectCache(name) {
  ensureUiObjectCaches();
  delete TREE_UI_STATE.objectVisibleCache[name];
  delete TREE_UI_STATE.objectCoordsCache[name];
  delete TREE_UI_STATE.objectFixedCache[name];
  delete TREE_UI_STATE.objectBgColorCache[name];
  delete TREE_UI_STATE.objectTextCache[name];
  delete TREE_UI_STATE.objectDefinitionCache[name];
}

function getTrackedBoxAuxObjects(boxName) {
  if (!TREE_UI_STATE.renderedBoxAuxObjects) {
    TREE_UI_STATE.renderedBoxAuxObjects = Object.create(null);
  }
  return TREE_UI_STATE.renderedBoxAuxObjects[boxName] || [];
}

function setTrackedBoxAuxObjects(boxName, objectNames) {
  if (!TREE_UI_STATE.renderedBoxAuxObjects) {
    TREE_UI_STATE.renderedBoxAuxObjects = Object.create(null);
  }
  TREE_UI_STATE.renderedBoxAuxObjects[boxName] = objectNames.slice(0);
}

function clearTrackedBoxAuxObjects(boxName) {
  if (TREE_UI_STATE.renderedBoxAuxObjects) {
    delete TREE_UI_STATE.renderedBoxAuxObjects[boxName];
  }
}

function cleanupTrackedBoxAuxObjects(boxName) {
  var auxNames = getTrackedBoxAuxObjects(boxName);
  var i;

  for (i = 0; i < auxNames.length; i++) {
    deleteIfExists(auxNames[i]);
    forgetUiObjectCache(auxNames[i]);
  }
  clearTrackedBoxAuxObjects(boxName);
}

function setObjectVisibleCached(name, visible) {
  ensureUiObjectCaches();
  if (!buttonExists(name) || !ggbApplet.setVisible) {
    return;
  }
  if (TREE_UI_STATE.objectVisibleCache[name] === !!visible) {
    return;
  }
  ggbApplet.setVisible(name, visible);
  TREE_UI_STATE.objectVisibleCache[name] = !!visible;
}

function setObjectCoordsCached(name, x, y) {
  var key;
  ensureUiObjectCaches();
  if (!buttonExists(name) || !ggbApplet.setCoords) {
    return;
  }
  key = String(roundCoord(x)) + "," + String(roundCoord(y));
  if (TREE_UI_STATE.objectCoordsCache[name] === key) {
    return;
  }
  ggbApplet.setCoords(name, x, y);
  TREE_UI_STATE.objectCoordsCache[name] = key;
}

function setObjectFixedCached(name, fixed, selectionAllowed) {
  var key;
  ensureUiObjectCaches();
  if (!buttonExists(name) || !ggbApplet.setFixed) {
    return;
  }
  key = (fixed ? "1" : "0") + "|" + (selectionAllowed ? "1" : "0");
  if (TREE_UI_STATE.objectFixedCache[name] === key) {
    return;
  }
  ggbApplet.setFixed(name, fixed, selectionAllowed);
  TREE_UI_STATE.objectFixedCache[name] = key;
}

function setObjectBgColorCached(name, r, g, b) {
  var key;
  ensureUiObjectCaches();
  if (!buttonExists(name) || !ggbApplet.setBgColor) {
    return;
  }
  key = String(r) + "," + String(g) + "," + String(b);
  if (TREE_UI_STATE.objectBgColorCache[name] === key) {
    return;
  }
  ggbApplet.setBgColor(name, r, g, b);
  TREE_UI_STATE.objectBgColorCache[name] = key;
}

function setObjectDefinitionCached(name, command) {
  ensureUiObjectCaches();
  if (TREE_UI_STATE.objectDefinitionCache[name] === command && buttonExists(name)) {
    return false;
  }
  ggbApplet.evalCommand(command);
  TREE_UI_STATE.objectDefinitionCache[name] = command;
  return true;
}

function getTraversalCache(cacheName) {
  if (!TREE_UI_STATE[cacheName]) {
    TREE_UI_STATE[cacheName] = Object.create(null);
  }
  return TREE_UI_STATE[cacheName];
}

function setCachedListValue(name, value) {
  var key = getSpecialListCacheKey(name);
  if (key) {
    TREE_UI_STATE[key] = cloneTree(value);
  }
}

function getCachedListValue(name) {
  var key = getSpecialListCacheKey(name);
  if (key && TREE_UI_STATE[key] !== null) {
    return cloneTree(TREE_UI_STATE[key]);
  }
  return null;
}

function setGeoGebraListValue(name, value) {
  var cached = getCachedListValue(name);

  if (cached !== null && treesEqual(cached, value)) {
    return;
  }
  setCachedListValue(name, value);
  ggbApplet.evalCommand(name + " = " + jsTreeToGeoGebraList(value));
}

function PointToScreenPixels(name1, name2) {
  try {
    if (ggbApplet.exists && !ggbApplet.exists(name1)) {
      throw new Error("Point '" + name1 + "' does not exist");
    }
    if (!ggbApplet.toScreenCoordX || !ggbApplet.toScreenCoordY) {
      throw new Error("Screen coordinate conversion is not available");
    }

    var x = getPointX(name1, null);
    var y = getPointY(name1, null);

    if (!isFiniteNumber(x) || !isFiniteNumber(y)) {
      throw new Error("Point '" + name1 + "' does not have valid coordinates");
    }

    setGeoGebraListValue(name2, [
      makeNumberNode(Math.round(ggbApplet.toScreenCoordX(x)), 1),
      makeNumberNode(Math.round(ggbApplet.toScreenCoordY(y)), 1)
    ]);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(name2, []);
  }
}

function getOptionalGeoGebraListValue(name) {
  var cached = getCachedListValue(name);
  if (cached !== null) {
    return cached;
  }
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
  var cached = getCachedListValue(name);
  var text = String(ggbApplet.getValueString(name)).trim();
  var prefix = new RegExp("^\\s*" + escapeRegExp(name) + "\\s*=\\s*");
  var parsed;

  if (cached !== null) {
    return cached;
  }

  text = text.replace(prefix, "").trim();
  parsed = parseGeoGebraListText(text);
  setCachedListValue(name, parsed);
  return parsed;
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

  function parseLogicalOr() {
    var left = parseLogicalAnd();
    while (isLogicalKeywordToken(peek(), "or")) {
      consume("identifier");
      left = ["OR", left, parseLogicalAnd()];
    }
    return left;
  }

  function parseLogicalAnd() {
    var left = parseLogicalNot();
    while (isLogicalKeywordToken(peek(), "and")) {
      consume("identifier");
      left = ["AND", left, parseLogicalNot()];
    }
    return left;
  }

  function parseLogicalNot() {
    if (isLogicalKeywordToken(peek(), "not")) {
      consume("identifier");
      return ["NOT", parseLogicalNot()];
    }
    return parseRelation();
  }

  function parseRelation() {
    var left = parseAddSub();
    while (peek() && peek().type === "op" && isRelationalOperator(peek().value)) {
      left = [consume("op").value, left, parseAddSub()];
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
        return makeNumberNode(-numberNodeNumerator(value), numberNodeDenominator(value));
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
      return parseNumberTokenValue(t.value);
    }

    if (t.type === "identifier") {
      consume("identifier");
      var name = normalizeConstantName(t.value);

      if (peek() && peek().type === "lparen") {
        consume("lparen");
        var args = [];

        if (!(peek() && peek().type === "rparen")) {
          args.push(parseLogicalOr());
          while (peek() && peek().type === "comma") {
            consume("comma");
            args.push(parseLogicalOr());
          }
        }

        consume("rparen");
        return makeFunctionNode(name, args);
      }

      if (isConstantName(name)) {
        return ["const", name];
      }

      return ["variable", name];
    }

    if (t.type === "lparen") {
      consume("lparen");
      var inside = parseLogicalOr();
      consume("rparen");
      return inside;
    }

    throw new Error("Unexpected symbol '" + t.value + "'");
  }

  if (tokens.length === 0) {
    throw new Error("Input is empty");
  }

  var result = parseLogicalOr();
  if (pos !== tokens.length) {
    if (canStartImplicitFactor(tokens[pos])) {
      throw new Error("Use '*' for multiplication.");
    }
    throw new Error("Unexpected symbol '" + tokens[pos].value + "'");
  }
  validateDefinedArithmeticSubtrees(result);
  validateDefinedLogicalSubtrees(result);
  return result;
}

function canStartImplicitFactor(token) {
  return token && (token.type === "number" || token.type === "identifier" || token.type === "lparen");
}

function isLogicalKeywordToken(token, keyword) {
  return token && token.type === "identifier" && String(token.value).toLowerCase() === keyword;
}

function isRelationalOperator(op) {
  return op === "=" || op === "!=" || op === "≠" || op === "<" || op === ">" || op === "<=" || op === ">=" || op === "≤" || op === "≥";
}

function normalizeConstantName(name) {
  if (name === "\u03C0" || String(name).toLowerCase() === "pi") {
    return "\u03C0";
  }
  return String(name);
}

function isConstantName(name) {
  return name === "\u03C0" || name === "e" || name === "i";
}

function parseNumberTokenValue(value) {
  var parts = String(value).split("/");
  var numerator;
  var denominator;

  if (parts.length === 1) {
    numerator = parseInt(parts[0], 10);
    return makeNumberNode(numerator, 1);
  }

  numerator = parseInt(parts[0], 10);
  denominator = parseInt(parts[1], 10);
  return makeNumberNode(numerator, denominator);
}

function validateDefinedArithmeticSubtrees(tree) {
  var i;

  if (!isArray(tree) || tree.length === 0) {
    return;
  }

  if (isTypedLeaf(tree)) {
    return;
  }

  for (i = 1; i < tree.length; i++) {
    validateDefinedArithmeticSubtrees(tree[i]);
  }
}

function validateDefinedLogicalSubtrees(tree) {
  var i;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return;
  }

  for (i = 1; i < tree.length; i++) {
    validateDefinedLogicalSubtrees(tree[i]);
  }

  if (tree[0] === "NOT") {
    if (tree.length !== 2) {
      throw new Error("NOT needs 1 argument.");
    }
    if (!isLogicalStatementTree(tree[1])) {
      throw new Error("NOT requires a logical statement.");
    }
    return;
  }

  if (tree[0] === "AND" || tree[0] === "OR") {
    if (tree.length !== 3) {
      throw new Error(tree[0] + " needs 2 arguments.");
    }
    if (!isLogicalStatementTree(tree[1]) || !isLogicalStatementTree(tree[2])) {
      throw new Error(tree[0] + " requires logical statements.");
    }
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

function isLogicalOperatorTree(tree) {
  return (
    isArray(tree) &&
    ((tree.length === 2 && tree[0] === "NOT") ||
      (tree.length === 3 && (tree[0] === "AND" || tree[0] === "OR")))
  );
}

function isRelationalTree(tree) {
  return isArray(tree) && tree.length === 3 && isRelationalOperator(tree[0]);
}

function isLogicalAtomTree(tree) {
  return (
    isArray(tree) &&
    tree.length === 2 &&
    (tree[0] === "variable" || tree[0] === "const") &&
    typeof tree[1] === "string"
  );
}

function isLogicalStatementTree(tree) {
  if (isLogicalAtomTree(tree)) {
    return true;
  }
  if (isRelationalTree(tree)) {
    return true;
  }
  if (isLogicalOperatorTree(tree)) {
    return true;
  }
  return false;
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

function ensureNoInvalidZeroPowerBase(baseTree, exponentTree) {
  if (!isExactlyZeroExpression(baseTree)) {
    return;
  }

  if (isNonPositiveExpression(exponentTree)) {
    throw new Error("Base can't be 0");
  }
}

function isNonPositiveExpression(tree) {
  var value = getExactExpressionValue(tree);
  return value !== null && value <= 0;
}

function isExactlyZeroExpression(tree) {
  return getExactExpressionValue(tree) === 0;
}

function getExactExpressionValue(tree) {
  var left;
  var right;
  var result;

  if (isNumberLeaf(tree)) {
    result = numberNodeNumerator(tree) / numberNodeDenominator(tree);
    return isFiniteNumber(result) ? result : null;
  }

  if (isConstantLeaf(tree, "e")) {
    return Math.E;
  }

  if (isConstantLeaf(tree, "\u03C0")) {
    return Math.PI;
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
  return getBooleanFlagByNames([TREE_UI_STATE.implicitName, String(TREE_UI_STATE.implicitName).toLowerCase()]);
}

function getVerboseModeFlag() {
  return getBooleanFlagByNames([TREE_UI_STATE.verboseName, String(TREE_UI_STATE.verboseName).toLowerCase()]);
}

function getAdvancedVisibilityLevel() {
  return getNumericValueByNames(
    [TREE_UI_STATE.visLevelName, String(TREE_UI_STATE.visLevelName).toLowerCase()],
    Infinity
  );
}

function getBooleanFlagByNames(names) {
  var i;

  if (typeof ggbApplet === "undefined") {
    return false;
  }

  for (i = 0; i < names.length; i++) {
    if (!names[i]) {
      continue;
    }
    if (readBooleanFlagValue(names[i])) {
      return true;
    }
  }

  return false;
}

function readBooleanFlagValue(name) {
  var valueString = "";

  if (ggbApplet.exists && !ggbApplet.exists(name)) {
    return false;
  }

  try {
    if (ggbApplet.getValue) {
      if (!!ggbApplet.getValue(name)) {
        return true;
      }
    }
  } catch (err1) {
  }

  try {
    valueString = String(ggbApplet.getValueString(name));
    if (/true/i.test(valueString)) {
      return true;
    }
    if (/=\s*true/i.test(valueString)) {
      return true;
    }
    if (/^\s*1(\.0+)?\s*$/.test(valueString)) {
      return true;
    }
  } catch (err2) {
  }

  return false;
}

function getNumericValueByNames(names, fallback) {
  var i;
  var value;

  if (typeof ggbApplet === "undefined") {
    return fallback;
  }

  for (i = 0; i < names.length; i++) {
    if (!names[i]) {
      continue;
    }
    value = readNumericValue(names[i]);
    if (value !== null) {
      return value;
    }
  }

  return fallback;
}

function readNumericValue(name) {
  var value;
  var valueString;
  var match;

  if (ggbApplet.exists && !ggbApplet.exists(name)) {
    return null;
  }

  try {
    if (ggbApplet.getValue) {
      value = ggbApplet.getValue(name);
      if (isFiniteNumber(value)) {
        return value;
      }
    }
  } catch (err1) {
  }

  try {
    valueString = String(ggbApplet.getValueString(name));
    match = valueString.match(/-?\d+(?:\.\d+)?/);
    if (match) {
      value = parseFloat(match[0]);
      if (isFiniteNumber(value)) {
        return value;
      }
    }
  } catch (err2) {
  }

  return null;
}

function makeFunctionNode(name, args) {
  var lower = name.toLowerCase();

  if (lower === "sqrt") {
    if (args.length !== 1) throw new Error("sqrt needs 1 argument");
    return ["root", args[0], makeNumberNode(2, 1)];
  }

  if (lower === "root") {
    if (args.length === 1) return ["root", args[0], makeNumberNode(2, 1)];
    if (args.length === 2) return ["root", args[0], args[1]];
    throw new Error("root(value) or root(value,base) expected");
  }

  if (lower === "nthroot" || lower === "nroot") {
    if (args.length !== 2) throw new Error("nroot(value,base) needs 2 arguments");
    return ["root", args[0], args[1]];
  }

  if (lower === "log") {
    if (args.length === 1) return ["log", args[0], makeNumberNode(10, 1)];
    if (args.length === 2) return ["log", args[0], args[1]];
    throw new Error("log(value) or log(value,base) expected");
  }

  if (lower === "ln") {
    if (args.length !== 1) throw new Error("ln needs 1 argument");
    return ["log", args[0], ["const", "e"]];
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

    if (/[0-9]/.test(c)) {
      var start = i;
      var slashIndex;
      var denominatorStart;
      while (i < input.length && /[0-9]/.test(input.charAt(i))) {
        i++;
      }

      slashIndex = i;
      if (i < input.length && input.charAt(i) === "/" && i + 1 < input.length && /[0-9]/.test(input.charAt(i + 1))) {
        denominatorStart = i + 1;
        i = denominatorStart;
        while (i < input.length && /[0-9]/.test(input.charAt(i))) {
          i++;
        }
        if (i < input.length && input.charAt(i) === "^") {
          i = slashIndex;
        }
      }
      tokens.push({ type: "number", value: input.slice(start, i) });
      continue;
    }

    if (/[A-Za-z_]/.test(c) || c === "\u03C0") {
      var startId = i;
      i++;
      while (i < input.length && /[A-Za-z0-9_]/.test(input.charAt(i))) i++;
      tokens.push({ type: "identifier", value: input.slice(startId, i) });
      continue;
    }

    if (c === "!" && i + 1 < input.length && input.charAt(i + 1) === "=") {
      tokens.push({ type: "op", value: "!=" });
      i += 2;
      continue;
    }

    if (c === "<" || c === ">") {
      if (i + 1 < input.length && input.charAt(i + 1) === "=") {
        tokens.push({ type: "op", value: c + "=" });
        i += 2;
        continue;
      }
      tokens.push({ type: "op", value: c });
      i++;
      continue;
    }

    if (c === "≠" || c === "≤" || c === "≥") {
      tokens.push({ type: "op", value: c });
      i++;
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
  return (
    isArray(node) &&
    node.length === 3 &&
    node[0] === "number" &&
    isIntegerValue(node[1]) &&
    isIntegerValue(node[2]) &&
    node[2] > 0
  );
}

function jsTreeToGeoGebraList(node) {
  if (typeof node === "string") {
    return "{\"" + escapeGeoGebraString(node) + "\"}";
  }
  if (typeof node === "number") {
    return String(node);
  }

  var parts = [];
  for (var i = 0; i < node.length; i++) {
    if (typeof node[i] === "string") {
      parts.push("\"" + escapeGeoGebraString(node[i]) + "\"");
    } else if (typeof node[i] === "number") {
      parts.push(String(node[i]));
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

    if (text.charAt(i) === "-" || /[0-9]/.test(text.charAt(i))) {
      return parseNumberToken();
    }

    throw new Error("Expected '{', string, or number at position " + i);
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

  function parseNumberToken() {
    var start = i;
    var dotCount = 0;

    if (text.charAt(i) === "-") {
      i++;
    }

    if (!(i < text.length && /[0-9]/.test(text.charAt(i)))) {
      throw new Error("Expected number at position " + start);
    }

    while (i < text.length && /[0-9.]/.test(text.charAt(i))) {
      if (text.charAt(i) === ".") {
        dotCount++;
      }
      i++;
    }

    if (dotCount > 1) {
      throw new Error("Invalid number at position " + start);
    }

    return parseFloat(text.slice(start, i));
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

function replaceNodeChild(tree, index, newChild) {
  var out;

  if (!isArray(tree) || index < 1 || index >= tree.length) {
    throw new Error("Child index is out of range");
  }

  out = tree.slice(0);
  out[index] = newChild;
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

function treesEqual(a, b) {
  var i;

  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) {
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
    return isTypedNumberLeaf(node) ? latexLeaf(node) : latexLeaf(node[1]);
  }

  if (node.length === 0 || typeof node[0] !== "string") {
    throw new Error("Malformed node");
  }

  var op = node[0];

  if (op === "error") {
    return "\\text{error}";
  }

  if (isRelationalOperator(op) && node.length === 3) {
    return (
      "\\left(" +
      treeToLatexAlwaysParen(node[1]) +
      latexForRelationalOperator(op) +
      treeToLatexAlwaysParen(node[2]) +
      "\\right)"
    );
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
    return "\\left(\\frac{" + stripOuterVisualParens(treeToLatexAlwaysParen(node[1])) + "}{" + stripOuterVisualParens(treeToLatexAlwaysParen(node[2])) + "}\\right)";
  }

  if (op === "^" && node.length === 3) {
    return latexForPowerBase(node[1]) + "^{" + stripOuterVisualParens(treeToLatexAlwaysParen(node[2])) + "}";
  }

  if (op === "neg" && node.length === 2) {
    return "\\left(-" + treeToLatexAlwaysParen(node[1]) + "\\right)";
  }

  if (op === "NOT" && node.length === 2) {
    return "\\left(\\neg " + treeToLatexAlwaysParen(node[1]) + "\\right)";
  }

  if (op === "AND" && node.length === 3) {
    return "\\left(" + treeToLatexAlwaysParen(node[1]) + " \\wedge " + treeToLatexAlwaysParen(node[2]) + "\\right)";
  }

  if (op === "OR" && node.length === 3) {
    return "\\left(" + treeToLatexAlwaysParen(node[1]) + " \\vee " + treeToLatexAlwaysParen(node[2]) + "\\right)";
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
  if (isTypedNumberLeaf(node)) {
    return numberNodeDenominator(node) === 1 && numberNodeNumerator(node) === parseInt(value, 10);
  }
  return isArray(node) && node.length === 2 && (node[0] === "variable" || node[0] === "const") && node[1] === value;
}

function latexForRelationalOperator(op) {
  if (op === "!=" || op === "≠") {
    return "\\neq ";
  }
  if (op === "<=" || op === "≤") {
    return "\\le ";
  }
  if (op === ">=" || op === "≥") {
    return "\\ge ";
  }
  return op;
}

function isTypedLeaf(node) {
  return (
    isArray(node) &&
    ((node.length === 2 && (node[0] === "variable" || node[0] === "const") && typeof node[1] === "string") ||
      isTypedNumberLeaf(node))
  );
}

function latexLeaf(nodeOrString) {
  var s = nodeOrString;

  if (isTypedNumberLeaf(nodeOrString)) {
    return formatNumberNode(nodeOrString);
  }

  if (/^-?[0-9]+$/.test(s)) return s;
  if (s === "\u03C0" || s === "e" || s === "i") return s;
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

function latexForPowerBase(node) {
  var text = treeToLatexAlwaysParen(node);

  if (isTypedNumberLeaf(node)) {
    if (numberNodeDenominator(node) !== 1) {
      return "\\left(" + stripOuterVisualParens(text) + "\\right)";
    }
    return stripOuterVisualParens(text);
  }

  if (isArray(node) && node.length === 2 && node[0] === "variable") {
    return stripOuterVisualParens(text);
  }

  if (isArray(node) && node.length > 0) {
    return "\\left(" + stripOuterVisualParens(text) + "\\right)";
  }

  return stripOuterVisualParens(text);
}

function isArray(x) {
  return Object.prototype.toString.call(x) === "[object Array]";
}

function countTreeNodes(tree) {
  var count = 1;
  var i;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return 1;
  }

  for (i = 1; i < tree.length; i++) {
    count += countTreeNodes(tree[i]);
  }

  return count;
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
  var cache = getTraversalCache("layoutCache");
  var cacheKey = jsTreeToGeoGebraList(tree);
  var state = {
    nextLeafX: 0,
    nodes: [],
    edges: []
  };

  if (cache[cacheKey]) {
    return cache[cacheKey];
  }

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
  cache[cacheKey] = state;
  return state;
}

function nodeLabel(node) {
  if (!isArray(node) || node.length === 0) {
    throw new Error("Malformed tree node");
  }
  if (isTypedLeaf(node)) {
    return isTypedNumberLeaf(node) ? formatNumberNode(node) : node[1];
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

function buildRenderedEdgeSpecs(layout) {
  var childrenByParent = Object.create(null);
  var specs = [];
  var i;
  var parentId;
  var childId;
  var childIds;

  for (i = 0; i < layout.edges.length; i++) {
    parentId = layout.edges[i][0];
    childId = layout.edges[i][1];
    if (!childrenByParent[parentId]) {
      childrenByParent[parentId] = [];
    }
    childrenByParent[parentId].push(childId);
  }

  for (i = 0; i < layout.nodes.length; i++) {
    childIds = childrenByParent[layout.nodes[i].id];
    if (!childIds || childIds.length === 0) {
      continue;
    }
    specs.push({
      parentId: layout.nodes[i].id,
      childIds: childIds.slice(0)
    });
  }

  return specs;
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
  var pathToBoxName = Object.create(null);
  var edgeSpecs;

  for (var j = 0; j < layout.nodes.length; j++) {
    addNodeGeometry(layout.nodes[j], xSpacing, ySpacing);
  }
  anchorTreeRoot(layout, 0, 0);
  edgeSpecs = buildRenderedEdgeSpecs(layout);

  for (var i = 0; i < edgeSpecs.length; i++) {
    var parent = layout.nodes[edgeSpecs[i].parentId];
    var childIds = edgeSpecs[i].childIds;
    var firstChild = layout.nodes[childIds[0]];
    var edgeName = prefix + "_E" + i;
    var parentX = treeCoordExpression("x", parent.centerX);
    var parentY = treeCoordExpression("y", parent.bottomY);
    var firstChildX = treeCoordExpression("x", firstChild.centerX);
    var firstChildY = treeCoordExpression("y", firstChild.topY);
    var edgeCommand;

    if (childIds.length === 1) {
      edgeCommand = edgeName + " = Segment((" + parentX + "," + parentY + "),(" + firstChildX + "," + firstChildY + "))";
    } else {
      var lastChild = layout.nodes[childIds[childIds.length - 1]];
      var lastChildX = treeCoordExpression("x", lastChild.centerX);
      var lastChildY = treeCoordExpression("y", lastChild.topY);
      edgeCommand =
        edgeName +
        " = PolyLine((" +
        firstChildX + "," + firstChildY +
        "),(" +
        parentX + "," + parentY +
        "),(" +
        lastChildX + "," + lastChildY +
        "))";
    }

    setObjectDefinitionCached(edgeName, edgeCommand);
    if (ggbApplet.setColor) {
      ggbApplet.setColor(edgeName, segmentColor[0], segmentColor[1], segmentColor[2]);
    }
    hideGeneratedLabel(edgeName);
    setObjectFixedCached(edgeName, true, false);
  }

  for (var j = 0; j < layout.nodes.length; j++) {
    var node = layout.nodes[j];
    var boxName = prefix + "_B" + j;
    var textName = prefix + "_T" + j;
    var nodeStoredPath = encodeStoredTreePath(node.path);
    var labelText = nodeLabelToDisplay(node.label);
    var fontStyle = (node.label === "/" || node.label === "^") ? 3 : 1;
    var nodeBoxColor = nodeStoredPath === selectedPath && selectedPath !== "" ? selectedBoxColor : boxColor;
    var boxCommand =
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
        "))";
    var textCommand =
      textName +
        ' = Text("' +
        escapeGeoGebraCommandString(labelText) +
        '", (' +
        treeCoordExpression("x", node.textX) +
        "," +
        treeCoordExpression("y", node.textY) +
        '))';

    createSelectableNodeBox(boxName, boxCommand);
    if (ggbApplet.setColor) {
      ggbApplet.setColor(boxName, boxBorderColor[0], boxBorderColor[1], boxBorderColor[2]);
    }
    if (ggbApplet.setFilling) {
      ggbApplet.setFilling(boxName, 0.15);
    }
    setObjectBgColorCached(boxName, nodeBoxColor[0], nodeBoxColor[1], nodeBoxColor[2]);
    if (ggbApplet.setCaption) {
      ggbApplet.setCaption(boxName, nodeStoredPath);
    }
    hideGeneratedLabel(boxName);
    setObjectFixedCached(boxName, false, true);
    registerTreeBoxClick(boxName);
    pathToBoxName[nodeStoredPath] = boxName;

    setObjectDefinitionCached(textName, textCommand);
    if (ggbApplet.setFontSize) {
      ggbApplet.setFontSize(textName, 18);
    }
    if (ggbApplet.setFontStyle) {
      ggbApplet.setFontStyle(textName, fontStyle);
    }
    if (ggbApplet.setColor) {
      ggbApplet.setColor(textName, textColor[0], textColor[1], textColor[2]);
    }
    hideGeneratedLabel(textName);
    setObjectFixedCached(textName, true, false);
  }

  TREE_UI_STATE.renderedNodeBoxByPath = pathToBoxName;
  TREE_UI_STATE.selectedBoxName = selectedPath !== "" ? (pathToBoxName[selectedPath] || "") : "";
  return edgeSpecs.length;
}

function nodeLabelToDisplay(label) {
  if (label === "*") return "\u25CF";
  if (label === "/") return "\u2044";
  if (label === "^") return "\uFF3E";
  if (label === "-") return "\u2014";
  if (label === "neg") return "\u2014";
  if (label === "AND") return "\u2227";
  if (label === "OR") return "\u2228";
  if (label === "NOT") return "\u00AC";
  if (label === "!=") return "\u2260";
  if (label === "<=") return "\u2264";
  if (label === ">=") return "\u2265";
  return String(label);
}

function getSelectedTreePath() {
  try {
    return getGeoGebraString(TREE_UI_STATE.locationName);
  } catch (err) {
    return "";
  }
}

function getCurrentTreePath() {
  var selectedPath = decodeStoredTreePath(getSelectedTreePath());
  if (selectedPath !== "") {
    TREE_UI_STATE.lastNonEmptyTreePath = selectedPath;
    return selectedPath;
  }
  return TREE_UI_STATE.lastNonEmptyTreePath || "";
}

function encodeStoredTreePath(path) {
  var text = String(path || "");
  return text === "" ? "0" : text;
}

function decodeStoredTreePath(path) {
  var text = String(path || "");
  return text === "0" ? "" : text;
}

function updateSelectedNodeHighlight(selectedPath) {
  var normalColor = [245, 248, 252];
  var selectedColor = [218, 232, 250];
  var pathMap = TREE_UI_STATE.renderedNodeBoxByPath || Object.create(null);
  var previousBoxName = TREE_UI_STATE.selectedBoxName || "";
  var nextBoxName = selectedPath !== "" ? (pathMap[selectedPath] || "") : "";

  if (!ggbApplet.setBgColor) {
    return;
  }

  if (previousBoxName && previousBoxName !== nextBoxName) {
    setObjectBgColorCached(previousBoxName, normalColor[0], normalColor[1], normalColor[2]);
  }
  if (nextBoxName) {
    setObjectBgColorCached(nextBoxName, selectedColor[0], selectedColor[1], selectedColor[2]);
  }
  TREE_UI_STATE.selectedBoxName = nextBoxName;
}

function addNodeGeometry(node, xSpacing, ySpacing) {
  var halfWidth = getNodeHalfWidth(node.label);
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

function getNodeHalfWidth(label) {
  return Math.max(0.375, estimateTextHalfWidth(label) + 0.12);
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
  var auxNames;
  if (buttonExists(boxName)) {
    var changed = setObjectDefinitionCached(boxName, command);
    hideGeneratedLabel(boxName);
    if (changed) {
      forgetUiObjectCache(boxName);
      auxNames = getTrackedBoxAuxObjects(boxName);
      for (var j = 0; j < auxNames.length; j++) {
        if (auxNames[j] !== boxName && ggbApplet.setFixed) {
          ggbApplet.setFixed(auxNames[j], true, false);
        }
        hideGeneratedLabel(auxNames[j]);
      }
    }
    return;
  }
  var beforeNames = getAllObjectNamesSafe();
  setObjectDefinitionCached(boxName, command);
  var afterNames = getAllObjectNamesSafe();
  var createdNames = findNewObjectNames(beforeNames, afterNames);
  auxNames = [];

  for (var i = 0; i < createdNames.length; i++) {
    if (createdNames[i] !== boxName && ggbApplet.setFixed) {
      ggbApplet.setFixed(createdNames[i], true, false);
    }
    hideGeneratedLabel(createdNames[i]);
    if (createdNames[i] !== boxName) {
      auxNames.push(createdNames[i]);
    }
  }
  setTrackedBoxAuxObjects(boxName, auxNames);
}

function getTransformationButtonStates(subtree) {
  var states = getHiddenTransformationButtonStates();
  var analysis = buildSelectedSubtreeAnalysis(subtree);
  applyMainButtonRules(states, subtree, analysis);
  applyAdvancedButtonRules(states, subtree, analysis);

  return states;
}

function buildSelectedSubtreeAnalysis(subtree) {
  return {
    selectableNonEquation: isSelectableNonEquationSubtree(subtree),
    isZero: isZeroLeaf(subtree),
    isOne: isOneLeaf(subtree),
    isNonLeafTree: isArray(subtree) && subtree.length > 0 && !isTypedLeaf(subtree),
    isTermOperator: isArray(subtree) && subtree.length === 3 && (subtree[0] === "*" || subtree[0] === "/"),
    isTermLikeOperator: isArray(subtree) && subtree.length === 3 && (subtree[0] === "*" || subtree[0] === "/" || subtree[0] === "^"),
    isSumOperator: isArray(subtree) && subtree.length === 3 && (subtree[0] === "+" || subtree[0] === "-"),
    computeTransform: !isTypedLeaf(subtree) ? getComputeTransform(subtree) : null,
    canDecomp: canDecompSubtree(subtree),
    canMultInv: canMultInvSubtree(subtree),
    canAddInv: canAddInvSubtree(subtree),
    canZeroPower: canZeroPowerSubtree(subtree),
    canZeroProd: canZeroProdSubtree(subtree),
    negPowerTransform: getNegPowerTransform(subtree),
    opposTransform: getOpposTransform(subtree),
    recipTransform: getRecipTransform(subtree),
    inverseProdTransform: getInverseProdTransform(subtree),
    defSubtrTransform: getDefSubtrTransform(subtree),
    canCommute: canCommuteSubtree(subtree),
    assocTransform: getAssocTransform(subtree),
    prodPowersTransform: getProdPowersTransform(subtree),
    powerPowersTransform: getPowerPowersTransform(subtree),
    powerProdTransform: getPowerProdTransform(subtree),
    distribLTransform: getDistribLTransform(subtree),
    distribRTransform: getDistribRTransform(subtree),
    canAddProp: canAddPropSubtree(subtree),
    canMultProp: canMultPropSubtree(subtree),
    canSubProp: canSubPropSubtree(subtree),
    canDevProp: canDevPropSubtree(subtree),
    addIdMatch: isAddIdMatch(subtree),
    multIdMatch: isMultIdMatch(subtree),
    onePowerMatch: isOnePowerMatch(subtree),
    divOneMatch: isDivOneMatch(subtree),
    invInvTransform: getInvInvTransform(subtree),
    divPowersTransform: getDivPowersTransform(subtree),
    powerOppTransform: getPowerOppTransform(subtree),
    multRatioTransform: getMultRatioTransform(subtree),
    addRatioTransform: getAddRatioTransform(subtree),
    subRatioTransform: getSubRatioTransform(subtree),
    divRatioTransform: getDivRatioTransform(subtree)
  };
}

function applyMainButtonRules(states, subtree, analysis) {
  var configs = getTransformationButtonConfigs();
  var ordered = [];
  var i;

  for (i = 0; i < configs.length; i++) {
    if (configs[i].series === "main") {
      ordered.push(configs[i]);
    }
  }

  ordered.sort(function (a, b) {
    if (a.weight !== b.weight) {
      return a.weight - b.weight;
    }
    return String(a.name).localeCompare(String(b.name));
  });

  for (i = 0; i < ordered.length; i++) {
    setButtonState(
      states,
      ordered[i].name,
      isMainButtonVisible(ordered[i].name, subtree, analysis),
      getMainButtonWeightOffset(ordered[i].name, subtree, analysis)
    );
  }
}

function getSelectableNonEquationPredicate() {
  return function (subtree, analysis) {
    return analysis.selectableNonEquation;
  };
}

function getBinaryOperatorPredicate(ops) {
  return function (subtree, analysis) {
    return ops.indexOf(subtree && subtree[0]) !== -1 &&
      ((ops[0] === "*" || ops[0] === "/") ? analysis.isTermOperator : analysis.isSumOperator);
  };
}

function getNonNullTransformPredicate(transformFn) {
  return function (subtree, analysis) {
    if (transformFn === getNegPowerTransform) {
      return analysis.negPowerTransform !== null;
    }
    if (transformFn === getOpposTransform) {
      return analysis.opposTransform !== null;
    }
    if (transformFn === getRecipTransform) {
      return analysis.recipTransform !== null;
    }
    if (transformFn === getInverseProdTransform) {
      return analysis.inverseProdTransform !== null;
    }
    if (transformFn === getDefSubtrTransform) {
      return analysis.defSubtrTransform !== null;
    }
    if (transformFn === getAssocTransform) {
      return analysis.assocTransform !== null;
    }
    if (transformFn === getProdPowersTransform) {
      return analysis.prodPowersTransform !== null;
    }
    if (transformFn === getPowerPowersTransform) {
      return analysis.powerPowersTransform !== null;
    }
    if (transformFn === getPowerProdTransform) {
      return analysis.powerProdTransform !== null;
    }
    if (transformFn === getDistribLTransform) {
      return analysis.distribLTransform !== null;
    }
    if (transformFn === getDistribRTransform) {
      return analysis.distribRTransform !== null;
    }
    if (transformFn === getInvInvTransform) {
      return analysis.invInvTransform !== null;
    }
    if (transformFn === getDivPowersTransform) {
      return analysis.divPowersTransform !== null;
    }
    if (transformFn === getPowerOppTransform) {
      return analysis.powerOppTransform !== null;
    }
    if (transformFn === getMultRatioTransform) {
      return analysis.multRatioTransform !== null;
    }
    if (transformFn === getAddRatioTransform) {
      return analysis.addRatioTransform !== null;
    }
    if (transformFn === getSubRatioTransform) {
      return analysis.subRatioTransform !== null;
    }
    if (transformFn === getDivRatioTransform) {
      return analysis.divRatioTransform !== null;
    }
    return transformFn(subtree) !== null;
  };
}

function getMainButtonVisibilityRules() {
  if (!TREE_UI_STATE._mainButtonVisibilityRules) {
    TREE_UI_STATE._mainButtonVisibilityRules = {};
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.computeButtonName] = function (subtree, analysis) {
      return analysis.computeTransform !== null;
    };
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.decompButtonName] = canDecompSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.multInvButtonName] = canMultInvSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.addInvButtonName] = canAddInvSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.zeroPowerButtonName] = canZeroPowerSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.zeroProdButtonName] = canZeroProdSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.addIdButtonName] = getSelectableNonEquationPredicate();
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.multIdButtonName] = getSelectableNonEquationPredicate();
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.onePowerButtonName] = getSelectableNonEquationPredicate();
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.negPowerButtonName] = getNonNullTransformPredicate(getNegPowerTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.opposButtonName] = getNonNullTransformPredicate(getOpposTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.recipButtonName] = getNonNullTransformPredicate(getRecipTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.divOneButtonName] = getSelectableNonEquationPredicate();
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.inverseProdButtonName] = getNonNullTransformPredicate(getInverseProdTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.defSubtrButtonName] = getNonNullTransformPredicate(getDefSubtrTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.buttonName] = canCommuteSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.assocButtonName] = getNonNullTransformPredicate(getAssocTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.prodPowersButtonName] = getNonNullTransformPredicate(getProdPowersTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.powerPowersButtonName] = getNonNullTransformPredicate(getPowerPowersTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.powerProdButtonName] = getNonNullTransformPredicate(getPowerProdTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.distribLButtonName] = getNonNullTransformPredicate(getDistribLTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.distribRButtonName] = getNonNullTransformPredicate(getDistribRTransform);
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.addPropButtonName] = canAddPropSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.multPropButtonName] = canMultPropSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.subPropButtonName] = canSubPropSubtree;
    TREE_UI_STATE._mainButtonVisibilityRules[TREE_UI_STATE.devPropButtonName] = canDevPropSubtree;
  }

  return TREE_UI_STATE._mainButtonVisibilityRules;
}

function isMainButtonVisible(buttonName, subtree, analysis) {
  var rule = getMainButtonVisibilityRules()[buttonName];
  return rule ? !!rule(subtree, analysis) : false;
}

function getMainButtonWeightOffsetRules() {
  if (!TREE_UI_STATE._mainButtonWeightOffsetRules) {
    TREE_UI_STATE._mainButtonWeightOffsetRules = {};
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.multInvButtonName] = function (subtree, analysis) {
      return analysis.isZero || analysis.isOne ? 1000 : 0;
    };
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.addInvButtonName] = TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.multInvButtonName];
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.zeroPowerButtonName] = TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.multInvButtonName];
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.zeroProdButtonName] = TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.multInvButtonName];
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.addIdButtonName] = function (subtree, analysis) {
      return analysis.addIdMatch ? 0 : 1000;
    };
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.multIdButtonName] = function (subtree, analysis) {
      return analysis.multIdMatch ? 0 : 1000;
    };
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.onePowerButtonName] = function (subtree, analysis) {
      return analysis.onePowerMatch ? 0 : 1000;
    };
    TREE_UI_STATE._mainButtonWeightOffsetRules[TREE_UI_STATE.divOneButtonName] = function (subtree, analysis) {
      return analysis.divOneMatch ? 0 : 1000;
    };
  }

  return TREE_UI_STATE._mainButtonWeightOffsetRules;
}

function getMainButtonWeightOffset(buttonName, subtree, analysis) {
  var rule = getMainButtonWeightOffsetRules()[buttonName];
  return rule ? rule(subtree, analysis) : 0;
}

function applyAdvancedButtonRules(states, subtree, analysis) {
  var configs = getTransformationButtonConfigs();
  var ordered = [];
  var visLevel = getAdvancedVisibilityLevel();
  var i;

  for (i = 0; i < configs.length; i++) {
    if (configs[i].series === "advanced") {
      ordered.push(configs[i]);
    }
  }

  ordered.sort(function (a, b) {
    if (a.weight !== b.weight) {
      return a.weight - b.weight;
    }
    return String(a.name).localeCompare(String(b.name));
  });

  for (i = 0; i < ordered.length; i++) {
    setButtonState(
      states,
      ordered[i].name,
      ordered[i].weight < visLevel && isAdvancedButtonVisible(ordered[i].name, subtree, analysis),
      0
    );
  }
}

function isAdvancedButtonVisible(buttonName, subtree, analysis) {
  var rule = getAdvancedButtonVisibilityRules()[buttonName];
  return rule ? !!rule(subtree, analysis) : false;
}

function getAdvancedButtonVisibilityRules() {
  if (!TREE_UI_STATE._advancedButtonVisibilityRules) {
    TREE_UI_STATE._advancedButtonVisibilityRules = {};
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.arrangeTermButtonName] = function (subtree, analysis) {
      return analysis.isTermLikeOperator;
    };
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.cleanUpButtonName] = getNonNullTransformPredicate(getCleanUpTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.condenseTermButtonName] = function (subtree, analysis) {
      return analysis.isTermLikeOperator;
    };
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.reduceTermButtonName] = function (subtree, analysis) {
      return analysis.isTermLikeOperator;
    };
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.arrangeSumButtonName] = getBinaryOperatorPredicate(["+", "-"]);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.condenseSumButtonName] = getBinaryOperatorPredicate(["+", "-"]);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.reduceSumButtonName] = getBinaryOperatorPredicate(["+", "-"]);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.simplifyButtonName] = function (subtree, analysis) {
      return analysis.isNonLeafTree;
    };
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.invInvButtonName] = getNonNullTransformPredicate(getInvInvTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.divPowersButtonName] = getNonNullTransformPredicate(getDivPowersTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.powerOppButtonName] = getNonNullTransformPredicate(getPowerOppTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.multRatioButtonName] = getNonNullTransformPredicate(getMultRatioTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.addRatioButtonName] = getNonNullTransformPredicate(getAddRatioTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.subRatioButtonName] = getNonNullTransformPredicate(getSubRatioTransform);
    TREE_UI_STATE._advancedButtonVisibilityRules[TREE_UI_STATE.divRatioButtonName] = getNonNullTransformPredicate(getDivRatioTransform);
  }

  return TREE_UI_STATE._advancedButtonVisibilityRules;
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
      baseWeight: configs[i].baseWeight,
      series: configs[i].series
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

var TRANSFORMATION_BUTTON_CONFIG_SPECS = [
  ["computeButtonName", 1.43, 20, "main"],
  ["decompButtonName", 1.72, 22, "main"],
  ["multInvButtonName", 1.42, 102, "main"],
  ["addInvButtonName", 1.42, 104, "main"],
  ["zeroPowerButtonName", 1.56, 106, "main"],
  ["zeroProdButtonName", 1.69, 108, "main"],
  ["addIdButtonName", 1.36, 202, "main"],
  ["multIdButtonName", 1.36, 204, "main"],
  ["onePowerButtonName", 1.53, 205, "main"],
  ["negPowerButtonName", 1.69, 206, "main"],
  ["inverseProdButtonName", 1.85, 207, "main"],
  ["opposButtonName", 1.43, 208, "main"],
  ["recipButtonName", 1.57, 210, "main"],
  ["divOneButtonName", 1.69, 211, "main"],
  ["defSubtrButtonName", 1.57, 212, "main"],
  ["buttonName", 1.36, 302, "main"],
  ["assocButtonName", 1.52, 304, "main"],
  ["distribLButtonName", 1.72, 306, "main"],
  ["distribRButtonName", 1.72, 308, "main"],
  ["cleanUpButtonName", 2.1, 2100, "advanced"],
  ["arrangeSumButtonName", 1.69, 2150, "advanced"],
  ["arrangeTermButtonName", 1.72, 2200, "advanced"],
  ["condenseTermButtonName", 2.1, 3100, "advanced"],
  ["condenseSumButtonName", 1.84, 3159, "advanced"],
  ["reduceTermButtonName", 1.69, 4100, "advanced"],
  ["reduceSumButtonName", 2.0, 4150, "advanced"],
  ["simplifyButtonName", 1.2, 5500, "advanced"],
  ["invInvButtonName", 2.76, 1005, "advanced"],
  ["divPowersButtonName", 2.76, 1010, "advanced"],
  ["powerOppButtonName", 2.61, 1020, "advanced"],
  ["multRatioButtonName", 2.3, 1030, "advanced"],
  ["divRatioButtonName", 2.0, 1040, "advanced"],
  ["addRatioButtonName", 1.53, 1050, "advanced"],
  ["subRatioButtonName", 2.3, 1060, "advanced"],
  ["prodPowersButtonName", 2.31, 401, "main"],
  ["powerPowersButtonName", 2.15, 403, "main"],
  ["powerProdButtonName", 2.31, 404, "main"],
  ["addPropButtonName", 2.62, 502, "main"],
  ["multPropButtonName", 2.62, 504, "main"],
  ["subPropButtonName", 2.62, 506, "main"],
  ["devPropButtonName", 2.62, 508, "main"]
];

function getTransformationButtonConfigs() {
  var i;

  if (!TREE_UI_STATE._transformationButtonConfigs) {
    TREE_UI_STATE._transformationButtonConfigs = [];
    for (i = 0; i < TRANSFORMATION_BUTTON_CONFIG_SPECS.length; i++) {
      TREE_UI_STATE._transformationButtonConfigs.push({
        name: TREE_UI_STATE[TRANSFORMATION_BUTTON_CONFIG_SPECS[i][0]],
        width: TRANSFORMATION_BUTTON_CONFIG_SPECS[i][1],
        weight: TRANSFORMATION_BUTTON_CONFIG_SPECS[i][2],
        baseWeight: TRANSFORMATION_BUTTON_CONFIG_SPECS[i][2],
        series: TRANSFORMATION_BUTTON_CONFIG_SPECS[i][3]
      });
    }
  }

  return TREE_UI_STATE._transformationButtonConfigs;
}

function getOrderedTransformationButtonConfigs(series) {
  var configs = getTransformationButtonConfigs();
  var ordered = [];
  var i;

  for (i = 0; i < configs.length; i++) {
    if (!series || configs[i].series === series) {
      ordered.push(configs[i]);
    }
  }

  ordered.sort(compareButtonStates);
  return ordered;
}

function initializeButtonMetadataLists() {
  var mainConfigs = getOrderedTransformationButtonConfigs("main");
  var advancedConfigs = getOrderedTransformationButtonConfigs("advanced");
  var basicNames = [];
  var advancedNames = [];
  var i;

  for (i = 0; i < mainConfigs.length; i++) {
    basicNames.push(mainConfigs[i].name);
  }
  for (i = 0; i < advancedConfigs.length; i++) {
    advancedNames.push(advancedConfigs[i].name);
  }

  setGeoGebraListValue(TREE_UI_STATE.basicButtonListName, basicNames);
  setGeoGebraListValue(TREE_UI_STATE.advancedButtonListName, advancedNames);
}

function getButtonStateByName(states, buttonName) {
  var i;

  for (i = 0; i < states.length; i++) {
    if (states[i].name === buttonName) {
      return states[i];
    }
  }

  return null;
}

function updateTransformationButtonLists(states) {
  initializeButtonMetadataLists();
  var gap = 0.25;
  var verticalGap = 0.55;
  var advancedHalfStep = verticalGap / 2;
  var advancedStartOffset = verticalGap * 1.5;
  var mainConfigs = getOrderedTransformationButtonConfigs("main");
  var advancedConfigs = getOrderedTransformationButtonConfigs("advanced");
  var mainStates = [];
  var advancedStates = [];
  var basicVisible = [];
  var basicOffsets = [];
  var advancedVisible = [];
  var advancedOffsets = [];
  var mainIndexByName = Object.create(null);
  var advancedIndexByName = Object.create(null);
  var xOffset = 0;
  var yOffset = 0;
  var lastVisibleWeight = null;
  var lastAdvancedVisibleWeight = null;
  var state;
  var i;

  for (i = 0; i < mainConfigs.length; i++) {
    mainIndexByName[mainConfigs[i].name] = i;
    basicVisible.push(0);
    basicOffsets.push(-1);
    state = getButtonStateByName(states, mainConfigs[i].name);
    if (state) {
      mainStates.push(state);
    }
  }

  for (i = 0; i < advancedConfigs.length; i++) {
    advancedIndexByName[advancedConfigs[i].name] = i;
    advancedVisible.push(0);
    advancedOffsets.push(-1);
    state = getButtonStateByName(states, advancedConfigs[i].name);
    if (state) {
      advancedStates.push(state);
    }
  }

  mainStates.sort(compareButtonStates);
  advancedStates.sort(compareButtonStates);

  for (i = 0; i < mainStates.length; i++) {
    state = mainStates[i];
    if (!state.visible) {
      continue;
    }
    if (lastVisibleWeight !== null && lastVisibleWeight < 1000 && state.weight >= 1000) {
      xOffset += 0.6;
    }
    basicVisible[mainIndexByName[state.name]] = 1;
    basicOffsets[mainIndexByName[state.name]] = roundCoord(xOffset);
    xOffset += state.width + gap;
    lastVisibleWeight = state.weight;
  }

  for (i = 0; i < advancedStates.length; i++) {
    state = advancedStates[i];
    if (!state.visible) {
      continue;
    }
    if (lastAdvancedVisibleWeight !== null && lastAdvancedVisibleWeight < 2000 && state.weight >= 2000) {
      yOffset += advancedHalfStep;
    }
    advancedVisible[advancedIndexByName[state.name]] = 1;
    advancedOffsets[advancedIndexByName[state.name]] = roundCoord(advancedStartOffset + yOffset);
    yOffset += verticalGap;
    lastAdvancedVisibleWeight = state.weight;
  }

  setGeoGebraListValue(TREE_UI_STATE.basicButtonVisibleListName, basicVisible);
  setGeoGebraListValue(TREE_UI_STATE.basicButtonOffsetListName, basicOffsets);
  setGeoGebraListValue(TREE_UI_STATE.advancedButtonVisibleListName, advancedVisible);
  setGeoGebraListValue(TREE_UI_STATE.advancedButtonOffsetListName, advancedOffsets);
}

function applyTransformationButtonStates(states) {
  updateUndoRedoVisibility();
  updateTransformationButtonLists(states);
}

function updateUndoRedoVisibility() {
  TREE_UI_STATE.redoAvailable = canRedoOperation();
}

function setRedoButtonVisible(visible) {
  TREE_UI_STATE.redoAvailable = !!visible;
}

function compareButtonStates(a, b) {
  if (a.weight !== b.weight) {
    return a.weight - b.weight;
  }
  return String(a.name).localeCompare(String(b.name));
}

function positionUiButton(buttonName, xOffset) {
  var baseX = getPointX(TREE_UI_STATE.buttonPosName, getPointX(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootX));
  var baseY = getPointY(TREE_UI_STATE.buttonPosName, getPointY(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootY) + 1);

  if (
    buttonName === TREE_UI_STATE.undoButtonName ||
    buttonName === TREE_UI_STATE.redoButtonName
  ) {
    return;
  }
  if (!buttonExists(buttonName)) {
    return;
  }
  setObjectFixedCached(buttonName, false, true);
  setObjectCoordsCached(buttonName, baseX + xOffset, baseY);
  setObjectFixedCached(buttonName, true, true);
}

function positionAdvancedUiButton(buttonName, xOffset, yOffset) {
  var baseX = getPointX(TREE_UI_STATE.buttonPosName, getPointX(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootX));
  var baseY = getPointY(TREE_UI_STATE.buttonPosName, getPointY(TREE_UI_STATE.treePosName, TREE_UI_STATE.rootY) + 1);
  var verticalGap = 0.55;
  var startOffset = verticalGap * 1.5;

  if (!buttonExists(buttonName)) {
    return;
  }
  setObjectFixedCached(buttonName, false, true);
  setObjectCoordsCached(buttonName, baseX + xOffset, baseY - startOffset - yOffset);
  setObjectFixedCached(buttonName, true, true);
}

function setButtonVisible(buttonName, visible) {
  setObjectVisibleCached(buttonName, visible);
}

function buttonExists(buttonName) {
  return !(ggbApplet.exists && !ggbApplet.exists(buttonName));
}

function ensureInitialExpressionInput() {
  var textName = TREE_UI_STATE.inputTextName;
  var boxName = TREE_UI_STATE.inputBoxName;
  var boxExists = ggbApplet.exists && ggbApplet.exists(boxName);

  if (!(ggbApplet.exists && ggbApplet.exists(textName))) {
    ggbApplet.evalCommand(textName + ' = "x+1"');
  }

  if (!boxExists) {
    createInputBoxObject(boxName, textName);
    boxExists = ggbApplet.exists && ggbApplet.exists(boxName);
  }

  if (ggbApplet.setAbsoluteScreenLocActive) {
    ggbApplet.setAbsoluteScreenLocActive(boxName, true);
  }
  if (!boxExists) {
    if (ggbApplet.setAbsoluteScreenLoc) {
      ggbApplet.setAbsoluteScreenLoc(boxName, 40, 30);
    } else if (ggbApplet.setCoords) {
      ggbApplet.setCoords(boxName, 40, 30);
    }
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
    resetTraversalCaches();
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
  var tree;
  var subtree;
  var states;

  try {
    clearAllErrorMessages();
    if (ggbApplet.getCaption) {
      path = String(ggbApplet.getCaption(objName) || "");
    }
    TREE_UI_STATE.lastNonEmptyTreePath = decodeStoredTreePath(path);

    TREE_UI_STATE.suppressNextCanvasClick = true;
    ggbApplet.evalCommand(
      TREE_UI_STATE.locationName + ' = "' + escapeGeoGebraCommandString(path) + '"'
    );
    tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    subtree = getSubtreeByPath(tree, TREE_UI_STATE.lastNonEmptyTreePath);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, subtree);
    updateSelectedNodeHighlight(path);
    states = getTransformationButtonStates(subtree);
    applyTransformationButtonStates(states);
    updatePromptBoxVisibility(subtree);
    clearCanvasClickSuppressionSoon();
  } catch (err) {
    reportError(err);
    TREE_UI_STATE.suppressNextCanvasClick = false;
    ggbApplet.evalCommand(
      TREE_UI_STATE.locationName + ' = "' + escapeGeoGebraCommandString("error") + '"'
    );
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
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
    objName === TREE_UI_STATE.firstListButtonName ||
    objName === TREE_UI_STATE.lastListButtonName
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

function HandleUndoButtonClick() {
  try {
    var history = getCurrentOperationHistory();
    var redoHistory = getCurrentRedoHistory();
    var restrictionHistory = getCurrentRestrictionHistory();
    var redoRestrictionHistory = getCurrentRedoRestrictionHistory();
    var undoneTree;
    var restoredTree;

    if (history.length <= 1) {
      updateCommuteButtonVisibility();
      return;
    }

    undoneTree = history.pop();
    redoHistory.push(cloneTree(undoneTree));
    if (restrictionHistory.length > 0) {
      redoRestrictionHistory.push(cloneTree(restrictionHistory.pop()));
    }
    restoredTree = cloneTree(history[history.length - 1]);

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
    setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, redoRestrictionHistory);
    TREE_UI_STATE.redoAvailable = redoHistory.length > 0;
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    rebuildLatexHistoryFromOperationHistory(history);
    rebuildCurrentRestrictionStateFromHistory();
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearAllErrorMessages();
  } catch (err) {
    reportError(err);
  }
}

function HandleRedoButtonClick() {
  try {
    var history = getCurrentOperationHistory();
    var redoHistory = getCurrentRedoHistory();
    var restrictionHistory = getCurrentRestrictionHistory();
    var redoRestrictionHistory = getCurrentRedoRestrictionHistory();
    var restoredTree;

    if (redoHistory.length === 0) {
      setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
      TREE_UI_STATE.redoAvailable = false;
      updateCommuteButtonVisibility();
      return;
    }

    restoredTree = cloneTree(redoHistory.pop());
    history.push(cloneTree(restoredTree));
    if (redoRestrictionHistory.length > 0) {
      restrictionHistory.push(cloneTree(redoRestrictionHistory.pop()));
    }

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
    setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, redoRestrictionHistory);
    TREE_UI_STATE.redoAvailable = redoHistory.length > 0;
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    rebuildLatexHistoryFromOperationHistory(history);
    rebuildCurrentRestrictionStateFromHistory();
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearAllErrorMessages();
  } catch (err) {
    reportError(err);
  }
}

function HandleFirstListButtonClick() {
  try {
    var history = getCurrentOperationHistory();
    var redoHistory = getCurrentRedoHistory();
    var restrictionHistory = getCurrentRestrictionHistory();
    var redoRestrictionHistory = getCurrentRedoRestrictionHistory();
    var restoredTree;

    if (history.length <= 1) {
      updateCommuteButtonVisibility();
      return;
    }

    while (history.length > 1) {
      redoHistory.push(cloneTree(history.pop()));
      if (restrictionHistory.length > 0) {
        redoRestrictionHistory.push(cloneTree(restrictionHistory.pop()));
      }
    }

    restoredTree = cloneTree(history[0]);

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
    setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, redoRestrictionHistory);
    TREE_UI_STATE.redoAvailable = redoHistory.length > 0;
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    rebuildLatexHistoryFromOperationHistory(history);
    rebuildCurrentRestrictionStateFromHistory();
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearAllErrorMessages();
  } catch (err) {
    reportError(err);
  }
}

function HandleLastListButtonClick() {
  try {
    var history = getCurrentOperationHistory();
    var redoHistory = getCurrentRedoHistory();
    var restrictionHistory = getCurrentRestrictionHistory();
    var redoRestrictionHistory = getCurrentRedoRestrictionHistory();
    var restoredTree;

    if (redoHistory.length === 0) {
      setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
      TREE_UI_STATE.redoAvailable = false;
      updateCommuteButtonVisibility();
      return;
    }

    while (redoHistory.length > 0) {
      restoredTree = cloneTree(redoHistory.pop());
      history.push(cloneTree(restoredTree));
      if (redoRestrictionHistory.length > 0) {
        restrictionHistory.push(cloneTree(redoRestrictionHistory.pop()));
      }
    }

    restoredTree = cloneTree(history[history.length - 1]);

    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
    setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, redoHistory);
    setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
    setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, redoRestrictionHistory);
    TREE_UI_STATE.redoAvailable = redoHistory.length > 0;
    setGeoGebraListValue(TREE_UI_STATE.treeName, restoredTree);
    rebuildLatexHistoryFromOperationHistory(history);
    rebuildCurrentRestrictionStateFromHistory();
    DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
    clearSelectedSubtree();
    clearAllErrorMessages();
  } catch (err) {
    reportError(err);
  }
}

function HandleCommuteButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);

    if (!canCommuteSubtree(subtree)) {
      updateCommuteButtonVisibility();
      return;
    }

    var swapped = [subtree[0], cloneTree(subtree[2]), cloneTree(subtree[1])];
    var newTree = replaceSubtreeByPath(tree, path, swapped);

    finishCommand(tree, newTree, null, swapped);
  } catch (err) {
    reportPromptError(err);
    hideAllTransformationButtons();
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    if (TREE_UI_STATE.pendingPromptAction !== "") {
      showPromptControls();
    }
  }
}

function HandleDistribLButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var transformed = getDistribLTransform(subtree);
    var verboseSequence = null;
    var finalTree;

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    finalTree = replaceSubtreeByPath(tree, path, transformed);
    if (getVerboseModeFlag() || getAdvancedVisibilityLevel() > 1000) {
      verboseSequence = buildDistribLHistorySequence(tree, path, subtree, transformed);
    }

    finishCommand(tree, finalTree, verboseSequence, transformed);
  } catch (err) {
    reportPromptError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function HandleDistribRButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var transformed = getDistribRTransform(subtree);
    var verboseSequence = null;
    var finalTree;

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    finalTree = replaceSubtreeByPath(tree, path, transformed);
    if (getVerboseModeFlag() || getAdvancedVisibilityLevel() > 1000) {
      verboseSequence = buildDistribRHistorySequence(tree, path, subtree, transformed);
    }

    finishCommand(tree, finalTree, verboseSequence, transformed);
  } catch (err) {
    reportPromptError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function HandleZeroPowerButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var transformed = null;

    if (isArray(subtree) && subtree.length === 3 && subtree[0] === "^" && isZeroLeaf(subtree[2])) {
      transformed = makeNumberNode(1, 1);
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

    finishCommand(tree, newTree, null, transformed);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function handleIdentityButtonClick(transformFn, verboseSequenceBuilder, finalizeTransformFn, forceSequenceWhenDetailed) {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var transformed = transformFn(subtree);
    var finalizedTransformed = transformed;
    var verboseSequence = null;
    var finalTree;
    var transformedTree;

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    if (typeof finalizeTransformFn === "function") {
      finalizedTransformed = finalizeTransformFn(transformed);
    }

    transformedTree = replaceSubtreeByPath(tree, path, transformed);
    finalTree = replaceSubtreeByPath(tree, path, finalizedTransformed);
    if (
      typeof verboseSequenceBuilder === "function" &&
      (getVerboseModeFlag() || (forceSequenceWhenDetailed && getAdvancedVisibilityLevel() > 1000))
    ) {
      verboseSequence = verboseSequenceBuilder(tree, path, subtree, transformed);
    }
    if (!verboseSequence && !treesEqual(transformed, finalizedTransformed)) {
      verboseSequence = [transformedTree, finalTree];
    } else if (verboseSequence && !treesEqual(transformed, finalizedTransformed)) {
      if (!treesEqual(verboseSequence[verboseSequence.length - 1], finalTree)) {
        verboseSequence.push(finalTree);
      }
    }

    finishCommand(tree, finalTree, verboseSequence, finalizedTransformed);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function handlePromptableIdentityButtonClick(transformFn, promptPredicate, promptAction) {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var transformed = transformFn(subtree);
    var restrictionContext = { commandName: promptAction, path: path };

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

    finishCommand(tree, newTree, null, transformed, restrictionContext);
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function HandlePromptButtonClick() {
  try {
    var tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    var path = getCurrentTreePath();
    var subtree = getSubtreeByPath(tree, path);
    var action = TREE_UI_STATE.pendingPromptAction || inferPromptAction(subtree);
    var transformed = getPromptedTransformForAction(action, subtree);
    var restrictionContext = { commandName: action, path: path };

    if (!transformed) {
      updateCommuteButtonVisibility();
      return;
    }

    var newTree = replaceSubtreeByPath(tree, path, transformed);

    if (finishCommand(tree, newTree, null, transformed, restrictionContext)) {
      TREE_UI_STATE.pendingPromptAction = "";
    }
  } catch (err) {
    reportError(err);
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, ["error", [safeErrorMessage(err)]]);
    updateCommuteButtonVisibility();
  }
}

function createClickAction(action) {
  return function () {
    clearAllErrorMessages();
    resetTraversalCaches();
    action();
  };
}

function getClickActionMap() {
  return {
    Commute: HandleCommuteButtonClick,
    Undo: HandleUndoButtonClick,
    Redo: HandleRedoButtonClick,
    FirstList: HandleFirstListButtonClick,
    LastList: HandleLastListButtonClick,
    Assoc: function () { handleIdentityButtonClick(getAssocTransform); },
    ProdPowers: function () { handleIdentityButtonClick(getProdPowersTransform, buildProdPowersHistorySequence, null, true); },
    PowerPowers: function () { handleIdentityButtonClick(getPowerPowersTransform); },
    PowerProd: function () { handleIdentityButtonClick(getPowerProdTransform); },
    DistribL: HandleDistribLButtonClick,
    DistribR: HandleDistribRButtonClick,
    AddId: function () { handleIdentityButtonClick(getAddIdTransform); },
    MultId: function () { handleIdentityButtonClick(getMultIdTransform); },
    OnePower: function () { handleIdentityButtonClick(getOnePowerTransform); },
    Oppos: function () { handleIdentityButtonClick(getOpposTransform); },
    Comp: function () { handleIdentityButtonClick(getComputeTransform); },
    Decomp: function () { handlePromptableIdentityButtonClick(getDecompTransform, canDecompSubtree, "Decomp"); },
    Recip: function () { handleIdentityButtonClick(getRecipTransform); },
    DivOne: function () { handleIdentityButtonClick(getDivOneTransform); },
    InverseProd: function () { handleIdentityButtonClick(getInverseProdTransform); },
    CleanUp: function () { handleIdentityButtonClick(getCleanUpTransform, buildVerboseCleanUpSequence); },
    ArrangeTerm: function () { handleIdentityButtonClick(getArrangeTermTransform); },
    CondenseTerm: function () { handleIdentityButtonClick(getCondenseTermTransform, buildVerboseCondenseTermSequence); },
    ReduceTerm: function () { handleIdentityButtonClick(getReduceTermTransform, buildVerboseReduceTermSequence); },
    ArrangeSum: function () { handleIdentityButtonClick(getArrangeSumTransform); },
    CondenseSum: function () { handleIdentityButtonClick(getCondenseSumTransform, buildVerboseCondenseSumSequence); },
    ReduceSum: function () { handleIdentityButtonClick(getReduceSumTransform, buildVerboseReduceSumSequence); },
    Simplify: function () { handleIdentityButtonClick(getSimplifyTransform, buildVerboseSimplifySequence); },
    InvInv: function () { handleIdentityButtonClick(getInvInvTransform); },
    MultRatio: function () { handleIdentityButtonClick(getMultRatioTransform, buildMultRatioHistorySequence, null, true); },
    AddRatio: function () { handleIdentityButtonClick(getAddRatioTransform); },
    SubRatio: function () { handleIdentityButtonClick(getSubRatioTransform); },
    DivRatio: function () { handleIdentityButtonClick(getDivRatioTransform, buildDivRatioHistorySequence, null, true); },
    DivPowers: function () { handleIdentityButtonClick(getDivPowersTransform, buildDivPowersHistorySequence, null, true); },
    PowerOpp: function () { handleIdentityButtonClick(getPowerOppTransform); },
    ZeroPower: HandleZeroPowerButtonClick,
    ZeroProd: function () { handlePromptableIdentityButtonClick(getZeroProdTransform, isZeroLeaf, "ZeroProd"); },
    NegPower: function () { handleIdentityButtonClick(getNegPowerTransform); },
    AddInv: function () { handlePromptableIdentityButtonClick(getAddInvTransform, isZeroLeaf, "AddInv"); },
    MultInv: function () { handlePromptableIdentityButtonClick(getMultInvTransform, isOneLeaf, "MultInv"); },
    DefSubtr: function () { handleIdentityButtonClick(getDefSubtrTransform); },
    AddProp: function () { handlePromptableIdentityButtonClick(getAddPropTransform, canAddPropSubtree, "AddProp"); },
    MultProp: function () { handlePromptableIdentityButtonClick(getMultPropTransform, canMultPropSubtree, "MultProp"); },
    SubProp: function () { handlePromptableIdentityButtonClick(getSubPropTransform, canSubPropSubtree, "SubProp"); },
    DevProp: function () { handlePromptableIdentityButtonClick(getDevPropTransform, canDevPropSubtree, "DevProp"); },
    Prompt: HandlePromptButtonClick
  };
}

function attachClickActions(target) {
  var actionMap;
  var key;

  if (!target) {
    return;
  }

  actionMap = getClickActionMap();
  for (key in actionMap) {
    if (Object.prototype.hasOwnProperty.call(actionMap, key)) {
      target["Click" + key] = createClickAction(actionMap[key]);
    }
  }
}

function finishCommand(previousTree, newTree, verboseSequence, finalSubtree, restrictionContext) {
  var history;
  var restrictionHistory;
  var previousRestrictionSet;
  var previousRestrictionHistoryLength;
  var newTreeIndex;
  var intrinsicRestrictions;
  var commandRestrictions;
  var nextRestrictionSet;
  var addedCount;
  var i;

  if (treesEqual(previousTree, newTree)) {
    return false;
  }
  previousRestrictionHistoryLength = getCurrentRestrictionHistory().length;
  setGeoGebraListValue(TREE_UI_STATE.treeName, newTree);
  if (typeof finalSubtree !== "undefined") {
    setGeoGebraListValue(TREE_UI_STATE.subtreeName, finalSubtree);
  }
  updateDerivedOutputs(newTree, verboseSequence);
  history = getCurrentOperationHistory();
  restrictionHistory = getCurrentRestrictionHistory();
  previousRestrictionSet = getLastRestrictionSet(restrictionHistory);
  newTreeIndex = history.length;
  intrinsicRestrictions = scanTreeForRestrictions(newTree, newTreeIndex);
  if (!restrictionContext) {
    restrictionContext = {};
  }
  restrictionContext.treeIndex = newTreeIndex;
  commandRestrictions = collectCommandRestrictions(
    restrictionContext.commandName || "",
    previousTree,
    newTree,
    restrictionContext
  );
  nextRestrictionSet = appendNewRestrictionsDeduped(
    previousRestrictionSet,
    mergeRestrictionSets(intrinsicRestrictions, commandRestrictions),
    history
  );
  addedCount = history.length - previousRestrictionHistoryLength;
  for (i = 0; i < addedCount - 1; i++) {
    restrictionHistory.push(cloneTree(previousRestrictionSet));
  }
  if (addedCount > 0) {
    restrictionHistory.push(cloneTree(nextRestrictionSet));
  }
  setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
  setGeoGebraListValue(TREE_UI_STATE.restrictionListName, nextRestrictionSet);
  updateRestrictionViolationState(nextRestrictionSet, history);
  updateRestrictionText();
  DrawListTree(TREE_UI_STATE.treeName, TREE_UI_STATE.prefix);
  clearSelectedSubtree();
  resetTraversalCaches();
  return true;
}

function buildVerboseCondenseTermSequence(tree, path, subtree, transformed) {
  var subtreeSequence = buildCondenseTermSubtreeSequence(subtree);
  var sequence = [];
  var i;

  if (!subtreeSequence || subtreeSequence.length === 0) {
    return null;
  }

  if (!treesEqual(subtreeSequence[subtreeSequence.length - 1], transformed)) {
    return null;
  }

  for (i = 0; i < subtreeSequence.length; i++) {
    sequence.push(replaceSubtreeByPath(tree, path, subtreeSequence[i]));
  }

  return sequence;
}

function buildVerboseReduceTermSequence(tree, path, subtree, transformed) {
  var subtreeSequence = buildReduceTermSubtreeSequence(subtree);
  var sequence = [];
  var i;

  if (!subtreeSequence || subtreeSequence.length === 0) {
    return null;
  }

  if (!treesEqual(subtreeSequence[subtreeSequence.length - 1], transformed)) {
    return null;
  }

  for (i = 0; i < subtreeSequence.length; i++) {
    sequence.push(replaceSubtreeByPath(tree, path, subtreeSequence[i]));
  }

  return sequence;
}

function buildProdPowersHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildProdPowersExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildDivPowersHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildDivPowersExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildMultRatioHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildMultRatioExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildDivRatioHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildDivRatioExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildDistribLHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildDistribLExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildDistribRHistorySequence(tree, path, subtree, transformed) {
  var sequence = [];
  var expanded = buildDistribRExpandedStep(subtree);

  if (!expanded) {
    return null;
  }

  sequence.push(replaceSubtreeByPath(tree, path, expanded));
  if (!treesEqual(expanded, transformed)) {
    sequence.push(replaceSubtreeByPath(tree, path, transformed));
  }

  return sequence;
}

function buildVerboseCondenseSumSequence(tree, path, subtree, transformed) {
  var subtreeSequence = buildCondenseSumSubtreeSequence(subtree);
  var sequence = [];
  var i;

  if (!subtreeSequence || subtreeSequence.length === 0) {
    return null;
  }

  if (!treesEqual(subtreeSequence[subtreeSequence.length - 1], transformed)) {
    return null;
  }

  for (i = 0; i < subtreeSequence.length; i++) {
    sequence.push(replaceSubtreeByPath(tree, path, subtreeSequence[i]));
  }

  return sequence;
}

function buildVerboseReduceSumSequence(tree, path, subtree, transformed) {
  var subtreeSequence = buildReduceSumSubtreeSequence(subtree);
  var sequence = [];
  var i;

  if (!subtreeSequence || subtreeSequence.length === 0) {
    return null;
  }

  if (!treesEqual(subtreeSequence[subtreeSequence.length - 1], transformed)) {
    return null;
  }

  for (i = 0; i < subtreeSequence.length; i++) {
    sequence.push(replaceSubtreeByPath(tree, path, subtreeSequence[i]));
  }

  return sequence;
}

function buildVerboseSimplifySequence(tree, path, subtree, transformed) {
  var subtreeSequence = buildSimplifySubtreeSequence(subtree);
  var sequence = [];
  var i;

  if (!subtreeSequence || subtreeSequence.length === 0) {
    return null;
  }

  if (!treesEqual(subtreeSequence[subtreeSequence.length - 1], transformed)) {
    return null;
  }

  for (i = 0; i < subtreeSequence.length; i++) {
    sequence.push(replaceSubtreeByPath(tree, path, subtreeSequence[i]));
  }

  return sequence;
}

function buildCondenseTermSubtreeSequence(subtree) {
  var current = cloneTree(subtree);
  var sequence = [];
  var arranged;
  var numericCondensed;
  var ratioSplit;
  var sideCondensed;
  var multIdPath;

  arranged = buildArrangedTermTree(current);
  if (!treesEqual(arranged, current)) {
    current = arranged;
    pushSequenceTree(sequence, current);
  }

  if (!(isArray(current) && current.length === 3 && current[0] === "/")) {
    numericCondensed = condenseTermNumericFactor(current);
    if (!treesEqual(numericCondensed, current)) {
      current = numericCondensed;
      pushSequenceTree(sequence, current);
    }

    ratioSplit = splitCondensedLeadingCoefficientByMultRatio(current);
    if (!treesEqual(ratioSplit, current)) {
      current = ratioSplit;
      pushSequenceTree(sequence, current);
    }
  }

  while (true) {
    sideCondensed = condenseExponentLawsOnTermSides(current);
    if (!treesEqual(sideCondensed, current)) {
      current = sideCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    if (!(isArray(current) && current.length === 3 && current[0] === "/")) {
      numericCondensed = condenseTermNumericFactor(current);
      if (!treesEqual(numericCondensed, current)) {
        current = numericCondensed;
        pushSequenceTree(sequence, current);
        continue;
      }
    }

    sideCondensed = simplifyNumericExponentsOnTermSides(current);
    if (!treesEqual(sideCondensed, current)) {
      current = sideCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    if (!(isArray(current) && current.length === 3 && current[0] === "/")) {
      numericCondensed = condenseTermNumericFactor(current);
      if (!treesEqual(numericCondensed, current)) {
        current = numericCondensed;
        pushSequenceTree(sequence, current);
        continue;
      }
    }

    break;
  }

  while (true) {
    multIdPath = findNextMultIdPath(current, "");
    if (multIdPath === null) {
      break;
    }
    current = applyRequiredTransformAtPath(current, multIdPath, getMultIdTransform, sequence);
    if (!current) {
      return sequence.length > 0 ? sequence : null;
    }
  }

  return sequence.length > 0 ? sequence : null;
}

function splitCondensedLeadingCoefficientByMultRatio(tree) {
  var parts = splitTermIntoNumeratorAndDenominator(tree);
  var numeratorFactors;
  var coefficientFactor;
  var remainingNumerator;
  var remainingRatio;
  var coefficientRatio;

  if (!parts.denominator) {
    return cloneTree(tree);
  }

  numeratorFactors = flattenProductFactors(parts.numerator);
  if (!numeratorFactors || numeratorFactors.length === 0 || !isTypedNumberLeaf(numeratorFactors[0])) {
    return cloneTree(tree);
  }

  coefficientFactor = cloneTree(numeratorFactors[0]);
  remainingNumerator = buildProductTree(numeratorFactors.slice(1)) || makeNumberNode(1, 1);
  remainingRatio = ["/", remainingNumerator, cloneTree(parts.denominator)];
  coefficientRatio = [
    "/",
    makeNumberNode(numberNodeNumerator(coefficientFactor), 1),
    makeNumberNode(numberNodeDenominator(coefficientFactor), 1)
  ];

  return ["*", coefficientRatio, remainingRatio];
}

function buildReduceTermSubtreeSequence(subtree) {
  var current;
  var sequence = [];
  var condensedSequence;
  var reducedSequence;
  var combinedSequence;
  var zeroPowerPath;
  var multIdPath;
  var startedAsProduct;
  var i;

  if (!isArray(subtree) || subtree.length === 0 || isTypedLeaf(subtree)) {
    return null;
  }

  startedAsProduct = subtree.length === 3 && subtree[0] === "*";
  current = startedAsProduct ? ["/", cloneTree(subtree), makeNumberNode(1, 1)] : cloneTree(subtree);

  condensedSequence = buildReduceInitialCondenseSequence(current);
  if (condensedSequence && condensedSequence.length > 0) {
    for (i = 0; i < condensedSequence.length; i++) {
      current = pushSequenceTree(sequence, condensedSequence[i]);
    }
  }

  reducedSequence = buildReduceNumericFrontSequence(current);
  if (reducedSequence && reducedSequence.length > 0) {
    for (i = 0; i < reducedSequence.length; i++) {
      current = pushSequenceTree(sequence, reducedSequence[i]);
    }
  }

  while (true) {
    reducedSequence = buildSingleReduceCommonFactorSequence(current);
    if (!reducedSequence || reducedSequence.length === 0) {
      break;
    }
    for (i = 0; i < reducedSequence.length; i++) {
      current = pushSequenceTree(sequence, reducedSequence[i]);
    }
  }

  combinedSequence = buildReduceFinalRatioCombineSequence(current);
  if (combinedSequence && combinedSequence.length > 0) {
    for (i = 0; i < combinedSequence.length; i++) {
      current = pushSequenceTree(sequence, combinedSequence[i]);
    }
  }

  while (true) {
    zeroPowerPath = findNextZeroPowerPath(current, "");
    if (zeroPowerPath === null) {
      break;
    }
    current = applyRequiredTransformAtPath(current, zeroPowerPath, getZeroPowerTransform, sequence);
    if (!current) {
      return sequence.length > 0 ? sequence : null;
    }
  }

  while (true) {
    multIdPath = findNextMultIdPath(current, "");
    if (multIdPath === null) {
      break;
    }
    current = applyRequiredTransformAtPath(current, multIdPath, getMultIdTransform, sequence);
    if (!current) {
      return sequence.length > 0 ? sequence : null;
    }
  }

  if (
    startedAsProduct &&
    isArray(current) &&
    current.length === 3 &&
    current[0] === "/" &&
    isOneLeaf(current[2])
  ) {
    current = getDivOneTransform(current);
    if (current) {
      pushSequenceTree(sequence, current);
    }
  }

  return sequence.length > 0 ? sequence : null;
}

function buildCondenseSumSubtreeSequence(subtree) {
  var current = cloneTree(subtree);
  var sequence = [];
  var arranged;
  var computed;
  var factored;

  arranged = buildArrangedSumTree(current);
  if (!treesEqual(arranged, current)) {
    current = arranged;
    pushSequenceTree(sequence, current);
  }

  computed = computeSumCoefficients(current);
  if (!treesEqual(computed, current)) {
    current = computed;
    pushSequenceTree(sequence, current);
  }

  factored = factorNumericGcdAcrossEntireSum(current);
  if (!treesEqual(factored, current)) {
    current = factored;
    pushSequenceTree(sequence, current);
  }

  while (true) {
    factored = factorCommonSymbolicAcrossEntireSum(current);
    if (treesEqual(factored, current)) {
      break;
    }
    current = factored;
    pushSequenceTree(sequence, current);
  }

  return sequence.length > 0 ? sequence : null;
}

function buildReduceSumSubtreeSequence(subtree) {
  var current = cloneTree(subtree);
  var sequence = [];
  var condenseSequence;
  var reduceSequence;
  var i;

  condenseSequence = buildCondenseSumSubtreeSequence(current);
  if (condenseSequence && condenseSequence.length > 0) {
    for (i = 0; i < condenseSequence.length; i++) {
      current = pushSequenceTree(sequence, condenseSequence[i]);
    }
  }

  if (canApplyReduceTermToRatioTree(current)) {
    reduceSequence = buildReduceTermSubtreeSequence(current);
    if (reduceSequence && reduceSequence.length > 0) {
      for (i = 0; i < reduceSequence.length; i++) {
        current = pushSequenceTree(sequence, reduceSequence[i]);
      }
    }
  }

  return sequence.length > 0 ? sequence : null;
}

function canApplyReduceTermToRatioTree(tree) {
  var context = getReduceTermRatioContext(tree);

  if (!context) {
    return false;
  }

  if (buildReduceNumericFrontSequence(tree)) {
    return true;
  }

  if (findReduceCommonPowerPair(context.ratio)) {
    return true;
  }

  return false;
}

function buildReduceInitialCondenseSequence(subtree) {
  var current = cloneTree(subtree);
  var sequence = [];
  var arranged;
  var divIdentityPath;
  var numericCondensed;
  var sideCondensed;
  var multIdPath;

  arranged = buildArrangedTermTree(current);
  if (!treesEqual(arranged, current)) {
    current = arranged;
    pushSequenceTree(sequence, current);
  }

  while (true) {
    divIdentityPath = findNextDivisionIdentityPath(current, "");
    if (divIdentityPath !== null) {
      current = applyRequiredTransformAtPath(current, divIdentityPath, getMultIdTransform, sequence);
      if (!current) {
        return sequence.length > 0 ? sequence : null;
      }
      continue;
    }

    sideCondensed = condenseExponentLawsOnTermSides(current);
    if (!treesEqual(sideCondensed, current)) {
      current = sideCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    numericCondensed = condenseNumericFactorsPreservingRatio(current);
    if (!treesEqual(numericCondensed, current)) {
      current = numericCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    sideCondensed = simplifyNumericExponentsOnTermSides(current);
    if (!treesEqual(sideCondensed, current)) {
      current = sideCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    numericCondensed = condenseNumericFactorsPreservingRatio(current);
    if (!treesEqual(numericCondensed, current)) {
      current = numericCondensed;
      pushSequenceTree(sequence, current);
      continue;
    }

    break;
  }

  while (true) {
    multIdPath = findNextMultIdPath(current, "");
    if (multIdPath === null) {
      break;
    }
    current = applyRequiredTransformAtPath(current, multIdPath, getMultIdTransform, sequence);
    if (!current) {
      return sequence.length > 0 ? sequence : null;
    }
  }

  return sequence.length > 0 ? sequence : null;
}

function condenseNumericFactorsPreservingRatio(tree) {
  var parts;
  var numerator;
  var denominator;

  if (!(isArray(tree) && tree.length === 3 && tree[0] === "/")) {
    return condenseTermNumericFactor(tree);
  }

  parts = splitTermIntoNumeratorAndDenominator(tree);
  numerator = condenseTermNumericFactor(parts.numerator);
  if (!treesEqual(numerator, parts.numerator)) {
    return ["/", numerator, cloneTree(parts.denominator)];
  }

  denominator = condenseTermNumericFactor(parts.denominator);
  if (!treesEqual(denominator, parts.denominator)) {
    return ["/", cloneTree(parts.numerator), denominator];
  }

  return cloneTree(tree);
}

function buildReduceNumericFrontSequence(tree) {
  var context = getReduceTermRatioContext(tree);
  var splitSubtree;
  var sequence = [];
  var current = cloneTree(tree);
  var numericPath;
  var numericSubtree;
  var computed;

  if (!context) {
    return null;
  }

  splitSubtree = buildReduceNumericSplitSubtree(context.ratio);
  if (!splitSubtree) {
    return null;
  }

  current = replaceSubtreeByPath(current, context.ratioPath, splitSubtree);
  pushSequenceTree(sequence, current);

  numericPath = context.ratioPath + "1";
  numericSubtree = getSubtreeByPath(current, numericPath);
  computed = getComputeTransform(numericSubtree);
  if (computed && !treesEqual(computed, numericSubtree)) {
    current = replaceSubtreeByPath(current, numericPath, computed);
    pushSequenceTree(sequence, current);
  }

  return sequence.length > 0 ? sequence : null;
}

function buildSingleReduceCommonFactorSequence(tree) {
  var context = getReduceTermRatioContext(tree);
  var pairInfo;
  var explicitOneRatio;
  var current = cloneTree(tree);
  var sequence = [];
  var splitSubtree;
  var factorRatioPath;
  var factorRatioSubtree;
  var exactIdentity;
  var transformedFactorRatio;
  var combinedSubtree;

  if (!context) {
    return null;
  }

  pairInfo = findReduceCommonPowerPair(context.ratio);
  if (!pairInfo) {
    return null;
  }

  explicitOneRatio = buildReduceExplicitOneNumeratorRatio(context.ratio, pairInfo.numeratorIndex, pairInfo.denominatorIndex);
  if (explicitOneRatio && !treesEqual(explicitOneRatio, context.ratio)) {
    current = replaceSubtreeByPath(current, context.ratioPath, explicitOneRatio);
    pushSequenceTree(sequence, current);
    context = getReduceTermRatioContext(current);
    if (!context) {
      return sequence.length > 0 ? sequence : null;
    }
    pairInfo = findReduceCommonPowerPair(context.ratio);
    if (!pairInfo) {
      return sequence.length > 0 ? sequence : null;
    }
  }

  splitSubtree = buildReduceSeparatedCommonFactorSubtree(context.ratio, pairInfo.numeratorIndex, pairInfo.denominatorIndex);
  if (!splitSubtree) {
    return sequence.length > 0 ? sequence : null;
  }

  current = replaceSubtreeByPath(current, context.ratioPath, splitSubtree);
  pushSequenceTree(sequence, current);

  factorRatioPath = context.ratioPath + "2";
  factorRatioSubtree = getSubtreeByPath(current, factorRatioPath);
  exactIdentity = getMultIdTransform(factorRatioSubtree);
  if (exactIdentity && !treesEqual(exactIdentity, factorRatioSubtree)) {
    current = replaceSubtreeByPath(current, factorRatioPath, exactIdentity);
    pushSequenceTree(sequence, current);
  } else {
    transformedFactorRatio = getReduceDivPowersTransform(factorRatioSubtree);
    if (!transformedFactorRatio) {
      return sequence.length > 0 ? sequence : null;
    }

    current = replaceSubtreeByPath(current, factorRatioPath, transformedFactorRatio);
    pushSequenceTree(sequence, current);
  }

  combinedSubtree = buildReduceReappliedMultRatioSubtree(getSubtreeByPath(current, context.ratioPath));
  if (!combinedSubtree) {
    return sequence.length > 0 ? sequence : null;
  }

  current = replaceSubtreeByPath(current, context.ratioPath, combinedSubtree);
  pushSequenceTree(sequence, current);

  return sequence;
}

function buildReduceFinalRatioCombineSequence(tree) {
  var transformed;

  if (!isNumericLeadingRatioProduct(tree)) {
    return null;
  }

  transformed = getMultRatioTransform(tree);
  if (!transformed || treesEqual(transformed, tree)) {
    return null;
  }

  return [transformed];
}

function pushSequenceTree(sequence, tree) {
  sequence.push(tree);
  return tree;
}

function applyRequiredTransformAtPath(tree, path, transformFn, sequence) {
  var subtree = getSubtreeByPath(tree, path);
  var transformed = transformFn(subtree);

  if (!transformed || treesEqual(transformed, subtree)) {
    return null;
  }

  tree = replaceSubtreeByPath(tree, path, transformed);
  pushSequenceTree(sequence, tree);
  return tree;
}

function condenseTermNumericFactor(tree) {
  var parts = splitTermIntoNumeratorAndDenominator(tree);
  var numeratorFactors = flattenProductFactors(parts.numerator);
  var denominatorFactors = parts.denominator ? flattenProductFactors(parts.denominator) : [];
  var numeratorNumeric = extractLeadingComputableNumericFactors(numeratorFactors);
  var denominatorNumeric = extractLeadingComputableNumericFactors(denominatorFactors);
  var coefficientTree;
  var rebuiltNumeratorFactors = [];
  var rebuiltDenominatorFactors = [];
  var rebuiltNumerator;
  var rebuiltDenominator;

  if (!numeratorNumeric.factor && !denominatorNumeric.factor) {
    return cloneTree(tree);
  }

  coefficientTree = computeExactNumberTree([
    "/",
    numeratorNumeric.factor || makeNumberNode(1, 1),
    denominatorNumeric.factor || makeNumberNode(1, 1)
  ]);
  if (!coefficientTree) {
    coefficientTree = [
      "/",
      cloneTree(numeratorNumeric.factor || makeNumberNode(1, 1)),
      cloneTree(denominatorNumeric.factor || makeNumberNode(1, 1))
    ];
  }

  if (!isOneLeaf(coefficientTree) || numeratorNumeric.remaining.length === 0) {
    rebuiltNumeratorFactors.push(cloneTree(coefficientTree));
  }
  rebuiltNumeratorFactors = rebuiltNumeratorFactors.concat(
    associateArrangedLikeBaseFactors(cloneTree(numeratorNumeric.remaining))
  );
  rebuiltDenominatorFactors = rebuiltDenominatorFactors.concat(
    associateArrangedLikeBaseFactors(cloneTree(denominatorNumeric.remaining))
  );

  rebuiltNumerator = buildProductTree(rebuiltNumeratorFactors) || makeNumberNode(1, 1);
  rebuiltDenominator = buildProductTree(rebuiltDenominatorFactors);

  if (!rebuiltDenominator) {
    return rebuiltNumerator;
  }

  return ["/", rebuiltNumerator, rebuiltDenominator];
}

function splitTermIntoNumeratorAndDenominator(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "/") {
    return {
      numerator: cloneTree(tree[1]),
      denominator: cloneTree(tree[2])
    };
  }

  return {
    numerator: cloneTree(tree),
    denominator: null
  };
}

function extractLeadingComputableNumericFactors(factors) {
  var leadingFactors = [];
  var remaining = cloneTree(factors);
  var factor = null;

  while (remaining.length > 0 && isComputableNumericFactor(remaining[0])) {
    leadingFactors.push(cloneTree(remaining[0]));
    remaining.shift();
  }

  if (leadingFactors.length > 0) {
    factor = buildProductTree(leadingFactors);
  }

  return {
    factor: factor,
    remaining: remaining
  };
}

function condenseExponentLawsOnTermSides(tree) {
  var parts = splitTermIntoNumeratorAndDenominator(tree);
  var numerator = expandSinglePowerProduct(parts.numerator);
  var denominator = parts.denominator ? expandSinglePowerProduct(parts.denominator) : null;

  if (!treesEqual(numerator, parts.numerator)) {
    if (denominator) {
      return ["/", numerator, cloneTree(parts.denominator)];
    }
    return numerator;
  }

  if (denominator && !treesEqual(denominator, parts.denominator)) {
    return ["/", cloneTree(parts.numerator), denominator];
  }

  numerator = condenseSingleExponentGroup(parts.numerator);
  denominator = parts.denominator ? condenseSingleExponentGroup(parts.denominator) : null;

  if (!treesEqual(numerator, parts.numerator)) {
    if (denominator) {
      return ["/", numerator, cloneTree(parts.denominator)];
    }
    return numerator;
  }

  if (denominator && !treesEqual(denominator, parts.denominator)) {
    return ["/", cloneTree(parts.numerator), denominator];
  }

  return cloneTree(tree);
}

function expandSinglePowerProduct(tree) {
  var powerProdPath = findNextPowerProductPath(tree, "");
  var subtree;
  var transformed;

  if (powerProdPath === null) {
    return cloneTree(tree);
  }

  subtree = getSubtreeByPath(tree, powerProdPath);
  transformed = getForwardPowerProdTransform(subtree);
  if (!transformed) {
    return cloneTree(tree);
  }

  return replaceSubtreeByPath(tree, powerProdPath, transformed);
}

function simplifyNumericExponentsOnTermSides(tree) {
  var parts = splitTermIntoNumeratorAndDenominator(tree);
  var numerator = simplifySingleNumericExponent(parts.numerator);
  var denominator = parts.denominator ? simplifySingleNumericExponent(parts.denominator) : null;

  if (!treesEqual(numerator, parts.numerator)) {
    if (denominator) {
      return ["/", numerator, cloneTree(parts.denominator)];
    }
    return numerator;
  }

  if (denominator && !treesEqual(denominator, parts.denominator)) {
    return ["/", cloneTree(parts.numerator), denominator];
  }

  return cloneTree(tree);
}

function condenseSingleExponentGroup(tree) {
  var groupPath = findNextCondensableExponentGroupPath(tree, "");
  var transformed;

  if (groupPath === null) {
    return cloneTree(tree);
  }

  transformed = buildCondensedPowerGroupTransform(getSubtreeByPath(tree, groupPath));
  if (!transformed) {
    return cloneTree(tree);
  }

  return replaceSubtreeByPath(tree, groupPath, transformed);
}

function simplifySingleNumericExponent(tree) {
  var exponentPath = findNextComputableExponentPath(tree, "");
  var exponentTree;
  var computed;

  if (exponentPath === null) {
    return cloneTree(tree);
  }

  exponentTree = getSubtreeByPath(tree, exponentPath);
  computed = getComputeTransform(exponentTree);
  if (!computed || treesEqual(computed, exponentTree)) {
    return cloneTree(tree);
  }

  return replaceSubtreeByPath(tree, exponentPath, computed);
}

function findNextCondensableExponentGroupPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (buildCondensedPowerGroupTransform(tree)) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextCondensableExponentGroupPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function findNextComputableExponentPath(tree, path) {
  var i;
  var nested;
  var computed;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (tree.length === 3 && tree[0] === "^") {
    computed = getComputeTransform(tree[2]);
    if (computed && !treesEqual(computed, tree[2])) {
      return path + "2";
    }
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextComputableExponentPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function findNextPowerProductPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (getForwardPowerProdTransform(tree)) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextPowerProductPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function buildCondensedPowerGroupTransform(tree) {
  var factors;
  var base;
  var exponentTree;
  var i;

  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  factors = flattenProductFactors(tree);
  if (factors.length < 2) {
    return null;
  }

  for (i = 0; i < factors.length; i++) {
    if (!(isArray(factors[i]) && factors[i].length === 3 && factors[i][0] === "^")) {
      return null;
    }
  }

  base = cloneTree(factors[0][1]);
  exponentTree = cloneTree(factors[0][2]);

  for (i = 1; i < factors.length; i++) {
    if (!treesEqual(factors[i][1], base)) {
      return null;
    }
    exponentTree = ["+", exponentTree, cloneTree(factors[i][2])];
  }

  return ["^", base, exponentTree];
}

function getForwardPowerProdTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "*"
  ) {
    return [
      "*",
      ["^", cloneTree(tree[1][1]), cloneTree(tree[2])],
      ["^", cloneTree(tree[1][2]), cloneTree(tree[2])]
    ];
  }

  return null;
}

function findNextMultIdPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (isMultIdMatch(tree)) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextMultIdPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function findNextDivisionIdentityPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (isMultIdMatchDivision(tree)) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextDivisionIdentityPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function findNextZeroPowerPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (isArray(tree) && tree.length === 3 && tree[0] === "^" && isZeroLeaf(tree[2])) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextZeroPowerPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function isComputableNumericFactor(tree) {
  var computed;

  if (isNumberLeaf(tree)) {
    return true;
  }

  computed = getComputeTransform(tree);
  return !!(computed && isNumberLeaf(computed));
}

function serializeTreeForSearch(tree) {
  return JSON.stringify(tree);
}

function clearSelectedSubtree() {
  if (isSelectionCleared()) {
    return;
  }
  TREE_UI_STATE.pendingPromptAction = "";
  TREE_UI_STATE.lastNonEmptyTreePath = "";
  ggbApplet.evalCommand(TREE_UI_STATE.locationName + ' = ""');
  setGeoGebraListValue(TREE_UI_STATE.subtreeName, []);
  updateSelectedNodeHighlight("");
  hideAllTransformationButtons();
  hidePromptControls();
}

function isSelectionCleared() {
  var selectedPath = getSelectedTreePath();
  var subtree = getOptionalGeoGebraListValue(TREE_UI_STATE.subtreeName);

  return (
    selectedPath === "" &&
    TREE_UI_STATE.pendingPromptAction === "" &&
    (!isArray(subtree) || subtree.length === 0)
  );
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
    subtree = getCurrentSelectedSubtree();
    states = getTransformationButtonStates(subtree);
  } catch (err) {
  }

  applyTransformationButtonStates(states);
  updatePromptBoxVisibility(subtree);
}

function getCurrentSelectedSubtree() {
  var tree;
  var rawPath = getSelectedTreePath();
  var path;
  if (rawPath !== "") {
    path = decodeStoredTreePath(rawPath);
    tree = getGeoGebraListValue(TREE_UI_STATE.treeName);
    return getSubtreeByPath(tree, path);
  }
  return [];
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

  setGeoGebraTextValue(TREE_UI_STATE.promptCaptionName, caption);
  setGeoGebraBooleanValue(TREE_UI_STATE.showPromptFlagName, visible);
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
    return isTypedNumberLeaf(subtree) ? formatNumberNode(subtree) : String(subtree[1]);
  }
  return "";
}

function hideAllTransformationButtons() {
  applyTransformationButtonStates(getHiddenTransformationButtonStates());
}

function hidePromptControls() {
  setGeoGebraTextValue(TREE_UI_STATE.promptCaptionName, "");
  setGeoGebraBooleanValue(TREE_UI_STATE.showPromptFlagName, false);
}

function canCommuteSubtree(tree) {
  return isArray(tree) && tree.length === 3 && (tree[0] === "+" || tree[0] === "*");
}

function getCurrentOperationHistory() {
  return getValidOperationHistory(getOptionalGeoGebraListValue(TREE_UI_STATE.historyName));
}

function getCurrentRedoHistory() {
  return getValidOperationHistory(getOptionalGeoGebraListValue(TREE_UI_STATE.redoHistoryName));
}

function canUndoOperation() {
  return getCurrentOperationHistory().length > 1;
}

function canRedoOperation() {
  return getCurrentRedoHistory().length > 0;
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

function getValidOperationHistory(history) {
  var out = [];
  var i;

  if (!isArray(history)) {
    return out;
  }

  for (i = 0; i < history.length; i++) {
    if (isValidOperationTree(history[i])) {
      out.push(cloneTree(history[i]));
    }
  }

  return out;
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

function canDecompSubtree(tree) {
  return isNumberLeaf(tree);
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

function canAddInvSubtree(tree) {
  return getAddInvTransform(tree) !== null || isZeroLeaf(tree);
}

function canMultInvSubtree(tree) {
  return getMultInvTransform(tree) !== null || isOneLeaf(tree);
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

function isRelationalSubtree(tree) {
  return isRelationalTree(tree);
}

function appendTreePath(path, step) {
  return String(path || "") + String(step);
}

function makeNodeReference(treeIndex, pathString) {
  return ["node", treeIndex, String(pathString || "")];
}

function isNodeReference(node) {
  return (
    isArray(node) &&
    node.length === 3 &&
    node[0] === "node" &&
    isIntegerValue(node[1]) &&
    node[1] >= 1 &&
    typeof node[2] === "string"
  );
}

function makeRestriction(op, nodeRef, rhsTree) {
  return [op, cloneTree(nodeRef), cloneTree(rhsTree)];
}

function isRestrictionEntry(node) {
  return (
    isArray(node) &&
    node.length === 3 &&
    isRelationalOperator(node[0]) &&
    isNodeReference(node[1]) &&
    isArray(node[2]) &&
    node[2].length > 0
  );
}

function getValidRestrictionSet(list) {
  var out = [];
  var i;

  if (!isArray(list)) {
    return out;
  }

  for (i = 0; i < list.length; i++) {
    if (isRestrictionEntry(list[i])) {
      out.push(cloneTree(list[i]));
    }
  }

  return out;
}

function getValidRestrictionHistory(history) {
  var out = [];
  var i;

  if (!isArray(history)) {
    return out;
  }

  for (i = 0; i < history.length; i++) {
    out.push(getValidRestrictionSet(history[i]));
  }

  return out;
}

function dedupeRestrictions(list) {
  var out = [];
  var i;
  var j;
  var found;

  for (i = 0; i < list.length; i++) {
    if (!isRestrictionEntry(list[i])) {
      continue;
    }
    found = false;
    for (j = 0; j < out.length; j++) {
      if (treesEqual(out[j], list[i])) {
        found = true;
        break;
      }
    }
    if (!found) {
      out.push(cloneTree(list[i]));
    }
  }

  return out;
}

function mergeRestrictionSets() {
  var merged = [];
  var i;
  var j;
  var current;

  for (i = 0; i < arguments.length; i++) {
    current = arguments[i];
    if (!isArray(current)) {
      continue;
    }
    for (j = 0; j < current.length; j++) {
      merged.push(cloneTree(current[j]));
    }
  }

  return dedupeRestrictions(merged);
}

function isDefinitelyNumericTree(tree) {
  if (!isArithmeticExpressionTree(tree)) {
    return false;
  }
  try {
    return isFiniteNumber(evaluateArithmeticTree(tree));
  } catch (err) {
    return false;
  }
}

function isDefinitelyNonZeroTree(tree) {
  if (!isDefinitelyNumericTree(tree)) {
    return false;
  }
  return !nearlyEqualNumbers(evaluateArithmeticTree(tree), 0);
}

function isRestrictionAlwaysTrue(restriction, operationHistory) {
  var leftTree;

  if (!isRestrictionEntry(restriction)) {
    return false;
  }
  if (!(restriction[0] === "!=" || restriction[0] === "≠")) {
    return false;
  }
  if (!isZeroLeaf(restriction[2])) {
    return false;
  }

  leftTree = resolveNodeReference(restriction[1], operationHistory);
  if (!leftTree) {
    return false;
  }

  return isDefinitelyNonZeroTree(leftTree);
}

function areRestrictionsSemanticallyEquivalent(left, right, operationHistory) {
  var leftTree;
  var rightTree;

  if (!isRestrictionEntry(left) || !isRestrictionEntry(right)) {
    return false;
  }
  if (left[0] !== right[0]) {
    return false;
  }
  if (!treesEqual(left[2], right[2])) {
    return false;
  }

  leftTree = resolveNodeReference(left[1], operationHistory);
  rightTree = resolveNodeReference(right[1], operationHistory);
  if (!leftTree || !rightTree) {
    return false;
  }

  return treesEqual(leftTree, rightTree);
}

function appendNewRestrictionsDeduped(baseRestrictions, newRestrictions, operationHistory) {
  var out = getValidRestrictionSet(baseRestrictions);
  var i;
  var j;
  var candidate;
  var seen;

  if (!isArray(newRestrictions)) {
    return out;
  }

  for (i = 0; i < newRestrictions.length; i++) {
    candidate = newRestrictions[i];
    if (!isRestrictionEntry(candidate)) {
      continue;
    }
    if (isRestrictionAlwaysTrue(candidate, operationHistory)) {
      continue;
    }

    seen = false;
    for (j = 0; j < out.length; j++) {
      if (
        treesEqual(out[j], candidate) ||
        areRestrictionsSemanticallyEquivalent(out[j], candidate, operationHistory)
      ) {
        seen = true;
        break;
      }
    }
    if (!seen) {
      out.push(cloneTree(candidate));
    }
  }

  return out;
}

function nodeReferenceToDisplay(ref) {
  var treeIndex = String(ref[1]);
  var path = String(ref[2] || "");
  var normalizedPath = path.indexOf(",") >= 0 ? path : path.split("").join(",");

  if (path === "") {
    return "[" + treeIndex + "]";
  }

  return "[" + treeIndex + "," + normalizedPath + "]";
}

function resolveNodeReference(ref, operationHistory) {
  var history = getValidOperationHistory(operationHistory);
  var treeIndex;
  var path;

  if (!isNodeReference(ref)) {
    return null;
  }

  treeIndex = ref[1];
  path = String(ref[2] || "").replace(/,/g, "");
  if (treeIndex < 1 || treeIndex > history.length) {
    return null;
  }

  return getSubtreeByPath(history[treeIndex - 1], path);
}

function scanTreeForRestrictions(tree, treeIndex) {
  var out = [];
  scanTreeForRestrictionsAtPath(tree, treeIndex, "", out);
  return dedupeRestrictions(out);
}

function scanTreeForRestrictionsAtPath(tree, treeIndex, path, out) {
  var i;
  var denominatorPath;
  var basePath;
  var exponentPath;

  if (!isArray(tree) || tree.length === 0) {
    return;
  }

  if (!isTypedLeaf(tree)) {
    for (i = 1; i < tree.length; i++) {
      scanTreeForRestrictionsAtPath(tree[i], treeIndex, appendTreePath(path, i), out);
    }
  }

  if (isTypedLeaf(tree)) {
    return;
  }

  if (tree.length === 3 && tree[0] === "/") {
    denominatorPath = appendTreePath(path, 2);
    out.push(makeRestriction("!=", makeNodeReference(treeIndex, denominatorPath), makeNumberNode(0, 1)));
  }

  if (tree.length === 3 && tree[0] === "^") {
    basePath = appendTreePath(path, 1);
    exponentPath = appendTreePath(path, 2);

    if (isZeroLeaf(tree[2])) {
      out.push(makeRestriction("!=", makeNodeReference(treeIndex, basePath), makeNumberNode(0, 1)));
    }

    if (isZeroLeaf(tree[1])) {
      out.push(makeRestriction(">", makeNodeReference(treeIndex, exponentPath), makeNumberNode(0, 1)));
    }
  }
}

function collectCommandRestrictions(commandName, previousTree, newTree, context) {
  var restrictions = [];
  var basePath = context && typeof context.path === "string" ? context.path : "";
  var factorPath;

  if (commandName === "MultProp") {
    factorPath = appendTreePath(appendTreePath(basePath, 1), 1);
    restrictions.push(makeRestriction("!=", makeNodeReference(context.treeIndex, factorPath), makeNumberNode(0, 1)));
  } else if (commandName === "DevProp") {
    factorPath = appendTreePath(appendTreePath(basePath, 1), 2);
    restrictions.push(makeRestriction("!=", makeNodeReference(context.treeIndex, factorPath), makeNumberNode(0, 1)));
  }

  return restrictions;
}

function getCurrentRestrictionHistory() {
  return getValidRestrictionHistory(getOptionalGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName));
}

function getCurrentRedoRestrictionHistory() {
  return getValidRestrictionHistory(getOptionalGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName));
}

function getCurrentRestrictionList() {
  return getValidRestrictionSet(getOptionalGeoGebraListValue(TREE_UI_STATE.restrictionListName));
}

function getLastRestrictionSet(history) {
  if (!isArray(history) || history.length === 0) {
    return [];
  }
  return getValidRestrictionSet(history[history.length - 1]);
}

function checkRestrictionViolation(restrictionList, operationHistory) {
  var i;

  for (i = 0; i < restrictionList.length; i++) {
    if (isRestrictionViolated(restrictionList[i], operationHistory)) {
      return true;
    }
  }

  return false;
}

function getFirstRestrictionViolationNode(restrictionList, operationHistory) {
  var i;
  var restriction;
  var nodeTree;

  for (i = 0; i < restrictionList.length; i++) {
    restriction = restrictionList[i];
    if (isRestrictionViolated(restriction, operationHistory)) {
      nodeTree = resolveNodeReference(restriction[1], operationHistory);
      return nodeTree ? cloneTree(nodeTree) : [];
    }
  }

  return [];
}

function updateRestrictionViolationState(restrictionList, operationHistory) {
  var violated = checkRestrictionViolation(restrictionList, operationHistory);
  var violationNode = violated ? getFirstRestrictionViolationNode(restrictionList, operationHistory) : [];
  setGeoGebraBooleanValue(TREE_UI_STATE.restrictionViolationName, violated);
  setGeoGebraListValue(TREE_UI_STATE.restrictionViolationNodeName, violationNode);
  setGeoGebraTextValue(
    TREE_UI_STATE.restrictionViolationTextName,
    violated && isArray(violationNode) && violationNode.length > 0
      ? treeToLatex(violationNode)
      : ""
  );
}

function isRestrictionViolated(restriction, operationHistory) {
  var leftTree;
  var leftValue;
  var rightValue;
  var op;

  if (!isRestrictionEntry(restriction)) {
    return false;
  }

  leftTree = resolveNodeReference(restriction[1], operationHistory);
  if (!leftTree || !isArithmeticExpressionTree(leftTree) || !isArithmeticExpressionTree(restriction[2])) {
    return false;
  }

  try {
    leftValue = evaluateArithmeticTree(leftTree);
    rightValue = evaluateArithmeticTree(restriction[2]);
  } catch (err) {
    return false;
  }

  op = restriction[0];
  if (op === "!=" || op === "≠") {
    return leftValue === rightValue;
  }
  if (op === "=") {
    return leftValue !== rightValue;
  }
  if (op === ">") {
    return !(leftValue > rightValue);
  }
  if (op === "<") {
    return !(leftValue < rightValue);
  }
  if (op === ">=" || op === "≥") {
    return !(leftValue >= rightValue);
  }
  if (op === "<=" || op === "≤") {
    return !(leftValue <= rightValue);
  }

  return false;
}

function restrictionToLatex(restriction) {
  return (
    "\\text{" +
    nodeReferenceToDisplay(restriction[1]) +
    "}" +
    latexForRelationalOperator(restriction[0]) +
    stripOuterVisualParens(treeToLatexAlwaysParen(restriction[2]))
  );
}

function restrictionListToLatex(list) {
  var parts = [];
  var i;

  for (i = 0; i < list.length; i++) {
    if (isRestrictionEntry(list[i])) {
      parts.push(restrictionToLatex(list[i]));
    }
  }

  return parts.join(",\\;");
}

function updateRestrictionText() {
  setGeoGebraTextValue(TREE_UI_STATE.restrictionTextName, restrictionListToLatex(getCurrentRestrictionList()));
}

function rebuildRestrictionHistoryFromOperationHistory(history) {
  var restrictionHistory = [];
  var currentSet = [];
  var intrinsicRestrictions;
  var i;

  for (i = 0; i < history.length; i++) {
    intrinsicRestrictions = scanTreeForRestrictions(history[i], i + 1);
    currentSet = mergeRestrictionSets(currentSet, intrinsicRestrictions);
    restrictionHistory.push(cloneTree(currentSet));
  }

  setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, restrictionHistory);
  setGeoGebraListValue(TREE_UI_STATE.restrictionListName, getLastRestrictionSet(restrictionHistory));
  updateRestrictionViolationState(getLastRestrictionSet(restrictionHistory), history);
  updateRestrictionText();
}

function rebuildCurrentRestrictionStateFromHistory() {
  var history = getCurrentOperationHistory();
  var restrictionHistory = getCurrentRestrictionHistory();
  var currentRestrictions;

  if (restrictionHistory.length !== history.length) {
    rebuildRestrictionHistoryFromOperationHistory(history);
    return;
  }

  currentRestrictions = getLastRestrictionSet(restrictionHistory);
  setGeoGebraListValue(TREE_UI_STATE.restrictionListName, currentRestrictions);
  updateRestrictionViolationState(currentRestrictions, history);
  updateRestrictionText();
}

function getAddIdTransform(tree) {
  if (isAddIdMatchRight(tree)) {
    return cloneTree(tree[1]);
  }
  if (isAddIdMatchLeft(tree)) {
    return cloneTree(tree[2]);
  }

  return ["+", cloneTree(tree), makeNumberNode(0, 1)];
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
  if (isMultIdMatchDivision(tree)) {
    return makeNumberNode(1, 1);
  }
  if (isMultIdMatchLeft(tree)) {
    return cloneTree(tree[2]);
  }
  if (isMultIdMatchRight(tree)) {
    return cloneTree(tree[1]);
  }

  return ["*", makeNumberNode(1, 1), cloneTree(tree)];
}

function getOnePowerTransform(tree) {
  if (isOnePowerMatch(tree)) {
    return cloneTree(tree[1]);
  }

  return ["^", cloneTree(tree), makeNumberNode(1, 1)];
}

function isMultIdMatch(tree) {
  return isMultIdMatchLeft(tree) || isMultIdMatchRight(tree) || isMultIdMatchDivision(tree);
}

function isMultIdMatchLeft(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "*" && isOneLeaf(tree[1]);
}

function isMultIdMatchRight(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "*" && isOneLeaf(tree[2]);
}

function isMultIdMatchDivision(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "/" && treesEqual(tree[1], tree[2]);
}

function isDivOneMatch(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "/" && isOneLeaf(tree[2]);
}

function isOnePowerMatch(tree) {
  return isArray(tree) && tree.length === 3 && tree[0] === "^" && isOneLeaf(tree[2]);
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

function makeExplicitUnitPower(tree) {
  return ["^", cloneTree(tree), makeNumberNode(1, 1)];
}

function buildProdPowersExpandedStep(tree) {
  if (getAdvancedVisibilityLevel() <= 1000 || !isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  if (
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "^" &&
    treesEqual(tree[1][1], tree[2]) &&
    !(isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "^")
  ) {
    return ["*", cloneTree(tree[1]), makeExplicitUnitPower(tree[2])];
  }

  if (
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "^" &&
    treesEqual(tree[2][1], tree[1]) &&
    !(isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "^")
  ) {
    return ["*", makeExplicitUnitPower(tree[1]), cloneTree(tree[2])];
  }

  return null;
}

function getProdPowersTransform(tree) {
  var expanded = buildProdPowersExpandedStep(tree);

  if (expanded) {
    return getProdPowersTransform(expanded);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "*" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "^" &&
    tree[2][0] === "^" &&
    treesEqual(tree[1][1], tree[2][1])
  ) {
    return [
      "^",
      cloneTree(tree[1][1]),
      ["+", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "+"
  ) {
    return [
      "*",
      ["^", cloneTree(tree[1]), cloneTree(tree[2][1])],
      ["^", cloneTree(tree[1]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getPowerPowersTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "^"
  ) {
    return [
      "^",
      cloneTree(tree[1][1]),
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "*"
  ) {
    return [
      "^",
      ["^", cloneTree(tree[1]), cloneTree(tree[2][1])],
      cloneTree(tree[2][2])
    ];
  }

  return null;
}

function getPowerProdTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "*"
  ) {
    return [
      "*",
      ["^", cloneTree(tree[1][1]), cloneTree(tree[2])],
      ["^", cloneTree(tree[1][2]), cloneTree(tree[2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "*" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "^" &&
    tree[2][0] === "^" &&
    treesEqual(tree[1][2], tree[2][2])
  ) {
    return [
      "^",
      ["*", cloneTree(tree[1][1]), cloneTree(tree[2][1])],
      cloneTree(tree[1][2])
    ];
  }

  return null;
}

function getOpposTransform(tree) {
  if (isArray(tree) && tree.length === 2 && tree[0] === "neg") {
    return ["*", makeNumberNode(-1, 1), cloneTree(tree[1])];
  }

  if (isArray(tree) && tree.length === 3 && tree[0] === "*" && isNegativeOneLeaf(tree[1])) {
    return ["neg", cloneTree(tree[2])];
  }

  return null;
}

function getComputeTransform(tree) {
  return computeExactNumberTree(tree);
}

function getDecompTransform(tree) {
  return null;
}

function getPromptedDecompTransform(tree) {
  var nodeValue = formatNumberNode(tree);
  var expected = evaluateArithmeticTree(tree);
  var expressionTree;
  var expressionValue;
  var source;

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
    result = numberNodeNumerator(tree) / numberNodeDenominator(tree);
    if (!isFiniteNumber(result)) {
      throw new Error("Not finite");
    }
    return result;
  }

  if (isConstantLeaf(tree, "e")) {
    return Math.E;
  }

  if (isConstantLeaf(tree, "\u03C0")) {
    return Math.PI;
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
    return ["*", ["/", makeNumberNode(1, 1), cloneTree(tree[2])], cloneTree(tree[1])];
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

function getDivOneTransform(tree) {
  if (isDivOneMatch(tree)) {
    return cloneTree(tree[1]);
  }

  return ["/", cloneTree(tree), makeNumberNode(1, 1)];
}

function getInverseProdTransform(tree) {
  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  if (
    tree[0] === "/" &&
    isOneLeaf(tree[1]) &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "*"
  ) {
    return [
      "*",
      ["/", makeNumberNode(1, 1), cloneTree(tree[2][1])],
      ["/", makeNumberNode(1, 1), cloneTree(tree[2][2])]
    ];
  }

  if (
    tree[0] === "*" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "/" &&
    tree[2][0] === "/" &&
    isOneLeaf(tree[1][1]) &&
    isOneLeaf(tree[2][1])
  ) {
    return [
      "/",
      makeNumberNode(1, 1),
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getArrangeTermTransform(tree) {
  var arranged;

  if (!tree || !isArray(tree)) {
    return null;
  }

  arranged = buildArrangedTermTree(tree);
  if (treesEqual(arranged, tree)) {
    return null;
  }

  return arranged;
}

function getArrangeSumTransform(tree) {
  var arranged;

  if (!tree || !isArray(tree)) {
    return null;
  }

  arranged = buildArrangedSumTree(tree);
  if (treesEqual(arranged, tree)) {
    return null;
  }

  return arranged;
}

function getCondenseTermTransform(tree) {
  var sequence = buildCondenseTermSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function getCondenseSumTransform(tree) {
  var sequence = buildCondenseSumSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function getReduceTermTransform(tree) {
  var sequence = buildReduceTermSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function getReduceSumTransform(tree) {
  var sequence = buildReduceSumSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function getSimplifyTransform(tree) {
  var sequence;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return null;
  }

  sequence = buildSimplifySubtreeSequence(tree);
  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function getCleanUpTransform(tree) {
  var sequence = buildCleanUpSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return cloneTree(sequence[sequence.length - 1]);
}

function buildSimplifySubtreeSequence(tree) {
  var current;
  var sequence = [];
  var cleanupSequence;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return sequence;
  }

  sequence = buildSimplifyNoCleanUpSubtreeSequence(tree);
  current = sequence.length > 0 ? sequence[sequence.length - 1] : tree;

  cleanupSequence = buildCleanUpSubtreeSequence(current);
  if (cleanupSequence && cleanupSequence.length > 0) {
    for (var i = 0; i < cleanupSequence.length; i++) {
      current = pushSequenceTree(sequence, cleanupSequence[i]);
    }
  }

  return sequence;
}

function createSimplifyNoCleanUpContext() {
  return {
    sequenceCache: Object.create(null),
    previewCache: Object.create(null)
  };
}

function buildSimplifyNoCleanUpSubtreeSequence(tree) {
  return buildSimplifyNoCleanUpSubtreeSequenceWithContext(tree, createSimplifyNoCleanUpContext());
}

function buildSimplifyNoCleanUpSubtreeSequenceWithContext(tree, context) {
  var key;
  var current;
  var next;
  var currentPreview;
  var nextPreview;
  var sequence = [];
  var iterations = 0;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return sequence;
  }

  key = serializeTreeForSearch(tree);
  if (Object.prototype.hasOwnProperty.call(context.sequenceCache, key)) {
    return context.sequenceCache[key];
  }

  current = cloneTree(tree);
  while (iterations < 50) {
    next = buildSimplifyNoCleanUpSinglePassTree(current, sequence, context);
    currentPreview = getCleanUpPreviewTree(current, context);
    nextPreview = getCleanUpPreviewTree(next, context);
    if (treesEqual(next, current) || treesEqual(nextPreview, currentPreview)) {
      break;
    }
    current = next;
    iterations += 1;
  }

  context.sequenceCache[key] = sequence;
  return sequence;
}

function pushSimplifySequenceStep(sequence, current, nextTree) {
  if (treesEqual(nextTree, current)) {
    return current;
  }

  pushSequenceTree(sequence, nextTree);
  return nextTree;
}

function getCleanUpPreviewTree(tree, context) {
  var key;
  var current;
  var cleanupSequence;

  if (context) {
    key = serializeTreeForSearch(tree);
    if (Object.prototype.hasOwnProperty.call(context.previewCache, key)) {
      return context.previewCache[key];
    }
  }

  current = cloneTree(tree);
  cleanupSequence = buildCleanUpSubtreeSequence(current);

  if (cleanupSequence && cleanupSequence.length > 0) {
    current = cleanupSequence[cleanupSequence.length - 1];
  }

  if (context) {
    context.previewCache[key] = current;
  }
  return current;
}

function buildSimplifyNoCleanUpSinglePassTree(tree, sequence, context) {
  var current;
  var leftSequence;
  var rightSequence;
  var leftFinal;
  var rightFinal;
  var reduceSequence;
  var i;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return cloneTree(tree);
  }

  current = cloneTree(tree);

  if (current.length === 2) {
    leftSequence = buildSimplifyNoCleanUpSubtreeSequenceWithContext(current[1], context);
    if (leftSequence.length > 0) {
      leftFinal = leftSequence[leftSequence.length - 1];
      if (!treesEqual(leftFinal, current[1])) {
        for (i = 0; i < leftSequence.length; i++) {
          current = pushSimplifySequenceStep(sequence, current, replaceNodeChild(current, 1, leftSequence[i]));
        }
      }
    }
    return current;
  }

  if (current.length !== 3) {
    return current;
  }

  leftSequence = buildSimplifyNoCleanUpSubtreeSequenceWithContext(current[1], context);
  if (leftSequence.length > 0) {
    leftFinal = leftSequence[leftSequence.length - 1];
    if (!treesEqual(leftFinal, current[1])) {
      for (i = 0; i < leftSequence.length; i++) {
        current = pushSimplifySequenceStep(sequence, current, replaceNodeChild(current, 1, leftSequence[i]));
      }
    }
  }

  rightSequence = buildSimplifyNoCleanUpSubtreeSequenceWithContext(current[2], context);
  if (rightSequence.length > 0) {
    rightFinal = rightSequence[rightSequence.length - 1];
    if (!treesEqual(rightFinal, current[2])) {
      for (i = 0; i < rightSequence.length; i++) {
        current = pushSimplifySequenceStep(sequence, current, replaceNodeChild(current, 2, rightSequence[i]));
      }
    }
  }

  reduceSequence = null;
  if (current[0] === "*" || current[0] === "/" || current[0] === "^") {
    reduceSequence = buildReduceTermSubtreeSequence(current);
  } else if (current[0] === "+" || current[0] === "-") {
    reduceSequence = buildReduceSumSubtreeSequence(current);
  }

  if (reduceSequence && reduceSequence.length > 0) {
    for (i = 0; i < reduceSequence.length; i++) {
      current = pushSimplifySequenceStep(sequence, current, reduceSequence[i]);
    }
  }

  return current;
}

function buildVerboseCleanUpSequence(tree) {
  var sequence = buildCleanUpSubtreeSequence(tree);

  if (!sequence || sequence.length === 0) {
    return null;
  }

  return [cloneTree(sequence[sequence.length - 1])];
}

function buildCleanUpSubtreeSequence(tree) {
  var current = cloneTree(tree);
  var sequence = [];
  var path;
  var subtreeAtPath;
  var transformed;
  var iterations = 0;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  while (iterations < 100) {
    path = findNextCleanUpPath(current, "");
    if (path === null) {
      break;
    }

    subtreeAtPath = getSubtreeByPath(current, path);
    transformed = getCleanUpStepTransform(subtreeAtPath);
    if (!transformed || treesEqual(transformed, subtreeAtPath)) {
      break;
    }

    current = replaceSubtreeByPath(current, path, transformed);
    pushSequenceTree(sequence, current);
    iterations += 1;
  }

  return sequence.length > 0 ? sequence : null;
}

function findNextCleanUpPath(tree, path) {
  var i;
  var nested;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return null;
  }

  if (getCleanUpStepTransform(tree) !== null) {
    return path;
  }

  for (i = 1; i < tree.length; i++) {
    nested = findNextCleanUpPath(tree[i], path + String(i));
    if (nested !== null) {
      return nested;
    }
  }

  return null;
}

function getCleanUpStepTransform(tree) {
  if (isAddIdMatch(tree)) {
    return getAddIdTransform(tree);
  }
  if (isMultIdMatch(tree)) {
    return getMultIdTransform(tree);
  }
  if (isDivOneMatch(tree)) {
    return getDivOneTransform(tree);
  }
  if (isOnePowerMatch(tree)) {
    return getOnePowerTransform(tree);
  }
  if (isNumericZeroPowerMatch(tree)) {
    return getZeroPowerTransform(tree);
  }
  return null;
}

function isNumericZeroPowerMatch(tree) {
  return (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isZeroLeaf(tree[2]) &&
    isTypedNumberLeaf(tree[1])
  );
}

function trimSimplifiedTree(tree) {
  var left;
  var right;

  if (!isArray(tree) || isTypedLeaf(tree)) {
    return cloneTree(tree);
  }

  if (tree.length === 2) {
    return [tree[0], trimSimplifiedTree(tree[1])];
  }

  if (tree.length !== 3) {
    return cloneTree(tree);
  }

  left = trimSimplifiedTree(tree[1]);
  right = trimSimplifiedTree(tree[2]);

  if (tree[0] === "^" && isOneLeaf(right)) {
    return left;
  }

  if (tree[0] === "*") {
    if (isOneLeaf(left)) {
      return right;
    }
    if (isOneLeaf(right)) {
      return left;
    }
  }

  if (tree[0] === "+") {
    if (isZeroLeaf(left)) {
      return right;
    }
    if (isZeroLeaf(right)) {
      return left;
    }
  }

  if (tree[0] === "-" && isZeroLeaf(right)) {
    return left;
  }

  if (tree[0] === "/" && isOneLeaf(right)) {
    return left;
  }

  return [tree[0], left, right];
}

function getInvInvTransform(tree) {
  if (isArray(tree) && tree.length === 2 && tree[0] === "neg" && isArray(tree[1]) && tree[1].length === 2 && tree[1][0] === "neg") {
    return cloneTree(tree[1][1]);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isOneLeaf(tree[1]) &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "/" &&
    isOneLeaf(tree[2][1])
  ) {
    return cloneTree(tree[2][2]);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "^" &&
    isNegativeOneLeaf(tree[1][2]) &&
    isNegativeOneLeaf(tree[2])
  ) {
    return cloneTree(tree[1][1]);
  }

  return null;
}

function normalizeRatioFactor(node, allowImplicit) {
  if (isArray(node) && node.length === 3 && node[0] === "/") {
    return cloneTree(node);
  }

  if (!allowImplicit) {
    return null;
  }

  if (isTypedNumberLeaf(node)) {
    return [
      "/",
      makeNumberNode(numberNodeNumerator(node), 1),
      makeNumberNode(numberNodeDenominator(node), 1)
    ];
  }

  if (isArray(node)) {
    return ["/", cloneTree(node), makeNumberNode(1, 1)];
  }

  return null;
}

function buildMultRatioExpandedStep(tree) {
  var allowImplicit = getAdvancedVisibilityLevel() > 1000;
  var leftRatio;
  var rightRatio;

  if (!allowImplicit || !isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  leftRatio = normalizeRatioFactor(tree[1], true);
  rightRatio = normalizeRatioFactor(tree[2], true);

  if (!leftRatio || !rightRatio) {
    return null;
  }
  if (
    isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "/" &&
    isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "/"
  ) {
    return null;
  }

  return ["*", leftRatio, rightRatio];
}

function getMultRatioTransform(tree) {
  var allowImplicit = getAdvancedVisibilityLevel() > 1000;
  var leftRatio;
  var rightRatio;
  var expanded = buildMultRatioExpandedStep(tree);

  if (expanded) {
    return getMultRatioTransform(expanded);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "*"
  ) {
    leftRatio = normalizeRatioFactor(tree[1], allowImplicit);
    rightRatio = normalizeRatioFactor(tree[2], allowImplicit);

    if (!leftRatio || !rightRatio) {
      return null;
    }

    return [
      "/",
      ["*", cloneTree(leftRatio[1]), cloneTree(rightRatio[1])],
      ["*", cloneTree(leftRatio[2]), cloneTree(rightRatio[2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "*" &&
    tree[2][0] === "*"
  ) {
    return [
      "*",
      ["/", cloneTree(tree[1][1]), cloneTree(tree[2][1])],
      ["/", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getAddRatioTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "+" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "/" &&
    tree[2][0] === "/"
  ) {
    return [
      "/",
      [
        "+",
        ["*", cloneTree(tree[1][1]), cloneTree(tree[2][2])],
        ["*", cloneTree(tree[2][1]), cloneTree(tree[1][2])]
      ],
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getSubRatioTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "-" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "/" &&
    tree[2][0] === "/"
  ) {
    return [
      "/",
      [
        "-",
        ["*", cloneTree(tree[1][1]), cloneTree(tree[2][2])],
        ["*", cloneTree(tree[2][1]), cloneTree(tree[1][2])]
      ],
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function buildDivRatioExpandedStep(tree) {
  var allowImplicit = getAdvancedVisibilityLevel() > 1000;
  var leftRatio;
  var rightRatio;

  if (!allowImplicit || !isArray(tree) || tree.length !== 3 || tree[0] !== "/") {
    return null;
  }

  leftRatio = normalizeRatioFactor(tree[1], true);
  rightRatio = normalizeRatioFactor(tree[2], true);

  if (!leftRatio || !rightRatio) {
    return null;
  }
  if (
    isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "/" &&
    isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "/"
  ) {
    return null;
  }

  return ["/", leftRatio, rightRatio];
}

function getDivRatioTransform(tree) {
  var allowImplicit = getAdvancedVisibilityLevel() > 1000;
  var leftRatio;
  var rightRatio;
  var expanded = buildDivRatioExpandedStep(tree);

  if (expanded) {
    return getDivRatioTransform(expanded);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/"
  ) {
    leftRatio = normalizeRatioFactor(tree[1], allowImplicit);
    rightRatio = normalizeRatioFactor(tree[2], allowImplicit);

    if (leftRatio && rightRatio) {
      return [
        "/",
        ["*", cloneTree(leftRatio[1]), cloneTree(rightRatio[2])],
        ["*", cloneTree(leftRatio[2]), cloneTree(rightRatio[1])]
      ];
    }
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "/" &&
    tree[2][0] === "/"
  ) {
    return [
      "/",
      ["*", cloneTree(tree[1][1]), cloneTree(tree[2][2])],
      ["*", cloneTree(tree[1][2]), cloneTree(tree[2][1])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "*" &&
    tree[2][0] === "*"
  ) {
    return [
      "/",
      ["/", cloneTree(tree[1][1]), cloneTree(tree[2][1])],
      ["/", cloneTree(tree[2][2]), cloneTree(tree[1][2])]
    ];
  }

  return null;
}

function makeExplicitLeftUnitProduct(tree) {
  return ["*", cloneTree(tree), makeNumberNode(1, 1)];
}

function makeExplicitRightUnitProduct(tree) {
  return ["*", makeNumberNode(1, 1), cloneTree(tree)];
}

function buildDistribLExpandedStep(tree) {
  if (getAdvancedVisibilityLevel() <= 1000 || !isArray(tree) || tree.length !== 3 || tree[0] !== "+") {
    return null;
  }

  if (
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "*" &&
    treesEqual(tree[1][1], tree[2]) &&
    !(isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "*")
  ) {
    return ["+", cloneTree(tree[1]), makeExplicitLeftUnitProduct(tree[2])];
  }

  if (
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "*" &&
    treesEqual(tree[2][1], tree[1]) &&
    !(isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "*")
  ) {
    return ["+", makeExplicitLeftUnitProduct(tree[1]), cloneTree(tree[2])];
  }

  return null;
}

function buildDivPowersExpandedStep(tree) {
  if (getAdvancedVisibilityLevel() <= 1000 || !isArray(tree) || tree.length !== 3 || tree[0] !== "/") {
    return null;
  }

  if (
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "^" &&
    treesEqual(tree[1][1], tree[2]) &&
    !(isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "^")
  ) {
    return ["/", cloneTree(tree[1]), makeExplicitUnitPower(tree[2])];
  }

  if (
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "^" &&
    treesEqual(tree[2][1], tree[1]) &&
    !(isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "^")
  ) {
    return ["/", makeExplicitUnitPower(tree[1]), cloneTree(tree[2])];
  }

  return null;
}

function buildDistribRExpandedStep(tree) {
  if (getAdvancedVisibilityLevel() <= 1000 || !isArray(tree) || tree.length !== 3 || tree[0] !== "+") {
    return null;
  }

  if (
    isArray(tree[1]) &&
    tree[1].length === 3 &&
    tree[1][0] === "*" &&
    treesEqual(tree[1][2], tree[2]) &&
    !(isArray(tree[2]) && tree[2].length === 3 && tree[2][0] === "*")
  ) {
    return ["+", cloneTree(tree[1]), makeExplicitRightUnitProduct(tree[2])];
  }

  if (
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "*" &&
    treesEqual(tree[2][2], tree[1]) &&
    !(isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "*")
  ) {
    return ["+", makeExplicitRightUnitProduct(tree[1]), cloneTree(tree[2])];
  }

  return null;
}

function getDivPowersTransform(tree) {
  var diff;
  var expanded = buildDivPowersExpandedStep(tree);

  if (expanded) {
    return getDivPowersTransform(expanded);
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "^" &&
    tree[2][0] === "^" &&
    treesEqual(tree[1][1], tree[2][1])
  ) {
    if (isIntegerNumberLeaf(tree[1][2]) && isIntegerNumberLeaf(tree[2][2])) {
      diff = numberNodeNumerator(tree[1][2]) - numberNodeNumerator(tree[2][2]);
      if (diff < 0) {
        return [
          "/",
          makeNumberNode(1, 1),
          ["^", cloneTree(tree[1][1]), makeNumberNode(-diff, 1)]
        ];
      }
    }

    return [
      "^",
      cloneTree(tree[1][1]),
      ["-", cloneTree(tree[1][2]), cloneTree(tree[2][2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "-"
  ) {
    return [
      "/",
      ["^", cloneTree(tree[1]), cloneTree(tree[2][1])],
      ["^", cloneTree(tree[1]), cloneTree(tree[2][2])]
    ];
  }

  return null;
}

function getPowerOppTransform(tree) {
  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isOneLeaf(tree[1]) &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "^"
  ) {
    return [
      "^",
      cloneTree(tree[2][1]),
      ["neg", cloneTree(tree[2][2])]
    ];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "^" &&
    isArray(tree[2]) &&
    tree[2].length === 2 &&
    tree[2][0] === "neg"
  ) {
    return ["/", makeNumberNode(1, 1), ["^", cloneTree(tree[1]), cloneTree(tree[2][1])]];
  }

  return null;
}

function getReduceTermRatioContext(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "/") {
    return {
      ratioPath: "",
      ratio: cloneTree(tree)
    };
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "*" &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "/"
  ) {
    return {
      ratioPath: "2",
      ratio: cloneTree(tree[2])
    };
  }

  return null;
}

function buildReduceNumericSplitSubtree(ratioTree) {
  var numeratorFactors;
  var denominatorFactors;
  var numeratorRest;
  var denominatorRest;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return null;
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  if (
    numeratorFactors.length === 0 ||
    denominatorFactors.length === 0 ||
    !isComputableNumericFactor(numeratorFactors[0]) ||
    !isComputableNumericFactor(denominatorFactors[0])
  ) {
    return null;
  }

  numeratorRest = buildProductTree(numeratorFactors.slice(1)) || makeNumberNode(1, 1);
  denominatorRest = buildProductTree(denominatorFactors.slice(1)) || makeNumberNode(1, 1);

  return [
    "*",
    ["/", cloneTree(numeratorFactors[0]), cloneTree(denominatorFactors[0])],
    ["/", numeratorRest, denominatorRest]
  ];
}

function findReduceCommonPowerPair(ratioTree) {
  var numeratorFactors;
  var denominatorFactors;
  var numeratorInfo;
  var denominatorInfo;
  var i;
  var j;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return null;
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  for (i = 0; i < numeratorFactors.length; i++) {
    if (isComputableNumericFactor(numeratorFactors[i])) {
      continue;
    }
    numeratorInfo = getPowerFactorInfo(numeratorFactors[i]);
    if (!numeratorInfo) {
      continue;
    }
    for (j = 0; j < denominatorFactors.length; j++) {
      if (isComputableNumericFactor(denominatorFactors[j])) {
        continue;
      }
      denominatorInfo = getPowerFactorInfo(denominatorFactors[j]);
      if (!denominatorInfo) {
        continue;
      }
      if (treesEqual(numeratorInfo.base, denominatorInfo.base)) {
        return {
          numeratorIndex: i,
          denominatorIndex: j
        };
      }
    }
  }

  return null;
}

function buildReduceFrontMovedRatio(ratioTree, numeratorIndex, denominatorIndex) {
  var numeratorFactors;
  var denominatorFactors;
  var numeratorFactor;
  var denominatorFactor;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return cloneTree(ratioTree);
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  if (
    numeratorIndex < 0 ||
    numeratorIndex >= numeratorFactors.length ||
    denominatorIndex < 0 ||
    denominatorIndex >= denominatorFactors.length
  ) {
    return cloneTree(ratioTree);
  }

  numeratorFactor = numeratorFactors.splice(numeratorIndex, 1)[0];
  denominatorFactor = denominatorFactors.splice(denominatorIndex, 1)[0];
  numeratorFactors.unshift(numeratorFactor);
  denominatorFactors.unshift(denominatorFactor);

  return [
    "/",
    buildProductTree(numeratorFactors) || makeNumberNode(1, 1),
    buildProductTree(denominatorFactors) || makeNumberNode(1, 1)
  ];
}

function buildReduceFrontPowerSplitSubtree(ratioTree) {
  var numeratorFactors;
  var denominatorFactors;
  var numeratorRest;
  var denominatorRest;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return null;
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  if (numeratorFactors.length === 0 || denominatorFactors.length === 0) {
    return null;
  }

  numeratorRest = buildProductTree(numeratorFactors.slice(1)) || makeNumberNode(1, 1);
  denominatorRest = buildProductTree(denominatorFactors.slice(1)) || makeNumberNode(1, 1);

  return [
    "*",
    ["/", cloneTree(numeratorFactors[0]), cloneTree(denominatorFactors[0])],
    ["/", numeratorRest, denominatorRest]
  ];
}

function buildReduceSeparatedCommonFactorSubtree(ratioTree, numeratorIndex, denominatorIndex) {
  var numeratorFactors;
  var denominatorFactors;
  var commonNumeratorFactor;
  var commonDenominatorFactor;
  var numeratorRest;
  var denominatorRest;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return null;
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  if (
    numeratorIndex < 0 ||
    numeratorIndex >= numeratorFactors.length ||
    denominatorIndex < 0 ||
    denominatorIndex >= denominatorFactors.length
  ) {
    return null;
  }

  commonNumeratorFactor = cloneTree(numeratorFactors.splice(numeratorIndex, 1)[0]);
  commonDenominatorFactor = cloneTree(denominatorFactors.splice(denominatorIndex, 1)[0]);
  numeratorRest = buildProductTree(numeratorFactors) || makeNumberNode(1, 1);
  denominatorRest = buildProductTree(denominatorFactors) || makeNumberNode(1, 1);

  return [
    "*",
    ["/", numeratorRest, denominatorRest],
    ["/", commonNumeratorFactor, commonDenominatorFactor]
  ];
}

function buildReduceExplicitOneNumeratorRatio(ratioTree, numeratorIndex, denominatorIndex) {
  var numeratorFactors;
  var denominatorFactors;

  if (!isArray(ratioTree) || ratioTree.length !== 3 || ratioTree[0] !== "/") {
    return null;
  }

  numeratorFactors = flattenProductFactors(ratioTree[1]);
  denominatorFactors = flattenProductFactors(ratioTree[2]);

  if (
    numeratorFactors.length !== 1 ||
    denominatorFactors.length <= 1 ||
    numeratorIndex !== 0 ||
    denominatorIndex < 0 ||
    denominatorIndex >= denominatorFactors.length
  ) {
    return cloneTree(ratioTree);
  }

  return [
    "/",
    ["*", makeNumberNode(1, 1), cloneTree(numeratorFactors[0])],
    cloneTree(ratioTree[2])
  ];
}

function getReduceDivPowersTransform(tree) {
  var diff;

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isArray(tree[1]) &&
    isArray(tree[2]) &&
    tree[1].length === 3 &&
    tree[2].length === 3 &&
    tree[1][0] === "^" &&
    tree[2][0] === "^" &&
    treesEqual(tree[1][1], tree[2][1]) &&
    isIntegerNumberLeaf(tree[1][2]) &&
    isIntegerNumberLeaf(tree[2][2])
  ) {
    diff = numberNodeNumerator(tree[1][2]) - numberNodeNumerator(tree[2][2]);
    if (diff < 0) {
      return [
        "/",
        makeNumberNode(1, 1),
        ["^", cloneTree(tree[1][1]), makeNumberNode(-diff, 1)]
      ];
    }
    return ["^", cloneTree(tree[1][1]), makeNumberNode(diff, 1)];
  }

  return getDivPowersTransform(tree);
}

function buildReduceReappliedMultRatioSubtree(tree) {
  var firstFactor;
  var secondFactor;
  var forward;
  var numerator;
  var denominator;

  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  firstFactor = cloneTree(tree[1]);
  secondFactor = cloneTree(tree[2]);

  if (!(isArray(secondFactor) && secondFactor.length === 3 && secondFactor[0] === "/")) {
    return null;
  }

  if (isArray(firstFactor) && firstFactor.length === 3 && firstFactor[0] === "/") {
    forward = getMultRatioTransform(["*", firstFactor, secondFactor]);
    return forward ? forward : null;
  }

  numerator = buildProductTree([cloneTree(firstFactor), cloneTree(secondFactor[1])]) || cloneTree(firstFactor);
  denominator = cloneTree(secondFactor[2]);

  if (isOneLeaf(denominator)) {
    return numerator;
  }

  return ["/", numerator, denominator];
}

function isNumericLeadingRatioProduct(tree) {
  return (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "*" &&
    isNumericRatioLikeFactor(tree[1]) &&
    isArray(tree[2]) &&
    tree[2].length === 3 &&
    tree[2][0] === "/" &&
    !isOneLeaf(tree[2][2])
  );
}

function isNumericRatioLikeFactor(tree) {
  return isTypedNumberLeaf(tree) || isPureNumericRatio(tree);
}

function isPureNumericRatio(tree) {
  return (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isTypedNumberLeaf(tree[1]) &&
    isTypedNumberLeaf(tree[2])
  );
}

function flattenProductFactors(tree) {
  var cache = getTraversalCache("productFlattenCache");
  var key = serializeTreeForSearch(tree);
  var out = [];

  if (Object.prototype.hasOwnProperty.call(cache, key)) {
    return cloneTree(cache[key]);
  }

  function visit(node) {
    if (isArray(node) && node.length === 3 && node[0] === "*") {
      visit(node[1]);
      visit(node[2]);
      return;
    }
    out.push(cloneTree(node));
  }

  visit(tree);
  cache[key] = cloneTree(out);
  return out;
}

function getPowerFactorInfo(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^") {
    return {
      base: cloneTree(tree[1]),
      exponent: cloneTree(tree[2])
    };
  }

  if (isTypedLeaf(tree) || (isArray(tree) && tree.length > 0 && tree[0] !== "*")) {
    return {
      base: cloneTree(tree),
      exponent: makeNumberNode(1, 1)
    };
  }

  return null;
}

function flattenAddTerms(tree) {
  var cache = getTraversalCache("addFlattenCache");
  var key = serializeTreeForSearch(tree);
  var out = [];

  if (Object.prototype.hasOwnProperty.call(cache, key)) {
    return cloneTree(cache[key]);
  }

  function visit(node) {
    if (isArray(node) && node.length === 3 && node[0] === "+") {
      visit(node[1]);
      visit(node[2]);
      return;
    }
    out.push(cloneTree(node));
  }

  visit(tree);
  cache[key] = cloneTree(out);
  return out;
}

function decomposeFactorTerm(tree) {
  var coefficient = makeNumberNode(1, 1);
  var factors = [];

  function visit(node, sign) {
    if (isNumberLeaf(node)) {
      coefficient = multiplyNumberNodes(coefficient, makeNumberNode(sign, 1));
      coefficient = multiplyNumberNodes(coefficient, node);
      return;
    }

    if (isArray(node) && node.length === 2 && node[0] === "neg") {
      visit(node[1], -sign);
      return;
    }

    if (isArray(node) && node.length === 3 && node[0] === "*") {
      visit(node[1], sign);
      visit(node[2], 1);
      return;
    }

    if (sign === -1) {
      coefficient = multiplyNumberNodes(coefficient, makeNumberNode(-1, 1));
    }
    factors.push(cloneTree(node));
  }

  visit(tree, 1);
  return {
    coefficient: coefficient,
    factors: factors
  };
}

function multiplyNumberNodes(a, b) {
  return makeNumberNode(
    numberNodeNumerator(a) * numberNodeNumerator(b),
    numberNodeDenominator(a) * numberNodeDenominator(b)
  );
}

function buildFactorTermData(decomposed) {
  var powerMaps = [];
  var commonMap;
  var remainders = [];
  var commonFactors = [];
  var i;

  for (i = 0; i < decomposed.length; i++) {
    powerMaps.push(buildPowerFactorMap(decomposed[i].factors));
  }

  commonMap = getCommonPowerFactorMap(powerMaps);
  for (i = 0; i < decomposed.length; i++) {
    remainders.push(buildRemainingFactorsFromPowerMap(powerMaps[i], commonMap));
  }
  commonFactors = buildFactorsFromPowerMap(commonMap);

  return {
    commonFactors: commonFactors,
    remainders: remainders
  };
}

function buildPowerFactorMap(factors) {
  var map = [];
  var i;
  var info;
  var entry;

  for (i = 0; i < factors.length; i++) {
    info = getFactoringPowerInfo(factors[i]);
    entry = findPowerMapEntry(map, info.base);
    if (!entry) {
      entry = {
        base: cloneTree(info.base),
        exponents: []
      };
      map.push(entry);
    }
    entry.exponents.push(cloneTree(info.exponent));
  }

  return map;
}

function getFactoringPowerInfo(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^") {
    return {
      base: cloneTree(tree[1]),
      exponent: cloneTree(tree[2])
    };
  }

  return {
    base: cloneTree(tree),
    exponent: makeNumberNode(1, 1)
  };
}

function findPowerMapEntry(map, base) {
  var i;

  for (i = 0; i < map.length; i++) {
    if (treesEqual(map[i].base, base)) {
      return map[i];
    }
  }

  return null;
}

function getCommonPowerFactorMap(powerMaps) {
  var common = [];
  var firstMap = powerMaps.length > 0 ? powerMaps[0] : [];
  var i;
  var j;
  var entry;
  var otherEntry;
  var commonExponent;

  for (i = 0; i < firstMap.length; i++) {
    entry = firstMap[i];
    commonExponent = getPreferredExponentTree(entry.exponents);
    if (!commonExponent) {
      continue;
    }

    for (j = 1; j < powerMaps.length; j++) {
      otherEntry = findPowerMapEntry(powerMaps[j], entry.base);
      if (!otherEntry) {
        commonExponent = null;
        break;
      }
      commonExponent = chooseSmallerExponentTree(
        commonExponent,
        getPreferredExponentTree(otherEntry.exponents)
      );
    }

    if (commonExponent && !isZeroLeaf(commonExponent)) {
      common.push({
        base: cloneTree(entry.base),
        exponent: cloneTree(commonExponent)
      });
    }
  }

  return common;
}

function getPreferredExponentTree(exponents) {
  var preferred = null;
  var i;

  for (i = 0; i < exponents.length; i++) {
    preferred = chooseSmallerExponentTree(preferred, exponents[i]);
  }

  return preferred ? cloneTree(preferred) : null;
}

function buildRemainingFactorsFromPowerMap(powerMap, commonMap) {
  var remaining = [];
  var i;
  var entry;
  var commonEntry;
  var totalExponent;
  var commonExponent;
  var diff;

  for (i = 0; i < powerMap.length; i++) {
    entry = powerMap[i];
    totalExponent = sumExponentTrees(entry.exponents);
    commonEntry = findPowerMapEntry(commonMap, entry.base);
    commonExponent = commonEntry ? cloneTree(commonEntry.exponent) : null;
    diff = subtractExponentTrees(totalExponent, commonExponent);

    if (diff === null || isZeroLeaf(diff)) {
      continue;
    }

    remaining.push(buildPowerFactorFromExponent(entry.base, diff));
  }

  return remaining;
}

function sumExponentTrees(exponents) {
  var total = null;
  var i;

  for (i = 0; i < exponents.length; i++) {
    if (!total) {
      total = cloneTree(exponents[i]);
    } else {
      total = ["+", total, cloneTree(exponents[i])];
    }
  }

  return simplifyExactIntegerTree(total || makeNumberNode(0, 1));
}

function subtractExponentTrees(left, right) {
  if (!right) {
    return simplifyExactIntegerTree(cloneTree(left));
  }
  if (treesEqual(left, right)) {
    return makeNumberNode(0, 1);
  }
  if (isIntegerNumberLeaf(left) && isIntegerNumberLeaf(right)) {
    return makeNumberNode(
      numberNodeNumerator(left) - numberNodeNumerator(right),
      1
    );
  }
  return simplifyExactIntegerTree(["-", cloneTree(left), cloneTree(right)]);
}

function simplifyExactIntegerTree(tree) {
  var computed;

  if (!tree) {
    return tree;
  }

  computed = computeExactNumberTree(tree);
  if (computed && isIntegerNumberLeaf(computed)) {
    return computed;
  }

  return tree;
}

function chooseSmallerExponentTree(a, b) {
  if (!a) {
    return b ? cloneTree(b) : null;
  }
  if (!b) {
    return cloneTree(a);
  }

  if (isIntegerNumberLeaf(a) && isIntegerNumberLeaf(b)) {
    return numberNodeNumerator(a) <= numberNodeNumerator(b) ? cloneTree(a) : cloneTree(b);
  }

  if (countTreeNodes(a) !== countTreeNodes(b)) {
    return countTreeNodes(a) <= countTreeNodes(b) ? cloneTree(a) : cloneTree(b);
  }

  return JSON.stringify(a) <= JSON.stringify(b) ? cloneTree(a) : cloneTree(b);
}

function buildPowerFactorFromExponent(base, exponent) {
  if (isOneLeaf(exponent)) {
    return cloneTree(base);
  }
  return ["^", cloneTree(base), cloneTree(exponent)];
}

function buildFactorsFromPowerMap(commonMap) {
  var factors = [];
  var i;

  for (i = 0; i < commonMap.length; i++) {
    factors.push(buildPowerFactorFromExponent(commonMap[i].base, commonMap[i].exponent));
  }

  return factors;
}

function buildFactoredInnerTerm(integerCoefficient, remainingFactors) {
  var factors = [];
  var coeffNode;
  var i;

  if (integerCoefficient !== 1 || remainingFactors.length === 0) {
    coeffNode = makeNumberNode(integerCoefficient, 1);
    if (!isOneLeaf(coeffNode) || remainingFactors.length === 0) {
      factors.push(coeffNode);
    }
  }

  for (i = 0; i < remainingFactors.length; i++) {
    factors.push(cloneTree(remainingFactors[i]));
  }

  return buildProductTree(factors);
}

function buildTermFromCoefficientAndFactors(coefficient, remainingFactors) {
  var factors = [];
  var i;

  if (!isOneLeaf(coefficient) || remainingFactors.length === 0) {
    factors.push(cloneTree(coefficient));
  }

  for (i = 0; i < remainingFactors.length; i++) {
    factors.push(cloneTree(remainingFactors[i]));
  }

  return buildProductTree(factors) || makeNumberNode(1, 1);
}

function computeSumCoefficients(tree) {
  return mapSumNumeratorTerms(tree, function (term) {
    var decomposed = decomposeFactorTerm(term);
    return buildTermFromCoefficientAndFactors(decomposed.coefficient, decomposed.factors);
  });
}

function factorNumericGcdAcrossEntireSum(tree) {
  return transformSumNumerator(tree, function (sumTree) {
    var terms = flattenAddTerms(sumTree);
    var decomposed = [];
    var lcmDenominator = 1;
    var scaledIntegers = [];
    var numericGcd = 0;
    var coeffNode;
    var innerTerms = [];
    var i;

    if (terms.length < 2) {
      return cloneTree(sumTree);
    }

    for (i = 0; i < terms.length; i++) {
      decomposed.push(decomposeFactorTerm(terms[i]));
      lcmDenominator = lcmIntegers(lcmDenominator, numberNodeDenominator(decomposed[i].coefficient));
    }

    for (i = 0; i < decomposed.length; i++) {
      scaledIntegers.push(
        numberNodeNumerator(decomposed[i].coefficient) *
          (lcmDenominator / numberNodeDenominator(decomposed[i].coefficient))
      );
    }

    for (i = 0; i < scaledIntegers.length; i++) {
      numericGcd = gcdIntegers(numericGcd, scaledIntegers[i]);
    }
    if (numericGcd === 0) {
      numericGcd = 1;
    }

    coeffNode = makeNumberNode(numericGcd, lcmDenominator);
    if (isOneLeaf(coeffNode)) {
      return cloneTree(sumTree);
    }

    for (i = 0; i < decomposed.length; i++) {
      innerTerms.push(buildFactoredInnerTerm(scaledIntegers[i] / numericGcd, decomposed[i].factors));
    }

    return ["*", coeffNode, buildAddTree(innerTerms)];
  });
}

function factorCommonSymbolicAcrossEntireSum(tree) {
  return transformSumNumerator(tree, function (sumTree) {
    var terms = flattenAddTerms(sumTree);
    var decomposed = [];
    var termData;
    var innerTerms = [];
    var outerTree;
    var i;

    if (terms.length < 2) {
      return cloneTree(sumTree);
    }

    for (i = 0; i < terms.length; i++) {
      decomposed.push(decomposeFactorTerm(terms[i]));
    }

    termData = buildFactorTermData(decomposed);
    if (!termData || termData.commonFactors.length === 0) {
      return cloneTree(sumTree);
    }

    outerTree = buildProductTree(termData.commonFactors);
    for (i = 0; i < decomposed.length; i++) {
      innerTerms.push(buildTermFromCoefficientAndFactors(decomposed[i].coefficient, termData.remainders[i]));
    }

    return ["*", outerTree, buildAddTree(innerTerms)];
  });
}

function mapSumNumeratorTerms(tree, mapper) {
  return transformSumNumerator(tree, function (sumTree) {
    var terms = flattenAddTerms(sumTree);
    var mapped = [];
    var i;

    for (i = 0; i < terms.length; i++) {
      mapped.push(mapper(terms[i]));
    }

    return buildAddTree(mapped);
  });
}

function transformSumNumerator(tree, transformFn) {
  var target = tree;
  var transformed;

  if (isArray(tree) && tree.length === 3 && tree[0] === "/") {
    if (!(isArray(tree[1]) && tree[1].length === 3 && tree[1][0] === "+")) {
      return cloneTree(tree);
    }
    transformed = transformFn(tree[1]);
    if (treesEqual(transformed, tree[1])) {
      return cloneTree(tree);
    }
    return ["/", transformed, cloneTree(tree[2])];
  }

  if (!(isArray(target) && target.length === 3 && target[0] === "+")) {
    return cloneTree(tree);
  }

  return transformFn(target);
}

function buildProductTree(factors) {
  var out;
  var i;

  if (!factors || factors.length === 0) {
    return null;
  }

  out = cloneTree(factors[0]);
  for (i = 1; i < factors.length; i++) {
    out = ["*", out, cloneTree(factors[i])];
  }

  return out;
}

function buildArrangedTermTree(tree) {
  var data = {
    numeratorNumericFactors: [],
    denominatorNumericFactors: [],
    numeratorFactors: [],
    denominatorFactors: []
  };
  var numeratorFactors = [];
  var denominatorFactors = [];
  var numeratorTree;
  var denominatorTree;
  var numeratorNumericTree;
  var denominatorNumericTree;

  collectArrangedTermData(tree, false, data);

  numeratorNumericTree = buildSingleNumericArrangeFactor(data.numeratorNumericFactors);
  denominatorNumericTree = buildSingleNumericArrangeFactor(data.denominatorNumericFactors);

  sortArrangedFactors(data.numeratorFactors);
  sortArrangedFactors(data.denominatorFactors);
  data.numeratorFactors = associateArrangedLikeBaseFactors(data.numeratorFactors);
  data.denominatorFactors = associateArrangedLikeBaseFactors(data.denominatorFactors);

  if (numeratorNumericTree) {
    numeratorFactors.push(numeratorNumericTree);
  }
  numeratorFactors = numeratorFactors.concat(data.numeratorFactors);

  if (denominatorNumericTree) {
    denominatorFactors.push(denominatorNumericTree);
  }
  denominatorFactors = denominatorFactors.concat(data.denominatorFactors);

  numeratorTree = buildProductTree(numeratorFactors) || makeNumberNode(1, 1);
  denominatorTree = buildProductTree(denominatorFactors);

  if (!denominatorTree) {
    return numeratorTree;
  }

  return ["/", numeratorTree, denominatorTree];
}

function buildArrangedSumTree(tree) {
  var normalized;
  var terms;
  var numericSum = null;
  var nonNumericTerms = [];
  var orderedTerms;
  var combined;
  var hasRatio = false;
  var i;
  var computed;

  if (!isArray(tree) || (tree[0] !== "+" && tree[0] !== "-")) {
    return cloneTree(tree);
  }

  normalized = normalizeSumStructure(tree);
  terms = flattenAddTerms(normalized);

  for (i = 0; i < terms.length; i++) {
    computed = getComputeTransform(terms[i]);
    if (computed && isTypedNumberLeaf(computed)) {
      numericSum = numericSum ? computeExactNumberTree(["+", numericSum, computed]) : cloneTree(computed);
    } else {
      if (isArray(terms[i]) && terms[i].length === 3 && terms[i][0] === "/") {
        hasRatio = true;
      }
      nonNumericTerms.push(cloneTree(terms[i]));
    }
  }

  orderedTerms = [];
  if (numericSum && (!isZeroLeaf(numericSum) || nonNumericTerms.length === 0)) {
    orderedTerms.push(cloneTree(numericSum));
  }
  for (i = 0; i < nonNumericTerms.length; i++) {
    orderedTerms.push(cloneTree(nonNumericTerms[i]));
  }

  if (orderedTerms.length === 0) {
    orderedTerms.push(makeNumberNode(0, 1));
  }

  if (hasRatio) {
    combined = foldAddRatiosAcrossTerms(orderedTerms);
  } else {
    combined = buildAddTree(orderTermsWithExplicitCoefficients(orderedTerms));
  }

  return arrangeSumNumeratorIfNeeded(combined);
}

function collectArrangedTermData(tree, reciprocal, data) {
  var numericTree;
  var numeratorNode;
  var denominatorNode;

  if (isTypedNumberLeaf(tree)) {
    appendNumberLeafToArrangedData(tree, reciprocal, data);
    return;
  }

  if (isArray(tree) && tree.length === 3 && tree[0] === "*") {
    collectArrangedTermData(tree[1], reciprocal, data);
    collectArrangedTermData(tree[2], reciprocal, data);
    return;
  }

  if (isArray(tree) && tree.length === 2 && tree[0] === "neg") {
    pushArrangedNumericFactor(reciprocal, makeNumberNode(-1, 1), data);
    collectArrangedTermData(tree[1], reciprocal, data);
    return;
  }

  if (isArray(tree) && tree.length === 3 && tree[0] === "/") {
    numeratorNode = tree[1];
    denominatorNode = tree[2];

    if (isOneLeaf(numeratorNode)) {
      collectArrangedTermData(denominatorNode, !reciprocal, data);
      return;
    }

    collectArrangedTermData(numeratorNode, reciprocal, data);
    collectArrangedTermData(denominatorNode, !reciprocal, data);
    return;
  }

  numericTree = getComputeTransform(tree);
  if (numericTree && isTypedNumberLeaf(numericTree)) {
    pushArrangedNumericFactor(reciprocal, cloneTree(tree), data);
    return;
  }

  pushArrangedSymbolicFactor(reciprocal, cloneTree(tree), data);
}

function appendNumberLeafToArrangedData(tree, reciprocal, data) {
  var numerator = numberNodeNumerator(tree);
  var denominator = numberNodeDenominator(tree);

  if (numerator === 0) {
    data.numeratorNumericFactors = [makeNumberNode(0, 1)];
    data.denominatorNumericFactors = [];
    data.numeratorFactors = [];
    data.denominatorFactors = [];
    return;
  }

  if (numerator < 0) {
    pushArrangedNumericFactor(reciprocal, makeNumberNode(-1, 1), data);
    numerator = -numerator;
  }

  if (reciprocal) {
    if (denominator !== 1) {
      pushArrangedNumericFactor(false, makeNumberNode(denominator, 1), data);
    }
    if (numerator !== 1) {
      pushArrangedNumericFactor(true, makeNumberNode(numerator, 1), data);
    }
    return;
  }

  if (numerator !== 1) {
    pushArrangedNumericFactor(false, makeNumberNode(numerator, 1), data);
  }
  if (denominator !== 1) {
    pushArrangedNumericFactor(true, makeNumberNode(denominator, 1), data);
  }
}

function pushArrangedNumericFactor(reciprocal, factor, data) {
  if (reciprocal) {
    data.denominatorNumericFactors.push(cloneTree(factor));
  } else {
    data.numeratorNumericFactors.push(cloneTree(factor));
  }
}

function pushArrangedSymbolicFactor(reciprocal, factor, data) {
  if (reciprocal) {
    data.denominatorFactors.push(cloneTree(factor));
  } else {
    data.numeratorFactors.push(cloneTree(factor));
  }
}

function buildSingleNumericArrangeFactor(factors) {
  var out = [];
  var i;

  if (!factors || factors.length === 0) {
    return null;
  }

  for (i = 0; i < factors.length; i++) {
    if (isOneLeaf(factors[i]) && factors.length > 1) {
      continue;
    }
    out.push(cloneTree(factors[i]));
  }

  if (out.length === 0) {
    return makeNumberNode(1, 1);
  }

  return buildProductTree(out);
}

function sortArrangedFactors(factors) {
  factors.sort(compareArrangedFactors);
}

function associateArrangedLikeBaseFactors(factors) {
  var out = [];
  var i = 0;
  var group;
  var baseKey;
  var j;

  while (i < factors.length) {
    group = [cloneTree(factors[i])];
    baseKey = serializeTreeForSearch(getArrangeBaseTree(factors[i]));
    j = i + 1;

    while (j < factors.length && serializeTreeForSearch(getArrangeBaseTree(factors[j])) === baseKey) {
      group.push(cloneTree(factors[j]));
      j += 1;
    }

    if (group.length > 1) {
      group.sort(compareArrangedLikeBaseGroupFactors);
      out.push(buildProductTree(group));
    } else {
      out.push(group[0]);
    }

    i = j;
  }

  return out;
}

function compareArrangedFactors(left, right) {
  var leftBase = getArrangeBaseTree(left);
  var rightBase = getArrangeBaseTree(right);
  var leftVar = getArrangeFirstVariable(leftBase);
  var rightVar = getArrangeFirstVariable(rightBase);
  var leftIsLeafFactor = isArrangeLeafFactor(left);
  var rightIsLeafFactor = isArrangeLeafFactor(right);
  var leftBaseKey = serializeTreeForSearch(leftBase);
  var rightBaseKey = serializeTreeForSearch(rightBase);
  var leftFactorKey;
  var rightFactorKey;

  if (leftIsLeafFactor !== rightIsLeafFactor) {
    return leftIsLeafFactor ? -1 : 1;
  }

  if (leftVar !== rightVar) {
    if (leftVar === null) {
      return 1;
    }
    if (rightVar === null) {
      return -1;
    }
    return leftVar.localeCompare(rightVar);
  }

  if (leftBaseKey !== rightBaseKey) {
    return leftBaseKey.localeCompare(rightBaseKey);
  }

  if (isArray(left) && left.length === 3 && left[0] === "^" && !(isArray(right) && right.length === 3 && right[0] === "^")) {
    return 1;
  }
  if (isArray(right) && right.length === 3 && right[0] === "^" && !(isArray(left) && left.length === 3 && left[0] === "^")) {
    return -1;
  }

  leftFactorKey = serializeTreeForSearch(left);
  rightFactorKey = serializeTreeForSearch(right);
  return leftFactorKey.localeCompare(rightFactorKey);
}

function compareArrangedLikeBaseGroupFactors(left, right) {
  var leftIsPower = isArray(left) && left.length === 3 && left[0] === "^";
  var rightIsPower = isArray(right) && right.length === 3 && right[0] === "^";
  var leftKey;
  var rightKey;

  if (leftIsPower !== rightIsPower) {
    return leftIsPower ? -1 : 1;
  }

  leftKey = serializeTreeForSearch(left);
  rightKey = serializeTreeForSearch(right);
  return leftKey.localeCompare(rightKey);
}

function isArrangeLeafFactor(tree) {
  if (isTypedLeaf(tree)) {
    return true;
  }

  return isArray(tree) && tree.length === 3 && tree[0] === "^" && isTypedLeaf(tree[1]);
}

function getArrangeBaseTree(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^") {
    return tree[1];
  }
  return tree;
}

function getArrangeFirstVariable(tree) {
  var i;
  var found;

  if (!isArray(tree)) {
    return null;
  }

  if (tree.length === 2 && tree[0] === "variable") {
    return String(tree[1]);
  }

  if (isTypedLeaf(tree)) {
    return null;
  }

  for (i = 1; i < tree.length; i++) {
    found = getArrangeFirstVariable(tree[i]);
    if (found !== null) {
      return found;
    }
  }

  return null;
}

function normalizeSumStructure(tree) {
  var normalizedLeft;
  var normalizedRight;
  var negativeRight;
  var normalizedValue;
  var i;
  var out;

  if (!isArray(tree) || tree.length === 0 || isTypedLeaf(tree)) {
    return cloneTree(tree);
  }

  if (tree.length === 2 && tree[0] === "neg") {
    normalizedValue = normalizeSumStructure(tree[1]);
    return getOpposTransform(["neg", normalizedValue]) || ["*", makeNumberNode(-1, 1), normalizedValue];
  }

  if (tree.length === 3 && tree[0] === "+") {
    normalizedLeft = normalizeSumStructure(tree[1]);
    normalizedRight = normalizeSumStructure(tree[2]);
    return ["+", normalizedLeft, normalizedRight];
  }

  if (tree.length === 3 && tree[0] === "-") {
    normalizedLeft = normalizeSumStructure(tree[1]);
    normalizedRight = normalizeSumStructure(tree[2]);
    negativeRight = getOpposTransform(["neg", normalizedRight]) || ["*", makeNumberNode(-1, 1), normalizedRight];
    return ["+", normalizedLeft, negativeRight];
  }

  out = [tree[0]];
  for (i = 1; i < tree.length; i++) {
    out.push(normalizeSumStructure(tree[i]));
  }
  return out;
}

function foldAddRatiosAcrossTerms(terms) {
  var current;
  var nextRatio;
  var i;

  if (!terms || terms.length === 0) {
    return makeNumberNode(0, 1);
  }

  current = toSumRatioTerm(terms[0]);
  for (i = 1; i < terms.length; i++) {
    nextRatio = toSumRatioTerm(terms[i]);
    current = getAddRatioTransform(["+", current, nextRatio]) || ["+", current, nextRatio];
  }

  return current;
}

function toSumRatioTerm(term) {
  if (isArray(term) && term.length === 3 && term[0] === "/") {
    return cloneTree(term);
  }
  return ["/", cloneTree(term), makeNumberNode(1, 1)];
}

function arrangeSumNumeratorIfNeeded(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "/") {
    return ["/", arrangeSumNumeratorTree(tree[1]), cloneTree(tree[2])];
  }
  return arrangeSumNumeratorTree(tree);
}

function arrangeSumNumeratorTree(tree) {
  var terms;

  if (isArray(tree) && tree.length === 3 && tree[0] === "+") {
    terms = flattenAddTerms(tree);
    return buildAddTree(orderTermsWithExplicitCoefficients(terms));
  }

  return ensureExplicitCoefficientTerm(tree);
}

function orderTermsWithExplicitCoefficients(terms) {
  var out = [];
  var i;

  for (i = 0; i < terms.length; i++) {
    out.push(ensureExplicitCoefficientTerm(terms[i]));
  }

  out.sort(compareArrangeSumTerms);
  return out;
}

function ensureExplicitCoefficientTerm(tree) {
  var arranged = buildArrangedTermTree(tree);
  var decomposed = decomposeFactorTerm(arranged);
  var factors = [];
  var i;

  if (decomposed.factors.length === 0) {
    return cloneTree(decomposed.coefficient);
  }

  if (isOneLeaf(decomposed.coefficient)) {
    return cloneTree(arranged);
  }

  factors.push(cloneTree(decomposed.coefficient));
  for (i = 0; i < decomposed.factors.length; i++) {
    factors.push(cloneTree(decomposed.factors[i]));
  }

  return buildProductTree(factors) || cloneTree(arranged);
}

function compareArrangeSumTerms(left, right) {
  var leftDecomp = decomposeFactorTerm(left);
  var rightDecomp = decomposeFactorTerm(right);
  var leftFactor = leftDecomp.factors.length > 0 ? leftDecomp.factors[0] : left;
  var rightFactor = rightDecomp.factors.length > 0 ? rightDecomp.factors[0] : right;
  var leftBase = getArrangeBaseTree(leftFactor);
  var rightBase = getArrangeBaseTree(rightFactor);
  var leftExponent = isArray(leftFactor) && leftFactor.length === 3 && leftFactor[0] === "^" ? leftFactor[2] : makeNumberNode(1, 1);
  var rightExponent = isArray(rightFactor) && rightFactor.length === 3 && rightFactor[0] === "^" ? rightFactor[2] : makeNumberNode(1, 1);
  var leftVar = getArrangeFirstVariable(leftFactor);
  var rightVar = getArrangeFirstVariable(rightFactor);
  var leftBaseKey = serializeTreeForSearch(leftBase);
  var rightBaseKey = serializeTreeForSearch(rightBase);
  var leftKey = serializeTreeForSearch(leftFactor);
  var rightKey = serializeTreeForSearch(rightFactor);

  if (leftVar === null && rightVar !== null) {
    return 1;
  }
  if (rightVar === null && leftVar !== null) {
    return -1;
  }

  if (leftVar !== rightVar) {
    return leftVar.localeCompare(rightVar);
  }

  if (leftBaseKey !== rightBaseKey) {
    return leftBaseKey.localeCompare(rightBaseKey);
  }

  if (leftBaseKey === rightBaseKey) {
    return compareArrangeSumPowersDescending(leftExponent, rightExponent, left, right);
  }

  if (leftKey !== rightKey) {
    return leftKey.localeCompare(rightKey);
  }

  return serializeTreeForSearch(left).localeCompare(serializeTreeForSearch(right));
}

function compareArrangeSumPowersDescending(leftExponent, rightExponent, leftTerm, rightTerm) {
  var leftComputed = computeExactNumberTree(leftExponent);
  var rightComputed = computeExactNumberTree(rightExponent);
  var leftKey;
  var rightKey;

  if (leftComputed && rightComputed && isIntegerNumberLeaf(leftComputed) && isIntegerNumberLeaf(rightComputed)) {
    if (numberNodeNumerator(leftComputed) !== numberNodeNumerator(rightComputed)) {
      return numberNodeNumerator(rightComputed) - numberNodeNumerator(leftComputed);
    }
  } else {
    leftKey = serializeTreeForSearch(leftExponent);
    rightKey = serializeTreeForSearch(rightExponent);
    if (leftKey !== rightKey) {
      return rightKey.localeCompare(leftKey);
    }
  }

  leftKey = serializeTreeForSearch(leftTerm);
  rightKey = serializeTreeForSearch(rightTerm);
  return leftKey.localeCompare(rightKey);
}

function buildAddTree(terms) {
  var out;
  var i;

  if (!terms || terms.length === 0) {
    return makeNumberNode(0, 1);
  }

  out = cloneTree(terms[0]);
  for (i = 1; i < terms.length; i++) {
    out = ["+", out, cloneTree(terms[i])];
  }

  return out;
}

function getZeroPowerTransform(tree) {
  if (isArray(tree) && tree.length === 3 && tree[0] === "^" && isZeroLeaf(tree[2])) {
    return makeNumberNode(1, 1);
  }

  return null;
}

function getZeroProdTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  if (isZeroLeaf(tree[1]) || isZeroLeaf(tree[2])) {
    return makeNumberNode(0, 1);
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

  return ["^", cloneTree(base), makeNumberNode(0, 1)];
}

function getPromptedZeroProdTransform() {
  var base = promptForParsedBase("Value for a in a*0:", "x", "ZeroProd value cannot be blank");

  if (base === null) {
    return null;
  }

  return ["*", cloneTree(base), makeNumberNode(0, 1)];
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
    return ["/", makeNumberNode(1, 1), cloneTree(tree[1])];
  }

  if (
    isArray(tree) &&
    tree.length === 3 &&
    tree[0] === "/" &&
    isOneLeaf(tree[1])
  ) {
    return ["^", cloneTree(tree[2]), makeNumberNode(-1, 1)];
  }

  return null;
}

function getAddInvTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "+") {
    return null;
  }

  if (isNegationOf(tree[2], tree[1]) || isNegationOf(tree[1], tree[2])) {
    return makeNumberNode(0, 1);
  }

  return null;
}

function getMultInvTransform(tree) {
  if (!isArray(tree) || tree.length !== 3 || tree[0] !== "*") {
    return null;
  }

  if (isReciprocalOf(tree[2], tree[1]) || isReciprocalOf(tree[1], tree[2])) {
    return makeNumberNode(1, 1);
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

  return ["*", ["/", makeNumberNode(1, 1), cloneTree(base)], cloneTree(base)];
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

  if (isNumberLeaf(tree) && numberNodeNumerator(tree) === 0) {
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
  return isTypedNumberLeaf(tree) && numberNodeNumerator(tree) === 0;
}

function isOneLeaf(tree) {
  return isTypedNumberLeaf(tree) && numberNodeNumerator(tree) === 1 && numberNodeDenominator(tree) === 1;
}

function isNegativeOneLeaf(tree) {
  return isTypedNumberLeaf(tree) && numberNodeNumerator(tree) === -1 && numberNodeDenominator(tree) === 1;
}

function isNumberLeaf(tree) {
  return isTypedNumberLeaf(tree);
}

function isIntegerNumberLeaf(tree) {
  return isTypedNumberLeaf(tree) && numberNodeDenominator(tree) === 1;
}

function computeExactNumberTree(tree) {
  var left;
  var right;
  var numerator;
  var denominator;
  var exponent;

  if (isNumberLeaf(tree)) {
    return cloneTree(tree);
  }

  if (isArray(tree) && tree.length === 2 && tree[0] === "neg") {
    left = computeExactNumberTree(tree[1]);
    if (!left) {
      return null;
    }
    return makeNumberNode(-numberNodeNumerator(left), numberNodeDenominator(left));
  }

  if (!isArray(tree) || tree.length !== 3) {
    return null;
  }

  left = computeExactNumberTree(tree[1]);
  right = computeExactNumberTree(tree[2]);

  if (!left || !right) {
    return null;
  }

  if (tree[0] === "+") {
    numerator = numberNodeNumerator(left) * numberNodeDenominator(right) + numberNodeDenominator(left) * numberNodeNumerator(right);
    denominator = numberNodeDenominator(left) * numberNodeDenominator(right);
  } else if (tree[0] === "-") {
    numerator = numberNodeNumerator(left) * numberNodeDenominator(right) - numberNodeDenominator(left) * numberNodeNumerator(right);
    denominator = numberNodeDenominator(left) * numberNodeDenominator(right);
  } else if (tree[0] === "*") {
    numerator = numberNodeNumerator(left) * numberNodeNumerator(right);
    denominator = numberNodeDenominator(left) * numberNodeDenominator(right);
  } else if (tree[0] === "/") {
    numerator = numberNodeNumerator(left) * numberNodeDenominator(right);
    denominator = numberNodeDenominator(left) * numberNodeNumerator(right);
  } else if (tree[0] === "^") {
    if (!isIntegerNumberLeaf(right)) {
      return null;
    }
    exponent = numberNodeNumerator(right);
    if (exponent >= 0) {
      numerator = integerPower(numberNodeNumerator(left), exponent);
      denominator = integerPower(numberNodeDenominator(left), exponent);
    } else {
      numerator = integerPower(numberNodeDenominator(left), -exponent);
      denominator = integerPower(numberNodeNumerator(left), -exponent);
    }
  } else {
    return null;
  }

  return makeNumberNode(numerator, denominator);
}

function isConstantLeaf(tree, name) {
  return isArray(tree) && tree.length === 2 && tree[0] === "const" && tree[1] === name;
}

function makeNumberNode(numerator, denominator) {
  var gcdValue;

  numerator = parseInt(numerator, 10);
  denominator = parseInt(denominator, 10);

  if (!isIntegerValue(numerator) || !isIntegerValue(denominator)) {
    throw new Error("Numbers must use integer numerator and denominator");
  }
  if (denominator === 0) {
    throw new Error("Can't divide by 0");
  }
  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }

  gcdValue = gcdIntegers(numerator, denominator);
  return ["number", numerator / gcdValue, denominator / gcdValue];
}

function numberNodeNumerator(node) {
  return node[1];
}

function numberNodeDenominator(node) {
  return node[2];
}

function formatNumberNode(node) {
  if (!isTypedNumberLeaf(node)) {
    return String(node);
  }
  if (numberNodeDenominator(node) === 1) {
    return String(numberNodeNumerator(node));
  }
  return String(numberNodeNumerator(node)) + "/" + String(numberNodeDenominator(node));
}

function gcdIntegers(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    var t = a % b;
    a = b;
    b = t;
  }
  return a === 0 ? 1 : a;
}

function lcmIntegers(a, b) {
  if (a === 0 || b === 0) {
    return 0;
  }
  return Math.abs(a / gcdIntegers(a, b) * b);
}

function integerPower(base, exponent) {
  var result = 1;
  var i;

  if (!isIntegerValue(base) || !isIntegerValue(exponent) || exponent < 0) {
    throw new Error("Integer power requires integer base and nonnegative exponent");
  }

  for (i = 0; i < exponent; i++) {
    result *= base;
  }
  return result;
}

function isIntegerValue(value) {
  return typeof value === "number" && isFinite(value) && Math.floor(value) === value;
}

function getDistribLTransform(tree) {
  var expanded = buildDistribLExpandedStep(tree);

  if (expanded) {
    return getDistribLTransform(expanded);
  }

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
  var expanded = buildDistribRExpandedStep(tree);

  if (expanded) {
    return getDistribRTransform(expanded);
  }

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

function updateDerivedOutputs(tree, verboseSequence) {
  var latex = treeToLatex(tree);
  var history = getValidOperationHistory(getOptionalGeoGebraListValue(TREE_UI_STATE.historyName));
  var latexHistory = TREE_UI_STATE.latexHistory.slice(0);
  var lastTree = history.length > 0 ? history[history.length - 1] : null;
  var lastLatex = latexHistory.length > 0 ? latexHistory[latexHistory.length - 1] : null;
  var stepTree;
  var stepLatex;
  var historyChanged = false;
  var latexChanged = false;
  var i;
  clearErrorMessage();
  clearRedoHistory();

  if (getVerboseModeFlag() && isArray(verboseSequence) && verboseSequence.length > 0) {
    for (i = 0; i < verboseSequence.length; i++) {
      stepTree = verboseSequence[i];
      if (lastTree && treesEqual(lastTree, stepTree)) {
        continue;
      }
      history.push(cloneTree(stepTree));
      historyChanged = true;
      stepLatex = treeToLatex(stepTree);
      if (lastLatex !== stepLatex) {
        latexHistory.push(stepLatex);
        latexChanged = true;
        lastLatex = stepLatex;
      }
      lastTree = stepTree;
    }
  } else {
    if (!lastTree || !treesEqual(lastTree, tree)) {
      history.push(cloneTree(tree));
      historyChanged = true;
    }
    if (lastLatex !== latex) {
      latexHistory.push(latex);
      latexChanged = true;
    }
  }

  if (historyChanged) {
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }
  if (latexChanged) {
    TREE_UI_STATE.latexHistory = latexHistory;
    updateLatexOutputText();
  }
}

function clearRedoHistory() {
  var redoHistory = getCurrentRedoHistory();
  var redoRestrictionHistory = getCurrentRedoRestrictionHistory();

  if (redoHistory.length === 0 && redoRestrictionHistory.length === 0 && !TREE_UI_STATE.redoAvailable) {
    return;
  }
  setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, []);
  setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, []);
  setRedoButtonVisible(false);
}

function resetOperationHistories() {
  setGeoGebraListValue(TREE_UI_STATE.historyName, []);
  setGeoGebraListValue(TREE_UI_STATE.redoHistoryName, []);
  setGeoGebraListValue(TREE_UI_STATE.restrictionHistoryName, []);
  setGeoGebraListValue(TREE_UI_STATE.redoRestrictionHistoryName, []);
  setGeoGebraListValue(TREE_UI_STATE.restrictionListName, []);
  setGeoGebraListValue(TREE_UI_STATE.restrictionViolationNodeName, []);
  setGeoGebraTextValue(TREE_UI_STATE.restrictionTextName, "");
  setGeoGebraTextValue(TREE_UI_STATE.restrictionViolationTextName, "");
  setGeoGebraBooleanValue(TREE_UI_STATE.restrictionViolationName, false);
  TREE_UI_STATE.redoAvailable = false;
}

function ensureDerivedOutputsInitialized(tree) {
  ensureHistoryInitialized(tree);
  ensureRestrictionStateInitialized(tree);
  ensureLatexOutputInitialized(treeToLatex(tree));
}

function ensureHistoryInitialized(tree) {
  var history = getCurrentOperationHistory();

  if (history.length === 0) {
    setGeoGebraListValue(TREE_UI_STATE.historyName, [cloneTree(tree)]);
    return;
  }

  if (!treesEqual(history[history.length - 1], tree)) {
    history.push(cloneTree(tree));
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }
}

function appendTreeToHistory(tree) {
  var history = getCurrentOperationHistory();

  if (history.length === 0 || !treesEqual(history[history.length - 1], tree)) {
    history.push(cloneTree(tree));
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }
}

function ensureRestrictionStateInitialized(tree) {
  var history = getCurrentOperationHistory();
  var restrictionHistory = getCurrentRestrictionHistory();

  if (history.length === 0) {
    history = [cloneTree(tree)];
    setGeoGebraListValue(TREE_UI_STATE.historyName, history);
  }

  if (restrictionHistory.length !== history.length) {
    rebuildRestrictionHistoryFromOperationHistory(history);
    return;
  }

  rebuildCurrentRestrictionStateFromHistory();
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

function rebuildLatexHistoryFromOperationHistory(history) {
  var newLatexHistory = [];
  var i;

  for (i = 0; i < history.length; i++) {
    newLatexHistory.push(treeToLatex(history[i]));
  }

  TREE_UI_STATE.latexHistory = newLatexHistory;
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
  var command =
    name + ' = Text("' + escapeGeoGebraCommandString(displayLatex) + '", ' + pointText + ', false, true)';

  setObjectDefinitionCached(name, command);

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
    lines.push("\\text{[" + String(i + 1) + "]} & " + stripOuterVisualParens(history[i]));
  }

  if (lines.length === 0) {
    return "";
  }

  return "\\begin{array}{ll}" + lines.join("\\\\") + "\\end{array}";
}

function exposePublicApi(target) {
  if (!target) {
    return;
  }

  target.InitializeOperationTreeUI = InitializeOperationTreeUI;
  target.ParseButtonAction = ParseButtonAction;
  target.ParseStringtoList = ParseStringtoList;
  target.PrintListToLatex = PrintListToLatex;
  target.PrintListtoLatex = PrintListToLatex;
  target.PrintTreeToLatex = PrintListToLatex;
  target.ArrangeTerm = ArrangeTerm;
  target.CleanUp = CleanUp;
  target.CondenseTerm = CondenseTerm;
  target.ReduceTerm = ReduceTerm;
  target.ArrangeSum = ArrangeSum;
  target.CondenseSum = CondenseSum;
  target.ReduceSum = ReduceSum;
  target.Simplify = Simplify;
  target.DrawListTree = DrawListTree;
  target.GetCaptionOfSubtree = GetCaptionOfSubtree;
  target.GetSubtreeByCaption = GetSubtreeByCaption;
  target.PointToScreenPixels = PointToScreenPixels;
  target.GenerateObjectTypeNameList = GenerateObjectTypeNameList;
  target.HandleTreeCanvasClick = HandleTreeCanvasClick;
  target.HandleTreeBoxClick = HandleTreeBoxClick;
  target.HandleInitialExpressionUpdate = HandleInitialExpressionUpdate;
  attachClickActions(target);
}

if (typeof window !== "undefined") {
  exposePublicApi(window);
}
if (typeof globalThis !== "undefined") {
  exposePublicApi(globalThis);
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

function trimRenderedTreeObjects(prefix, newNodeCount, newEdgeCount) {
  var meta = TREE_UI_STATE.renderedTreeMeta;
  var i;

  if (!meta || meta.prefix !== prefix) {
    return;
  }

  for (i = newEdgeCount; i < meta.edgeCount; i++) {
    deleteIfExists(prefix + "_E" + i);
    forgetUiObjectCache(prefix + "_E" + i);
  }
  for (i = newNodeCount; i < meta.nodeCount; i++) {
    cleanupTrackedBoxAuxObjects(prefix + "_B" + i);
    deleteIfExists(prefix + "_B" + i);
    deleteIfExists(prefix + "_T" + i);
    forgetUiObjectCache(prefix + "_B" + i);
    forgetUiObjectCache(prefix + "_T" + i);
  }
}

function resetTreeRenderingTracking() {
  TREE_UI_STATE.renderedTreeMeta = null;
  TREE_UI_STATE.renderedNodeBoxByPath = Object.create(null);
  TREE_UI_STATE.renderedBoxAuxObjects = Object.create(null);
  TREE_UI_STATE.selectedBoxName = "";
}

function hasTreeObjectsWithPrefix(prefix) {
  var names = getAllObjectNamesSafe();
  var i;

  for (i = 0; i < names.length; i++) {
    if (String(names[i]).indexOf(prefix + "_") === 0) {
      return true;
    }
  }

  return false;
}

function shouldColdStartClearTree(prefix) {
  return (!TREE_UI_STATE.renderedTreeMeta || TREE_UI_STATE.renderedTreeMeta.prefix !== prefix) &&
    hasTreeObjectsWithPrefix(prefix);
}

function clearTreeDrawing(prefix) {
  var names = getAllObjectNamesSafe();

  for (var i = 0; i < names.length; i++) {
    if (String(names[i]).indexOf(prefix + "_") === 0) {
      if (String(names[i]).indexOf(prefix + "_B") === 0) {
        cleanupTrackedBoxAuxObjects(String(names[i]));
      }
      ggbApplet.deleteObject(names[i]);
      forgetUiObjectCache(String(names[i]));
    }
  }

  resetTreeRenderingTracking();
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
