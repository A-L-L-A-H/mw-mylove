import { describe, expect, test } from "bun:test";
import { parseXmlRecords } from "../src/xml-compat-loader.ts";

const VALID_XML = `
<odoo>
  <data>
    <record id="partner_1" model="res.partner">
      <field name="name">Acme</field>
      <field name="email">acme@example.com</field>
    </record>
  </data>
</odoo>
`;

describe("parseXmlRecords", () => {
  test("constrained XML maps to same record format", () => {
    const records = parseXmlRecords(VALID_XML, "/data/partner.xml");
    expect(records).toHaveLength(1);
    expect(records[0].externalId).toBe("partner_1");
    expect(records[0].model).toBe("res.partner");
    expect(records[0].fields).toEqual([
      { name: "name", value: "Acme" },
      { name: "email", value: "acme@example.com" },
    ]);
  });

  test("unsupported XML element fails load", () => {
    const bad = `<odoo><data><template id="t"/><record id="r" model="m"><field name="a">1</field></record></data></odoo>`;
    expect(() => parseXmlRecords(bad, "/data/bad.xml")).toThrow(
      "XML_ELEMENT_UNSUPPORTED",
    );
  });

  test("unsupported element inside record fails", () => {
    const bad = `<odoo><data><record id="r" model="m"><delete model="m"/></record></data></odoo>`;
    expect(() => parseXmlRecords(bad, "/data/bad.xml")).toThrow(
      "XML_ELEMENT_UNSUPPORTED",
    );
  });

  test("missing container fails", () => {
    expect(() => parseXmlRecords("<records/>", "/data/bad.xml")).toThrow(
      "XML_CONTAINER_MISSING",
    );
  });

  test("record without id fails", () => {
    const bad = `<odoo><data><record model="m"><field name="a">1</field></record></data></odoo>`;
    expect(() => parseXmlRecords(bad, "/data/bad.xml")).toThrow(
      "XML_RECORD_INCOMPLETE",
    );
  });

  test("field without name fails", () => {
    const bad = `<odoo><data><record id="r" model="m"><field>1</field></record></data></odoo>`;
    expect(() => parseXmlRecords(bad, "/data/bad.xml")).toThrow(
      "XML_FIELD_NAME_MISSING",
    );
  });

  test("malformed XML fails", () => {
    const bad = `<odoo><data><record id="r" model="m"></data></odoo>`;
    expect(() => parseXmlRecords(bad, "/data/bad.xml")).toThrow(
      "XML_MALFORMED",
    );
  });

  test("entities are decoded in field values", () => {
    const xml = `<odoo><data><record id="r" model="m"><field name="expr">a &amp; b &lt;c&gt;</field></record></data></odoo>`;
    const records = parseXmlRecords(xml, "/data/e.xml");
    expect(records[0].fields[0].value).toBe("a & b <c>");
  });
});
