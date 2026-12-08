// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

declare module "cookie" {
  export function parse(
    str: string,
    options?: Record<string, unknown>
  ): Record<string, string>;
}
