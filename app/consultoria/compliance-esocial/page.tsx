import { redirect } from "next/navigation";

// Só existem as páginas por público; o endereço sem o público leva à consultoria.
export default function ComplianceEsocialPage() {
  redirect("/consultoria/");
}
