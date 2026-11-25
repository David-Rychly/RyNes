// `*.md` files are raw modules (see `turbopack.rules` in next.config.ts): importing one gives its text.
declare module "*.md" {
  const content: string;
  export default content;
}
