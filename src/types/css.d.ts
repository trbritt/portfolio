import "react";

// Components pass numbers to the kit through custom properties: a span's years, a grid's columns.
declare module "react" {
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
