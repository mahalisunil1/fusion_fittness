"use client"

import { motion } from "framer-motion"
import { textContainer, textWord } from "../lib/animations/text"

export default function AnimatedText({
  text,
  className = "",
}: {
  text: string
  className?: string
}) {
  return (
    <motion.span
      variants={textContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={`inline-flex items-baseline gap-3 ${className}`}
    >
      {text.split(" ").map((word, i, arr) => (
        <motion.span key={i} variants={textWord} className="inline-block">
          {word}
          {i < arr.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </motion.span>
  )
}
