import { useEffect, useRef, useState } from "react";

function useDragging() {
  // const [isDragging, setIsDragging] = useState(false);
  // const [wasDragged, setWasDragged] = useState(false);
  // //const [pos, setPos] = useState({ x: 1100, y: 260 });
  // const [pos, setPos] = useState({ x: 0, y: 0 });
  // const ref = useRef(null);
  // const [relPos, setRelPos] = useState({
  //   relX: 0,
  //   relY: 0,
  // });

  const [isDragging, setIsDragging] = useState(false);
  const [wasDragged, setWasDragged] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0
  });
  
  // Calculate initial position based on screen size
  const getInitialPosition = () => {
    // const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    // return {
    //   x: isMobile ? 433 : Math.min(1100, window.innerWidth - 334),
    //   y: isMobile ? 450 : 290
    // };

    if (typeof window === "undefined") return { x: 0, y: 0 }; // Handle SSR

    // const isMobile = window.innerWidth <= 500;
    // return {
    //   x: isMobile ? window.innerWidth * 0.6 : Math.min(1100, window.innerWidth - 334),
    //   y: isMobile ? window.innerHeight * 0.6 : 290
    //   // x: isMobile ? window.innerWidth * 0.6 : 0,
    //   // y: isMobile ? window.innerHeight * 0.6 : 0
    // };

    //const isMobile = window.innerWidth <= 768;
    const isMobile = window.innerWidth <= 700;
    const isSmallScreen = window.innerWidth <= 500;
    return {
      // x: isSmallScreen ? 326 : isMobile ? window.innerWidth * 0.6 : Math.min(1100, window.innerWidth - 334),
      // y: isSmallScreen ? 200 : isMobile ? window.innerHeight * 0.6 : 290
      
      x: isSmallScreen ? window.innerWidth * 0.65 : isMobile ? window.innerWidth * 0.56 : Math.min(1100, window.innerWidth - 334),
      y: isSmallScreen ? window.innerHeight * 0.4 : isMobile ? window.innerHeight * 0.37 : 290
    };

  };

  const [pos, setPos] = useState(getInitialPosition());
  const ref = useRef(null);
  const [relPos, setRelPos] = useState({
    relX: 0,
    relY: 0,
  });

  // Update window size on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
      
      // Adjust position if outside bounds after resize
      const box = ref.current?.getBoundingClientRect();
      if (box) {
        setPos(prev => ({
          x: Math.min(Math.max(0, prev.x), window.innerWidth - box.width),
          y: Math.min(Math.max(0, prev.y), window.innerHeight - box.height)
        }));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function onStart(e) {
    setIsDragging(true);
    const body = document.body;
    const box = ref.current.getBoundingClientRect();
    setRelPos({
      relX: e.pageX - (box.left + body.scrollLeft + body.clientLeft),
      relY: e.pageY - (box.top + body.scrollTop + body.clientTop),
    });
  }

  function onMove(e) {
    if (!wasDragged) setWasDragged(true);
    const x = Math.trunc(e.pageX - relPos.relX);
    const y = Math.trunc(e.pageY - relPos.relY);
    const screenX = window.screen.availWidth;
    const screenY = window.screen.availHeight;
    if (x !== pos.x || y !== pos.y) {
      setPos({
        x:
          x < 0 || x + ref.current.getBoundingClientRect().width + 30 > screenX
            ? pos.x - relPos.x
            : x,
        y:
          y < 0 ||
          y + ref.current.getBoundingClientRect().height + 130 > screenY
            ? pos.y - relPos.y
            : y,
      });
    }
  }

  function onMouseDown(e) {
    if (e.button !== 0) return;
    onStart(e);
    e.preventDefault();
  }

  function onMouseUp(e) {
    setIsDragging(false);
    setTimeout(() => {
      setWasDragged(false);
    }, 1000);
    e.preventDefault();
  }

  function onMouseMove(e) {
    onMove(e);
    e.preventDefault();
  }

  function onTouchStart(e) {
    onStart(e.touches[0]);
    document.addEventListener("touchmove", onTouchMove, {
      passive: false,
    });
    document.addEventListener("touchend", onTouchEnd, { passive: false });
    // e.preventDefault();
  }

  function onTouchMove(e) {
    onMove(e.touches[0]);
    e.preventDefault();
  }

  function onTouchEnd(e) {
    document.removeEventListener("touchmove", onTouchMove);
    document.removeEventListener("touchend", onTouchEnd);
    setIsDragging(false);
    // e.preventDefault();
  }

  // When the element mounts, attach an mousedown listener
  useEffect(() => {
    ref.current?.addEventListener("mousedown", onMouseDown);
    ref.current?.addEventListener("touchstart", onTouchStart);

    return () => {
      ref.current?.removeEventListener("mousedown", onMouseDown);
      ref.current?.removeEventListener("touchstart", onTouchStart);
    };
  }, [ref.current]);

  // Everytime the isDragging state changes, assign or remove
  // the corresponding mousemove and mouseup handlers
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mouseup", onMouseUp);
      document.addEventListener("mousemove", onMouseMove);

      document.addEventListener("touchmove", onTouchMove);
      document.addEventListener("touchend", onTouchEnd);
    } else {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousemove", onMouseMove);

      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    }
    return () => {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousemove", onMouseMove);

      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [isDragging]);

  return { ref, x: pos.x, y: pos.y, isDragging, wasDragged };
}

export default useDragging;
