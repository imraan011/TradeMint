import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ScrollTrigger ko ek hi centralized jagah register kar rahe hain
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
