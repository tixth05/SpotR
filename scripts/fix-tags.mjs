import fs from "fs";
import path from "path";

const root = path.join(process.cwd(), "src");
const d = "div";

function walk(dir) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p);
    else if (name.name.endsWith(".tsx") || name.name.endsWith(".ts")) {
      let c = fs.readFileSync(p, "utf8");
      const next = c.replace(/<\/?motionToasts\b/g, (m) =>
        m.startsWith("</") ? `</${d}` : `<${d}`
      );
      if (next !== c) {
        fs.writeFileSync(p, next);
        console.log("fixed", p);
      }
    }
  }
}

walk(root);
