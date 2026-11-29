export class XmlCompatError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "XmlCompatError";
  }
}

const SUPPORTED_ELEMENTS = new Set(["odoo", "data", "record", "field"]);

export interface XmlField {
  readonly name: string;
  readonly value: string;
}

export interface XmlRecord {
  readonly externalId: string;
  readonly model: string;
  readonly fields: XmlField[];
}

interface XmlElement {
  readonly tag: string;
  readonly attrs: Record<string, string>;
  readonly children: XmlElement[];
  readonly text: string;
}

/** Minimal well-formed XML parser: elements, attributes, text, entities. */
export function parseXml(raw: string, sourcePath: string): XmlElement {
  const stack: XmlElement[] = [];
  let root: XmlElement | null = null;
  let index = 0;
  const decode = (text: string) =>
    text
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&quot;", '"')
      .replaceAll("&apos;", "'")
      .replaceAll("&amp;", "&");

  const textBuffers: string[][] = [[]];

  while (index < raw.length) {
    if (raw.startsWith("<!--", index)) {
      const end = raw.indexOf("-->", index);
      if (end === -1) {
        throw new XmlCompatError(
          "XML_MALFORMED",
          `XML_MALFORMED: unterminated comment: ${sourcePath}`,
        );
      }
      index = end + 3;
      continue;
    }
    if (raw[index] === "<") {
      if (raw[index + 1] === "/") {
        const end = raw.indexOf(">", index);
        const tagName = raw.slice(index + 2, end).trim();
        const closing = stack.pop();
        if (!closing || closing.tag !== tagName) {
          throw new XmlCompatError(
            "XML_MALFORMED",
            `XML_MALFORMED: mismatched closing tag ${tagName}: ${sourcePath}`,
          );
        }
        const textBuffer = textBuffers.pop();
        if (!textBuffer) {
          throw new XmlCompatError(
            "XML_MALFORMED",
            `XML_MALFORMED: missing text buffer: ${sourcePath}`,
          );
        }
        closing.text = decode(textBuffer.join(""));
        index = end + 1;
      } else if (raw[index + 1] === "?") {
        const end = raw.indexOf("?>", index);
        index = end + 2;
      } else {
        const end = raw.indexOf(">", index);
        if (end === -1) {
          throw new XmlCompatError(
            "XML_MALFORMED",
            `XML_MALFORMED: unterminated tag: ${sourcePath}`,
          );
        }
        let inner = raw.slice(index + 1, end);
        const selfClosing = inner.endsWith("/");
        if (selfClosing) {
          inner = inner.slice(0, -1);
        }
        const attrs: Record<string, string> = {};
        const tagMatch = /^([a-zA-Z_:][a-zA-Z0-9_:.-]*)/.exec(inner.trim());
        if (!tagMatch) {
          throw new XmlCompatError(
            "XML_MALFORMED",
            `XML_MALFORMED: tag name missing: ${inner}: ${sourcePath}`,
          );
        }
        const attrBody = inner.trim().slice(tagMatch[1].length);
        const attrPattern = /^([a-zA-Z_:][a-zA-Z0-9_:.-]*)\s*=\s*"([^"]*)"/;
        let match: RegExpExecArray | null;
        let attrRemainder = attrBody;
        while (attrRemainder.trim() !== "") {
          attrRemainder = attrRemainder.replaceAll(/^\s+/g, "");
          match = attrPattern.exec(attrRemainder);
          if (!match) {
            throw new XmlCompatError(
              "XML_ATTR_MALFORMED",
              `XML_ATTR_MALFORMED: bad attribute syntax: ${attrRemainder}: ${sourcePath}`,
            );
          }
          attrs[match[1]] = decode(match[2]);
          attrRemainder = attrRemainder.slice(match[0].length);
        }
        const tag = tagMatch[1];
        const element: XmlElement = { tag, attrs, children: [], text: "" };
        textBuffers.push([]);
        if (stack.length === 0) {
          if (root) {
            throw new XmlCompatError(
              "XML_MALFORMED",
              `XML_MALFORMED: multiple root elements: ${sourcePath}`,
            );
          }
          root = element;
        } else {
          stack.at(-1).children.push(element);
        }
        stack.push(element);
        index = end + 1;
        if (selfClosing) {
          stack.pop();
          const textBuffer = textBuffers.pop();
          if (!textBuffer) {
            throw new XmlCompatError(
              "XML_MALFORMED",
              `XML_MALFORMED: missing text buffer: ${sourcePath}`,
            );
          }
          element.text = decode(textBuffer.join(""));
        }
      }
    } else {
      const nextTag = raw.indexOf("<", index);
      const textChunk = raw.slice(index, nextTag === -1 ? raw.length : nextTag);
      textBuffers.at(-1).push(textChunk);
      index = nextTag === -1 ? raw.length : nextTag;
    }
  }
  if (stack.length > 0 || !root) {
    throw new XmlCompatError(
      "XML_MALFORMED",
      `XML_MALFORMED: unclosed elements: ${sourcePath}`,
    );
  }
  return root;
}

export function parseXmlRecords(raw: string, sourcePath: string): XmlRecord[] {
  const root = parseXml(raw, sourcePath);
  const dataContainer =
    root.tag === "data"
      ? root
      : (root.children.find((el) => el.tag === "data") ?? root);
  if (root.tag !== "odoo" && root.tag !== "data") {
    throw new XmlCompatError(
      "XML_CONTAINER_MISSING",
      `XML_CONTAINER_MISSING: expected <odoo> or <data> root: ${sourcePath}`,
    );
  }
  const records: XmlRecord[] = [];
  for (const element of dataContainer.children) {
    if (!SUPPORTED_ELEMENTS.has(element.tag)) {
      throw new XmlCompatError(
        "XML_ELEMENT_UNSUPPORTED",
        `XML_ELEMENT_UNSUPPORTED: unsupported element <${element.tag}>: ${sourcePath}`,
      );
    }
    if (element.tag !== "record") {
      continue;
    }
    const externalId = element.attrs.id;
    const model = element.attrs.model;
    if (!externalId || !model) {
      throw new XmlCompatError(
        "XML_RECORD_INCOMPLETE",
        `XML_RECORD_INCOMPLETE: record needs id and model: ${sourcePath}`,
      );
    }
    const fields: XmlField[] = element.children.map((child) => {
      if (child.tag !== "field") {
        throw new XmlCompatError(
          "XML_ELEMENT_UNSUPPORTED",
          `XML_ELEMENT_UNSUPPORTED: unsupported element <${child.tag}> ` +
            `inside record: ${sourcePath}`,
        );
      }
      if (!child.attrs.name) {
        throw new XmlCompatError(
          "XML_FIELD_NAME_MISSING",
          `XML_FIELD_NAME_MISSING: field element needs name attribute: ${sourcePath}`,
        );
      }
      return { name: child.attrs.name, value: child.text };
    });
    records.push({ externalId, model, fields });
  }
  return records;
}
