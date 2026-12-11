/** Comparativo inicial calculado a partir dos dados do desafio. */
import { AssistenteIA } from "./assistente-ia";
import { analiseAutomatica } from "@/lib/dados";

export function AnaliseIA() {
  return <AssistenteIA analise={analiseAutomatica()} />;
}
