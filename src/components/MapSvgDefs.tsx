import { MAP_SVG_DEFS } from "@/data/mapSvg";

export function MapSvgDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: MAP_SVG_DEFS }}
    />
  );
}
