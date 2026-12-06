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
      // empty button: add text. Icon-only button: add an aria-label.
      if (/<button([^>]*)>\s*<\/button>/i.test(el)) {
        return el.replace(/<button([^>]*)>\s*<\/button>/i, "<button$1>Button text</button>");
      }
      return el.replace(/^<button(?=[\s>])/i, '<button aria-label="Describe what this button does"');

    case "link-name":
      // empty link: add text. Icon-only link: add an aria-label.
      if (/<a([^>]*)>\s*<\/a>/i.test(el)) {
        return el.replace(/<a([^>]*)>\s*<\/a>/i, "<a$1>Link text</a>");
      }
      return el.replace(/^<a(?=[\s>])/i, '<a aria-label="Describe where this link goes"');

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