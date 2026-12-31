export default function CategoryIcon({ slug, name }: { slug: string; name: string }) {
  const key = `${slug} ${name}`.toLowerCase();
  let shape: React.ReactNode;
  if (/bedroom|beds|mattress/.test(key)) shape = <><path d="M9 40V24h46v16M9 31h46M9 40v7m46-7v7" /><path d="M14 24v7m14-7v7" /></>;
  else if (/dining|kitchen|chair|stool/.test(key)) shape = <><path d="M22 12v17m-7-17v7a7 7 0 0 0 14 0v-7M22 29v24m-13 0h26M43 12v41m0-41c8 0 12 6 12 14H43" /></>;
  else if (/office|desk|work/.test(key)) shape = <><path d="M10 24h44v8H10zM15 32v21m34-21v21M22 18h20" /><path d="M23 39h18v14H23z" /></>;
  else if (/outdoor|garden|patio/.test(key)) shape = <><path d="M32 10v43M15 53h34M32 13C18 13 13 4 13 4s15-1 19 9Zm0 12c13 0 19-9 19-9s-15-1-19 9Zm0 3C19 28 14 20 14 20s14 0 18 8Zm0 12c12 0 18-8 18-8s-14 0-18 8Z" /></>;
  else if (/entry|door|hall/.test(key)) shape = <><path d="M18 54V12h30v42M25 54V19h23v35" /><circle cx="41" cy="37" r="1.5" /></>;
  else if (/mirror/.test(key)) shape = <><path d="M32 8c-12 0-20 9-20 22s8 22 20 22 20-9 20-22S44 8 32 8Z" /><path d="M32 52v5m-9 0h18" /></>;
  else if (/light|lamp/.test(key)) shape = <><path d="M20 27a12 12 0 1 1 24 0c0 5-4 8-6 12H26c-2-4-6-7-6-12Zm7 17h10m-9 5h8m-6 5h4M32 3v5m21 5-4 4M11 13l4 4M7 31H3m58 0h-4" /></>;
  else if (/decor|vase|art/.test(key)) shape = <><path d="M25 10h14l-2 11c7 8 11 18 11 27a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5c0-9 4-19 11-27l-2-11Zm2 0h10M20 38h24" /></>;
  else shape = <><path d="M8 27h48v13H8zM13 40v13m38-13v13M17 27v-6a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v6" /></>;
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-9 w-9 text-[#9b5530]">{shape}</svg>;
}
