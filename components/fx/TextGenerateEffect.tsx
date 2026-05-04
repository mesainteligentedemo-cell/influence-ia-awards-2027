"use client";

import { useEffect } from "react";
import { motion, stagger, useAnimate } from "framer-motion";
import { cn } from "@/lib/cn";

interface TextGenerateEffectProps {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  cyanWords?: string[];
}

/**
 * TextGenerateEffect · word-by-word reveal with blur-fade
 * Inspired by Aceternity UI text-generate-effect (MIT)
 */
export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.5,
  cyanWords = [],
}: TextGenerateEffectProps) => {
  const [scope, animate] = useAnimate();
  const wordsArray = words.split(" ");

  useEffect(() => {
    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
        y: 0,
      },
      {
        duration: duration ? duration : 1,
        delay: stagger(0.12),
        ease: [0.16, 1, 0.3, 1],
      },
    );
  }, [scope, animate, duration, filter]);

  const renderWords = () => {
    return (
      <motion.div ref={scope}>
        {wordsArray.map((word, idx) => {
          const isCyan = cyanWords.some((w) => w.toLowerCase() === word.toLowerCase().replace(/[.,!?]/g, ""));
          return (
            <motion.span
              key={`${word}-${idx}`}
              className={cn(
                "inline-block",
                isCyan ? "text-cyan italic" : "text-bone",
              )}
              style={{
                opacity: 0,
                filter: filter ? "blur(10px)" : "none",
                transform: "translateY(20px)",
              }}
            >
              {word}
              {idx < wordsArray.length - 1 && " "}
            </motion.span>
          );
        })}
      </motion.div>
    );
  };

  return <div className={cn(className)}>{renderWords()}</div>;
};
