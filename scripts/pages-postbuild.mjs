// Next statik dışa aktarımı segment verisini out/<yol>/__next.<segment>/__PAGE__.txt olarak yazar,
// istemci ise out/<yol>/__next.<segment>.__PAGE__.txt adını ister (404). Dosyaları o adla da kopyalar.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of readdirSync(full)) {
        if (statSync(join(full, file)).isFile())
          copyFileSync(join(full, file), join(dir, `${name}.${file}`));
      }
    }
    walk(full);
  }
}

walk(join(process.cwd(), "out"));
