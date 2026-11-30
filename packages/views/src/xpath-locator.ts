import type { ViewNode } from "./view-descriptor-parser.ts";

export interface XPathMatch {
  readonly node: ViewNode;
  readonly path: readonly number[];
}

export interface LocateXPathOptions {
  readonly optional?: boolean;
}

interface XPathStep {
  readonly descendant: boolean;
  readonly tag: string;
  readonly attrName?: string;
  readonly attrValue?: string;
}

function parseStepSegment(
  segment: string,
  descendant: boolean,
  expr: string,
): XPathStep {
  const predicateMatch =
    /^([a-zA-Z_*][a-zA-Z0-9_-]*)(?:\[@([a-zA-Z_][a-zA-Z0-9_-]*)=(?:'([^']*)'|"([^"]*)")\])?$/.exec(
      segment,
    );
  if (!predicateMatch) {
    throw new TypeError(
      `XPATH_INVALID: invalid step '${segment}' in '${expr}'`,
    );
  }

  const tag = predicateMatch[1];
  if (!tag) {
    throw new TypeError(`XPATH_INVALID: missing tag in '${expr}'`);
  }
  const attrName = predicateMatch[2];
  const attrValue = predicateMatch[3] ?? predicateMatch[4];

  return attrName !== undefined && attrValue !== undefined
    ? { descendant, tag, attrName, attrValue }
    : { descendant, tag };
}

function parseXPath(expr: string): readonly XPathStep[] {
  const trimmed = expr.trim();
  if (!trimmed.startsWith("/")) {
    throw new TypeError(
      `XPATH_INVALID: expression must start with '/' (${expr})`,
    );
  }

  const steps: XPathStep[] = [];
  let index = 0;

  while (index < trimmed.length) {
    let descendant = false;
    if (trimmed.startsWith("//", index)) {
      descendant = true;
      index += 2;
    } else if (trimmed[index] === "/") {
      index += 1;
    } else {
      throw new TypeError(
        `XPATH_INVALID: unexpected token at ${String(index)} in '${expr}'`,
      );
    }

    if (index >= trimmed.length) {
      throw new TypeError(`XPATH_INVALID: trailing '/' in '${expr}'`);
    }

    const nextSlash = trimmed.indexOf("/", index);
    const segment =
      nextSlash === -1 ? trimmed.slice(index) : trimmed.slice(index, nextSlash);
    index = nextSlash === -1 ? trimmed.length : nextSlash;
    steps.push(parseStepSegment(segment, descendant, expr));
  }

  return steps;
}

function matchesStep(node: ViewNode, step: XPathStep): boolean {
  if (step.tag !== "*" && node.tag !== step.tag) {
    return false;
  }
  if (step.attrName !== undefined) {
    return node.attrs[step.attrName] === step.attrValue;
  }
  return true;
}

export function locateAllXPath(
  root: ViewNode,
  expr: string,
): readonly XPathMatch[] {
  const steps = parseXPath(expr);
  if (steps.length === 0) {
    return [];
  }

  let candidates: XPathMatch[] = [];
  const firstStep = steps[0];
  if (!firstStep) {
    return [];
  }

  if (firstStep.descendant) {
    function collectDescendant(node: ViewNode, path: readonly number[]): void {
      if (matchesStep(node, firstStep)) {
        candidates.push({ node, path });
      }
      for (const [i, child] of node.children.entries()) {
        collectDescendant(child, [...path, i]);
      }
    }
    collectDescendant(root, []);
  } else if (matchesStep(root, firstStep)) {
    candidates.push({ node: root, path: [] });
  }

  for (const step of steps.slice(1)) {
    const nextCandidates: XPathMatch[] = [];

    for (const candidate of candidates) {
      if (step.descendant) {
        function collectSubtree(node: ViewNode, path: readonly number[]): void {
          for (const [i, child] of node.children.entries()) {
            const childPath = [...path, i];
            if (matchesStep(child, step)) {
              nextCandidates.push({ node: child, path: childPath });
            }
            collectSubtree(child, childPath);
          }
        }
        collectSubtree(candidate.node, candidate.path);
      } else {
        for (const [i, child] of candidate.node.children.entries()) {
          if (matchesStep(child, step)) {
            nextCandidates.push({
              node: child,
              path: [...candidate.path, i],
            });
          }
        }
      }
    }
    candidates = nextCandidates;
  }

  return candidates;
}

export function locateXPath(
  root: ViewNode,
  expr: string,
  options: LocateXPathOptions = {},
): XPathMatch | null {
  const matches = locateAllXPath(root, expr);
  const firstMatch = matches[0];
  if (!firstMatch) {
    if (options.optional === true) {
      return null;
    }
    throw new Error(`XPATH_NOT_FOUND: no node matched '${expr}'`);
  }
  return firstMatch;
}
