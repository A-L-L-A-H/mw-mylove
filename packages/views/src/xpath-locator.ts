import type { ViewNode, ViewNodeTag } from "./view-descriptor-parser.ts";

interface LocatorPredicateAttribute {
  readonly kind: "attribute";
  readonly name: string;
  readonly value: string;
}

interface LocatorPredicatePosition {
  readonly kind: "position";
  readonly value: number;
}

type LocatorPredicate = LocatorPredicateAttribute | LocatorPredicatePosition;

interface LocatorStep {
  readonly axis: "child" | "descendant";
  readonly tag: ViewNodeTag;
  readonly predicates: readonly LocatorPredicate[];
}

export interface LocateNodeOptions {
  readonly optional?: boolean;
}

const TAG_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*/;
const ATTRIBUTE_PREDICATE_PATTERN =
  /^@([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(['"])(.*)\2$/;

function parsePredicate(source: string): LocatorPredicate {
  const content = source.trim();
  if (/^\d+$/.test(content)) {
    const value = Number(content);
    if (value >= 1) {
      return { kind: "position", value };
    }
  }
  const attribute = ATTRIBUTE_PREDICATE_PATTERN.exec(content);
  if (attribute?.[1] !== undefined && attribute[3] !== undefined) {
    return { kind: "attribute", name: attribute[1], value: attribute[3] };
  }
  throw new TypeError(`XPATH_LOCATOR_INVALID: predicate '${source}'`);
}

function parseStepPredicates(source: string): readonly LocatorPredicate[] {
  const predicates: LocatorPredicate[] = [];
  const pattern = /\[([^[\]]+)\]/g;
  let match = pattern.exec(source);
  while (match !== null) {
    if (match[1] !== undefined) {
      predicates.push(parsePredicate(match[1]));
    }
    match = pattern.exec(source);
  }
  if (predicates.length === 0 && source.trim() !== "") {
    throw new TypeError(`XPATH_LOCATOR_INVALID: predicates '${source}'`);
  }
  return predicates;
}

function parseXPath(xpath: string): readonly LocatorStep[] {
  const source = xpath.trim();
  if (!source.startsWith("/")) {
    throw new TypeError(`XPATH_LOCATOR_INVALID: '${xpath}' must start with /`);
  }
  const steps: LocatorStep[] = [];
  let cursor = 0;
  while (cursor < source.length) {
    let axis: LocatorStep["axis"];
    if (source.startsWith("//", cursor)) {
      axis = "descendant";
      cursor += 2;
    } else if (source[cursor] === "/") {
      axis = "child";
      cursor += 1;
    } else {
      throw new TypeError(`XPATH_LOCATOR_INVALID: '${xpath}' has invalid axis`);
    }
    const remainder = source.slice(cursor);
    const tagMatch = TAG_PATTERN.exec(remainder);
    if (tagMatch === null) {
      throw new TypeError(`XPATH_LOCATOR_INVALID: '${xpath}' has no tag`);
    }
    const tag = tagMatch[0] as ViewNodeTag;
    cursor += tag.length;
    let predicateSource = "";
    while (source[cursor] === "[") {
      const close = source.indexOf("]", cursor);
      if (close === -1) {
        throw new TypeError(`XPATH_LOCATOR_INVALID: '${xpath}' has open predicate`);
      }
      predicateSource += source.slice(cursor, close + 1);
      cursor = close + 1;
    }
    steps.push({ axis, tag, predicates: parseStepPredicates(predicateSource) });
  }
  if (steps.length === 0) {
    throw new TypeError(`XPATH_LOCATOR_INVALID: '${xpath}' has no steps`);
  }
  return steps;
}

function applyPredicates(
  candidates: readonly ViewNode[],
  predicates: readonly LocatorPredicate[],
): readonly ViewNode[] {
  let selected = candidates;
  for (const predicate of predicates) {
    if (predicate.kind === "attribute") {
      selected = selected.filter((node) => node.attrs[predicate.name] === predicate.value);
      continue;
    }
    const target = selected[predicate.value - 1];
    selected = target === undefined ? [] : [target];
  }
  return selected;
}

function collectDescendantMatches(
  node: ViewNode,
  step: LocatorStep,
  output: ViewNode[],
): void {
  const siblings = node.children.filter((child) => child.tag === step.tag);
  output.push(...applyPredicates(siblings, step.predicates));
  for (const child of node.children) {
    collectDescendantMatches(child, step, output);
  }
}

function evaluateStep(
  context: readonly ViewNode[],
  step: LocatorStep,
  isFirstStep: boolean,
): readonly ViewNode[] {
  const matches: ViewNode[] = [];
  for (const node of context) {
    if (step.axis === "child") {
      if (isFirstStep && node.tag === step.tag) {
        matches.push(...applyPredicates([node], step.predicates));
        continue;
      }
      const children = node.children.filter((child) => child.tag === step.tag);
      matches.push(...applyPredicates(children, step.predicates));
      continue;
    }
    collectDescendantMatches(node, step, matches);
  }
  return [...new Set(matches)];
}

export function locateNode(
  root: ViewNode,
  xpath: string,
  options?: LocateNodeOptions,
): ViewNode | null {
  const steps = parseXPath(xpath);
  let context: readonly ViewNode[] = [root];
  for (const [index, step] of steps.entries()) {
    context = evaluateStep(context, step, index === 0);
    if (context.length === 0) {
      break;
    }
  }
  if (context.length === 0) {
    if (options?.optional === true) {
      return null;
    }
    throw new Error(`XPATH_LOCATOR_NOT_FOUND: '${xpath}' matched no nodes`);
  }
  if (context.length > 1) {
    throw new Error(
      `XPATH_LOCATOR_AMBIGUOUS: '${xpath}' matched ${context.length} nodes`,
    );
  }
  return context[0] ?? null;
}
