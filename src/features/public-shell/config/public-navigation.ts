export type PublicNavItem = {
  to: string;
  label: string;
  desktopLabel?: string;
  footerGroup?: "Ofertas" | "Empresa";
  primary?: boolean;
};

export const publicNavItems: PublicNavItem[] = [
  { to: "/", label: "Home" },
  { to: "/cursos", label: "Cursos", footerGroup: "Ofertas", primary: true },
  { to: "/consultoria", label: "Consultoria", footerGroup: "Ofertas", primary: true },
  { to: "/agenda", label: "Agenda", footerGroup: "Ofertas", primary: true },
  { to: "/in-company", label: "In Company", footerGroup: "Ofertas", primary: true },
  { to: "/sobre", label: "Sobre", desktopLabel: "Quem Somos", footerGroup: "Empresa", primary: true },
  { to: "/blog", label: "Blog", footerGroup: "Empresa", primary: true },
  { to: "/contato", label: "Contato", footerGroup: "Empresa" }
];

export const publicAccessItems: PublicNavItem[] = [
  { to: "/aluno", label: "Área do aluno" },
  { to: "/instrutor", label: "Área do instrutor" },
  { to: "/login", label: "Entrar" }
];

export const publicPrimaryNavItems = publicNavItems.filter((item) => item.primary);

export const publicFooterColumns = (["Ofertas", "Empresa"] as const).map((title) => ({
  title,
  items: publicNavItems.filter((item) => item.footerGroup === title)
}));

export function isPublicNavItemActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}
