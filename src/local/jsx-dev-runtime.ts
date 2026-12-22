import { jsxDEV as reactJSXDev } from "react/jsx-dev-runtime";
import { localProps } from "./props";
export { Fragment } from "react/jsx-dev-runtime";
export const jsxDEV: typeof reactJSXDev = (type, props, ...rest) =>
  reactJSXDev(type, localProps(type, props), ...rest);
