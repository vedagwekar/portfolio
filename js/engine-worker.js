// runs the picture off the page's own thread
import { engine } from "./engine.js?v=109";
let run = null;
onmessage = ({ data }) => { if (data.canvas) run = engine(data.canvas, data.opt, (m) => postMessage(m)); else run?.(data); };
