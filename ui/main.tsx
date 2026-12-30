import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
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
    createRoot(el!).render(<App {...props} />);
  },
});
