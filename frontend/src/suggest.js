// Builds a suggested correction from the real HTML of the problem element.
// These are starting points. The developer must review and adjust them.
export function suggestFix(ruleId, html) {
  const el = String(html || "");
  switch (ruleId) {
    case "html-has-lang":
      return el.replace(/^<html/i, '<html lang="en"');

    case "image-alt":
      return el.replace(/<img/i, '<img alt="Describe this image here"');

    case "button-name":
      return el.replace(/<button([^>]*)>\s*<\/button>/i, "<button$1>Button text</button>");

    case "link-name":
      return el.replace(/<a([^>]*)>\s*<\/a>/i, "<a$1>Link text</a>");

    case "label": {
      const m = el.match(/\sid=["']([^"']+)["']/i);
      const id = m ? m[1] : "field-id";
      const field = m ? el : el.replace(/<(input|select|textarea)/i, `<$1 id="${id}"`);
      return `<label for="${id}">Label text</label>\n${field}`;
    }

    case "color-contrast":
      return el.replace(/(?<![-\w])color\s*:\s*#[0-9a-f]{3,8}/i, "color:#222222");

    default:
      return null;
  }
}