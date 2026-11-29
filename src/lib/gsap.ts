"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

// Registering a plugin twice is harmless, but keeping the single call here
// means animation code never has to think about it: import gsap from this
// module and ScrollTrigger / ScrollToPlugin are always ready.
// GSAP is the only animation library on this site (see CLAUDE.md).
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export { gsap, ScrollTrigger, ScrollToPlugin };
