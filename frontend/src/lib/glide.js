import { useEffect } from "react";

/** Links within the page travel there smoothly; everything else jumps. */
export const useGlide = () => {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const stop = () => root.classList.remove("is-gliding");

    const onClick = (e) => {
      if (!e.target.closest?.('a[href^="#"]')) return;
      root.classList.add("is-gliding");
      // Safari only recently learned "scrollend", so time ends it as well.
      clearTimeout(timer);
      timer = setTimeout(stop, 1500);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("scrollend", stop);
    return () => {
      clearTimeout(timer);
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("scrollend", stop);
    };
  }, []);
};
