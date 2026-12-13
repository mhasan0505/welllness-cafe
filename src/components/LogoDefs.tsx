import { LOGO_SVG_DEFS } from "@/data/logoSvg";

export function LogoDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: LOGO_SVG_DEFS }}
    />
  );
}
