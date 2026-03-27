import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const frameCount = 240;

function App() {
  const canvasRef = useRef(null);
  const bgRef = useRef(null);
  const textRefs = useRef([]);
  // We use a state just to track load progress
  const [loadedFrames, setLoadedFrames] = useState(0);
  const imagesRef = useRef([]);

  useEffect(() => {
    // 1. Preload all images properly
    const loadImages = () => {
      let loaded = 0;
      const images = [];
      for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        const num = i.toString().padStart(3, "0");
        img.src = `/cubestellar/ezgif-frame-${num}.jpg`;
        img.onload = () => {
          loaded++;
          setLoadedFrames(loaded);
          if (loaded === frameCount) {
            setupAnimation(images);
          }
        };
        images.push(img);
      }
      imagesRef.current = images;
    };

    loadImages();

    // Cleanup
    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const setupAnimation = (images) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Resize canvas
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderFrame(currentFrame.frame);
    };

    window.addEventListener("resize", resize);

    const currentFrame = { frame: 0 };

    // Function to render the frame covering the canvas
    const renderFrame = (index) => {
      if (!images[index] || !images[index].complete) return;
      const img = images[index];

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgWidth = img.width;
      const imgHeight = img.height;

      // Calculate the scale to "cover" the canvas
      let scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);

      // If we want it contained instead, we use Math.min, but cover is better for cinematic.
      // But a cube might get cut off if we cover, so let's try a hybrid or keep it fully visible.
      // Since it's a 3D element on a dark background, the image is probably mostly black/dark.
      // So 'cover' is ideal to avoid borders, but let's make sure it doesn't zoom in TOO much.
      scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);

      const x = canvasWidth / 2 - (imgWidth / 2) * scale;
      const y = canvasHeight / 2 - (imgHeight / 2) * scale;

      ctx.fillStyle = "#010101"; // Fallback background
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(img, x, y, imgWidth * scale, imgHeight * scale);
    };

    // Initial resize + render
    resize();

    // Setup the ScrollTrigger to animate the `currentFrame` object
    gsap.to(currentFrame, {
      frame: frameCount - 1,
      snap: "frame",
      ease: "none",
      scrollTrigger: {
        trigger: bgRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5, // smooth scrubbing
        onUpdate: () => renderFrame(currentFrame.frame),
      },
    });

    // Animate texts for a parallax effect
    textRefs.current.forEach((el, index) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 100 },
        {
          autoAlpha: 1,
          y: 0,
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            end: "bottom 20%",
            scrub: 1,
          },
        },
      );
    });

    return () => {
      window.removeEventListener("resize", resize);
    };
  };

  return (
    <div className="bg-[#030303] text-white overflow-hidden font-sans">
      {/* Loading Overlay */}
      {loadedFrames < frameCount && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#010101]">
          <h1 className="text-2xl font-display font-light tracking-[0.3em] mb-4">
            INITIALIZING
          </h1>
          <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${(loadedFrames / frameCount) * 100}%` }}
            />
          </div>
          <p className="mt-4 text-xs font-mono text-gray-500">
            {loadedFrames} / {frameCount} VORTEX FRAMES
          </p>
        </div>
      )}

      {/* Fixed Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-60" />
      </div>

      {/* Scrollable Content Container */}
      <div ref={bgRef} className="relative z-10 w-full pb-[20vh]">
        {/* Section 1 */}
        <section className="h-screen w-full flex items-center justify-center pt-24">
          <div
            className="text-center px-4"
            ref={(el) => (textRefs.current[0] = el)}
          >
            <p className="text-sm md:text-md uppercase tracking-[0.5em] text-gray-400 mb-6 font-display">
              Introducing CubeStellar
            </p>
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-bold tracking-tight text-white mix-blend-difference">
              A NEW <br />
              <span className="text-gradient">DIMENSION</span>
            </h1>
            <p className="mt-8 text-lg font-light text-gray-400 max-w-xl mx-auto">
              Experience the convergence of luxury and mathematics. Form defined
              by logic, perfection visualized in 3D.
            </p>
          </div>
        </section>

        {/* Section 2 */}
        <section className="h-screen w-full flex items-center justify-start md:pl-32 mt-[50vh]">
          <div
            className="glass p-10 md:p-16 rounded-3xl max-w-2xl"
            ref={(el) => (textRefs.current[1] = el)}
          >
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6 tracking-tight">
              CINEMATIC GEOMETRY
            </h2>
            <p className="text-gray-300 text-lg md:text-xl leading-relaxed font-light">
              Crafted from the ground up to manipulate light, the surface adapts
              and refracts every beam, revealing the sheer computational power
              encapsulated within.
            </p>
            <div className="mt-8 h-[1px] w-full bg-gradient-to-r from-white/30 to-transparent" />
            <p className="mt-6 text-sm text-gray-500 font-mono tracking-widest">
              01 - PERFECT FORM
            </p>
          </div>
        </section>

        {/* Section 3 */}
        <section className="h-screen w-full flex items-center justify-end md:pr-32 mt-[50vh]">
          <div
            className="max-w-xl text-right"
            ref={(el) => (textRefs.current[2] = el)}
          >
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
              DECONSTRUCTED
              <br />
              <span className="text-gray-500">REALITY</span>
            </h2>
            <p className="mt-8 text-xl font-light text-gray-400 leading-relaxed">
              When forced to reveal its core, the structure expands
              methodically. Every individual facet independently floating, bound
              together only by underlying physics protocols.
            </p>
          </div>
        </section>

        {/* Section 4 */}
        <section className="h-screen w-full flex items-center justify-start md:pl-24 mt-[50vh]">
          <div
            className="glass p-12 rounded-[2rem] max-w-lg border-t border-white/10"
            ref={(el) => (textRefs.current[3] = el)}
          >
            <h2 className="text-4xl font-display font-bold mb-4">
              THE CORE ENGINE
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg pb-6">
              Beneath the surface lies an intricate matrix. It breathes. It
              shifts.
            </p>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center">
                <span className="text-xs">OS</span>
              </div>
              <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center">
                <span className="text-xs">AI</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5 / Footer */}
        <section className="h-screen w-full flex items-end justify-center pb-32">
          <div className="text-center" ref={(el) => (textRefs.current[4] = el)}>
            <div className="w-[1px] h-32 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-12"></div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-widest text-gradient mix-blend-plus-lighter mb-8">
              PULLS ITSELF
              <br />
              TOGETHER
            </h2>
            <button className="px-10 py-5 rounded-full bg-white text-black font-semibold tracking-wider hover:bg-gray-200 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
              PRE-ORDER NOW
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
