import katex from "katex";
import { defineMdastPlugin } from "satteri";

export const satteriMathMl = defineMdastPlugin({
  name: "satteri-mathml",
  inlineMath(node) {
    return {
      raw: katex.renderToString(node.value, {
        displayMode: false,
        output: "mathml",
        throwOnError: false,
      }),
      mdxExpressions: false,
    };
  },
  math(node) {
    return {
      raw: katex.renderToString(node.value, {
        displayMode: true,
        output: "mathml",
        throwOnError: false,
      }),
      mdxExpressions: false,
    };
  },
});
