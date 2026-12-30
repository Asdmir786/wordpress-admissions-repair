import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-naskh-arabic";
import "./site.css";
import "./responsive.css";
import "./campus.css";
import "./day.css";
import "./motion.css";
import University from "./University";
createInertiaApp({
  resolve: () => University,
  setup({ el, App, props }) {
    const root = createRoot(el!);
    const render = () => root.render(<App {...props} />);
    // Finish the initial mount before the browser snapshots an incoming page.
    if (document.querySelector('script[type="module"][blocking~="render"]'))
      flushSync(render);
    else render();
  },
});
