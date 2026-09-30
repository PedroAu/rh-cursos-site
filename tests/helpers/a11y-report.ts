export type A11yViolation = {
  id: string;
  impact: string | null;
  nodeCount: number;
  help: string;
};

export type FailedA11yRoute = {
  route: string;
  error: string;
};

export type A11yReport = {
  timestamp: string;
  wcagVersion: "WCAG 2.1 A/AA";
  expectedRoutes: string[];
  expectedRouteCount: number;
  analyzedRoutes: string[];
  analyzedRouteCount: number;
  failedRoutes: FailedA11yRoute[];
  failedRouteCount: number;
  violations: Array<A11yViolation & { route: string }>;
  totalViolations: number;
  routeBreakdown: Record<string, A11yViolation[]>;
  threshold: "ZERO violations";
};

type AnalyzeRoute = (route: string) => Promise<A11yViolation[]>;

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return String(error);
}

export async function collectA11yReport(
  routes: readonly string[],
  analyzeRoute: AnalyzeRoute,
  now: () => Date = () => new Date(),
): Promise<A11yReport> {
  const expectedRoutes = [...routes];
  const analyzedRoutes: string[] = [];
  const failedRoutes: FailedA11yRoute[] = [];
  const violations: Array<A11yViolation & { route: string }> = [];
  const routeBreakdown: Record<string, A11yViolation[]> = {};

  for (const route of expectedRoutes) {
    try {
      const routeViolations = await analyzeRoute(route);
      analyzedRoutes.push(route);
      routeBreakdown[route] = routeViolations;
      violations.push(
        ...routeViolations.map((violation) => ({
          route,
          ...violation,
        })),
      );
    } catch (error) {
      failedRoutes.push({
        route,
        error: describeError(error),
      });
    }
  }

  return {
    timestamp: now().toISOString(),
    wcagVersion: "WCAG 2.1 A/AA",
    expectedRoutes,
    expectedRouteCount: expectedRoutes.length,
    analyzedRoutes,
    analyzedRouteCount: analyzedRoutes.length,
    failedRoutes,
    failedRouteCount: failedRoutes.length,
    violations,
    totalViolations: violations.length,
    routeBreakdown,
    threshold: "ZERO violations",
  };
}

export function assertA11yReportPasses(report: A11yReport): void {
  const errors: string[] = [];
  const uniqueExpectedRoutes = new Set(report.expectedRoutes);
  const uniqueAnalyzedRoutes = new Set(report.analyzedRoutes);

  if (uniqueExpectedRoutes.size !== report.expectedRoutes.length) {
    errors.push("a lista de rotas esperadas contém duplicatas");
  }

  if (report.expectedRoutes.length === 0) {
    errors.push("a lista de rotas esperadas está vazia");
  }

  if (uniqueAnalyzedRoutes.size !== report.analyzedRoutes.length) {
    errors.push("a lista de rotas analisadas contém duplicatas");
  }

  if (report.expectedRouteCount !== report.expectedRoutes.length) {
    errors.push("expectedRouteCount não corresponde à lista esperada");
  }

  if (report.analyzedRouteCount !== report.analyzedRoutes.length) {
    errors.push("analyzedRouteCount não corresponde à lista analisada");
  }

  if (report.failedRouteCount !== report.failedRoutes.length) {
    errors.push("failedRouteCount não corresponde à lista de falhas");
  }

  if (
    report.analyzedRoutes.length !== report.expectedRoutes.length
    || report.analyzedRoutes.some((route, index) => route !== report.expectedRoutes[index])
  ) {
    errors.push("as rotas analisadas não correspondem exatamente às rotas esperadas");
  }

  const breakdownRoutes = Object.keys(report.routeBreakdown);
  if (
    breakdownRoutes.length !== report.analyzedRoutes.length
    || breakdownRoutes.some((route, index) => route !== report.analyzedRoutes[index])
  ) {
    errors.push("o detalhamento por rota não corresponde às rotas analisadas");
  }

  if (report.failedRoutes.length > 0) {
    errors.push(
      `rotas não analisadas: ${report.failedRoutes
        .map(({ route, error }) => `${route} (${error})`)
        .join(", ")}`,
    );
  }

  if (report.totalViolations !== report.violations.length) {
    errors.push("totalViolations não corresponde à lista de violações");
  }

  if (report.totalViolations > 0) {
    errors.push(`${report.totalViolations} violação(ões) WCAG encontrada(s)`);
  }

  if (errors.length > 0) {
    throw new Error(`Relatório de acessibilidade reprovado: ${errors.join("; ")}`);
  }
}
