import { useEffect, useRef, useState } from "react";

function useDragging() {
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

    const isMobile = window.innerWidth <= 768;

    return {
      // x: isMobile ? window.innerWidth * 0.6 : Math.min(1100, window.innerWidth - 334),
      // y: isMobile ? window.innerHeight * 0.6 : 290
      x: isMobile ? window.innerWidth * 0.6 : 0,
      y: isMobile ? window.innerHeight * 0.6 : 0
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
    const box = ref.current.getBoundingClientRect();
    const pageX = e.pageX || e.touches?.[0]?.pageX || 0;
    const pageY = e.pageY || e.touches?.[0]?.pageY || 0;
    
    setRelPos({
      relX: pageX - box.left,
      relY: pageY - box.top,
    });
  }

  function onMove(e) {
    if (!isDragging) return;
    if (!wasDragged) setWasDragged(true);

    const pageX = e.pageX || e.touches?.[0]?.pageX || 0;
    const pageY = e.pageY || e.touches?.[0]?.pageY || 0;
    const box = ref.current.getBoundingClientRect();

    let newX = pageX - relPos.relX;
    let newY = pageY - relPos.relY;

    // Boundary checks
    newX = Math.max(0, Math.min(newX, windowSize.width - box.width));
    newY = Math.max(0, Math.min(newY, windowSize.height - box.height));

    setPos({ x: newX, y: newY });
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
    e.preventDefault();
  }

  function onTouchMove(e) {
    onMove(e.touches[0]);
    e.preventDefault();
  }

  function onTouchEnd(e) {
    setIsDragging(false);
    setTimeout(() => {
      setWasDragged(false);
    }, 1000);
    e.preventDefault();
  }

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.addEventListener("mousedown", onMouseDown);
    element.addEventListener("touchstart", onTouchStart, { passive: false });

    return () => {
      element.removeEventListener("mousedown", onMouseDown);
      element.removeEventListener("touchstart", onTouchStart);
    };
  }, [ref.current]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mouseup", onMouseUp);
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("touchmove", onTouchMove, { passive: false });
      document.addEventListener("touchend", onTouchEnd);
    }

    return () => {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [isDragging]);

  return { 
    ref, 
    x: pos.x, 
    y: pos.y, 
    isDragging, 
    wasDragged,
    isMobile: windowSize.width <= 768
  };
}

export default useDragging;