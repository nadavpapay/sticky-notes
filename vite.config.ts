import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

/* Tailwind's output needs two changes to sit inside someone else's page.

   Its theme variables are written on :root, where they would leak into the
   page, so they move onto the board's root.

   And it wraps everything in cascade layers. Any CSS a page writes outside a
   layer beats every layered rule, so a page's plain `button { background: red }`
   would paint over the board's buttons. Unwrapped, in layer order, the board's
   class-based rules win against a page's element rules on specificity. */
function unlayer(css: string) {
  const order = ["properties", "theme", "base", "components", "utilities"]
  const parts: Record<string, string> = Object.fromEntries(order.map((l) => [l, ""]))
  let rest = ""
  let i = 0
  while (i < css.length) {
    const m = /@layer\s*([\w-]+(?:\s*,\s*[\w-]+)*)\s*([;{])/y
    m.lastIndex = i
    const hit = m.exec(css)
    if (hit && hit[2] === ";") {
      i = m.lastIndex
      continue
    }
    if (hit) {
      let depth = 1
      let j = m.lastIndex
      while (j < css.length && depth) {
        const c = css[j]
        if (c === '"' || c === "'") j = css.indexOf(c, j + 1)
        else if (c === "{") depth++
        else if (c === "}") depth--
        j++
      }
      const name = hit[1].trim()
      const body = css.slice(m.lastIndex, j - 1)
      if (name in parts) parts[name] += body
      else rest += body
      i = j
      continue
    }
    rest += css[i++]
  }
  // Tailwind's fallback for browsers without @property sets its --tw-*
  // variables on every element. Only the board's own need them.
  parts.properties = parts.properties.replace(/\*\s*,\s*:before\s*,\s*:after\s*,\s*::backdrop/g, ".sticky-notes,.sticky-notes *,.sticky-notes :before,.sticky-notes :after")
  return order.map((l) => parts[l]).join("") + rest
}

function packageCss(): Plugin {
  let outDir = "dist"
  return {
    name: "sticky-notes:package-css",
    configResolved(config) {
      outDir = config.build.outDir
    },
    writeBundle(_, bundle) {
      for (const name of Object.keys(bundle)) {
        if (!name.endsWith(".css")) continue
        const file = resolve(outDir, name)
        const css = unlayer(readFileSync(file, "utf8")).replace(/:root\s*,\s*:host/g, ".sticky-notes")
        if (css.includes(":root")) throw new Error(`${name} still writes on :root`)
        if (css.includes("@layer")) throw new Error(`${name} still has a layer`)
        if (/(^|[{},])\*[,{:]/.test(css)) throw new Error(`${name} has a rule for every element`)
        writeFileSync(file, css)
      }
    },
  }
}

const external = [/^react($|\/)/, /^react-dom($|\/)/, "radix-ui", "lucide-react", "clsx", "tailwind-merge", "class-variance-authority"]

export default defineConfig({
  plugins: [react(), tailwindcss(), packageCss()],
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index", cssFileName: "styles" },
    rollupOptions: { external },
    cssCodeSplit: false,
    sourcemap: true,
  },
})
