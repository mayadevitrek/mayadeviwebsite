import { jsx as reactJSX, jsxs as reactJSXs } from "react/jsx-runtime";
import { localProps } from "./props";
export { Fragment } from "react/jsx-runtime";
export const jsx: typeof reactJSX = (type, props, key) =>
  reactJSX(type, localProps(type, props), key);
export const jsxs: typeof reactJSXs = (type, props, key) =>
  reactJSXs(type, localProps(type, props), key);
