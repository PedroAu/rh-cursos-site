import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { FormFieldText } from "@/components/ui/form-field";
import { Link } from "@/components/ui/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Typography } from "@/components/ui/typography";

const meta = {
  title: "Foundation/RH UI v3",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const StatesAndExtremeContent: Story = {
  render: () => (
    <main
      data-rh-foundation-demo
      className="mx-auto grid w-full max-w-5xl gap-8 overflow-hidden bg-tk-surface p-4 text-tk-ink sm:p-8"
    >
      <section className="grid min-w-0 gap-3">
        <Typography as="h1" variant="section-heading">
          Catálogo RH UI v3 com título deliberadamente longo para validar quebra, leitura e reflow
        </Typography>
        <Typography variant="body-small">
          Conteúdo neutro de teste. Dados comerciais, datas, resultados e depoimentos pertencem às superfícies consumidoras.
        </Typography>
      </section>

      <section className="flex min-w-0 flex-wrap items-center gap-3" aria-label="Estados de ações">
        <Button>Continuar</Button>
        <Button variant="outline">Ação secundária</Button>
        <Button loading>Processando</Button>
        <Button disabled>Indisponível</Button>
        <Chip variant="filter" active>Filtro selecionado com rótulo longo</Chip>
        <Link href="#conteudo">Link acessível</Link>
      </section>

      <section className="grid min-w-0 gap-4 sm:grid-cols-2" aria-label="Campos e seleções">
        <FormFieldText
          label="Nome completo da pessoa responsável"
          required
          error="Revise este campo antes de continuar."
          defaultValue="Valor de exemplo"
        />
        <div className="flex min-h-11 flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2">
            <Checkbox indeterminate aria-label="Seleção parcial" />
            <span>Seleção parcial</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <Switch aria-label="Ativar preferência" />
            <span>Ativar preferência</span>
          </label>
        </div>
      </section>

      <Tabs defaultValue="resumo" className="min-w-0" id="conteudo">
        <TabsList appearance="underline" aria-label="Conteúdo de exemplo">
          <TabsTrigger appearance="underline" value="resumo">Resumo extenso</TabsTrigger>
          <TabsTrigger appearance="underline" value="detalhes">Detalhes</TabsTrigger>
        </TabsList>
        <TabsContent value="resumo" className="py-4 text-sm text-tk-ink-muted">
          O conteúdo se adapta sem esconder informação necessária.
        </TabsContent>
        <TabsContent value="detalhes" className="py-4 text-sm text-tk-ink-muted">
          Estado alternativo operável por teclado.
        </TabsContent>
      </Tabs>

      <Table scrollLabel="Tabela de conteúdo variável">
        <TableHeader>
          <TableRow><TableHead>Item</TableHead><TableHead>Descrição</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Valor ausente</TableCell>
            <TableCell>—</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Conteúdo multilinha</TableCell>
            <TableCell>Texto longo que permanece disponível por meio da região rolável identificada quando o espaço horizontal é reduzido.</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <section className="grid gap-2" aria-label="Carregamento">
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-4 w-2/3 max-w-sm" />
      </section>
    </main>
  ),
};
