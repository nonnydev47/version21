// lib/hooks/usePreventLayout.ts
"use client";
import { useEffect } from "react";

const FIXED_SELECTOR = ".fixed, .sticky, [data-scrollbar-compensate]";

export default function usePreventLayoutShift(open: boolean) {
  useEffect(() => {
    if (!open) return;

    // compute scrollbar width
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      // store as CSS var for easy use
      document.documentElement.style.setProperty(
        "--sbw",
        `${scrollbarWidth}px`
      );

      // 1) pad the body so content width is preserved (prevents content jump)
      const originalBodyPaddingRight = document.body.style.paddingRight;
      document.body.style.paddingRight = `calc(${
        originalBodyPaddingRight || "0px"
      } + var(--sbw))`;

      // 2) optionally compensate fixed/sticky elements (navbars, dialogs, toolbars)
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>(FIXED_SELECTOR)
      );
      const originalRightMap = new Map<HTMLElement, string>();
      nodes.forEach((el) => {
        originalRightMap.set(el, el.style.right || "");
        // add a small inline compensation so elements anchored to the right keep their place
        el.style.right = `calc(${el.style.right || "0px"} + var(--sbw))`;
        // for centered elements (left:50% translate(-50%)), adding margin-right helps:
        el.style.marginRight = `calc(${
          el.style.marginRight || "0px"
        } + var(--sbw))`;
      });

      // lock scroll
      const originalOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";

      // cleanup function
      return () => {
        // restore
        document.documentElement.style.overflow = originalOverflow || "";
        document.documentElement.style.removeProperty("--sbw");
        document.body.style.paddingRight = originalBodyPaddingRight || "";

        nodes.forEach((el) => {
          el.style.right = originalRightMap.get(el) || "";
          el.style.marginRight = "";
        });
      };
    } else {
      // no scrollbar width to compensate; still lock scroll
      const originalOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = originalOverflow || "";
      };
    }
  }, [open]);
}
