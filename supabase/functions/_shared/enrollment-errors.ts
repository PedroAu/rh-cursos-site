type EnrollmentRpcErrorLike = {
  code?: string;
  message?: string;
};

const enrollmentErrorMatchers = [
  {
    code: "P0001",
    needle: "turma não encontrada",
    message: "Turma não encontrada.",
    status: 404,
  },
  {
    code: "P0002",
    needle: "turma não está disponível para inscrição",
    message: "Turma não está disponível para inscrição.",
    status: 409,
  },
  {
    code: "P0003",
    needle: "turma sem vagas disponíveis",
    message: "Turma sem vagas disponíveis.",
    status: 409,
  },
  {
    code: "P0004",
    needle: "aluno já possui inscrição ativa nesta turma",
    message: "Aluno já possui inscrição ativa nesta turma.",
    status: 409,
  },
  // REC-107: sob concorrência real, duas chamadas simultâneas para o mesmo
  // aluno/turma podem passar da checagem `if exists` (P0004) da RPC antes de
  // qualquer uma commitar. Nesse caso, a perdedora não recebe P0004 — ela
  // recebe a violação bruta do índice único parcial `inscricao_aluno_turma_active_idx`
  // (23505), que é a barreira real de idempotência (mesma garantia de
  // atomicidade que REC-105 aplicou à reserva de vaga). Mapear essa violação
  // para a mesma mensagem amigável evita expor detalhe de schema ao usuário
  // sem enfraquecer a proteção — a duplicata nunca é persistida em nenhum caso.
  {
    code: undefined,
    needle: "inscricao_aluno_turma_active_idx",
    message: "Aluno já possui inscrição ativa nesta turma.",
    status: 409,
  },
] as const;

export function getEnrollmentErrorMessage(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;

  const typedError = error as EnrollmentRpcErrorLike;
  const code = typeof typedError.code === "string" ? typedError.code : null;
  const rawMessage = typeof typedError.message === "string" ? typedError.message.toLowerCase() : "";

  for (const matcher of enrollmentErrorMatchers) {
    if (code === matcher.code) return matcher.message;
    if (rawMessage.includes(matcher.needle)) return matcher.message;
  }

  return null;
}

export function getEnrollmentErrorStatus(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;

  const typedError = error as EnrollmentRpcErrorLike;
  const code = typeof typedError.code === "string" ? typedError.code : null;
  const rawMessage = typeof typedError.message === "string" ? typedError.message.toLowerCase() : "";

  for (const matcher of enrollmentErrorMatchers) {
    if (code === matcher.code) return matcher.status;
    if (rawMessage.includes(matcher.needle)) return matcher.status;
  }

  return null;
}
