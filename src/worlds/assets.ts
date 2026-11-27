export type WorldAssets = Record<'drone'|'camera'|'product',HTMLImageElement>;
let pending:Promise<WorldAssets>|undefined;
let fonts:Promise<unknown>|undefined;
export function loadWorldFonts(){return fonts??=Promise.all([
  document.fonts.load('400 40px Inter','DDO İıŞşĞğÜüÖöÇç'),
  document.fonts.load('500 40px Inter','DDO İıŞşĞğÜüÖöÇç'),
]);}
export function loadWorldAssets(){
  return pending??=Promise.all(['drone','camera','product'].map(async name=>{
    const image=new Image();image.src=`/worlds/${name}.webp`;await image.decode();return [name,image] as const;
  })).then(entries=>Object.fromEntries(entries) as WorldAssets);
}
